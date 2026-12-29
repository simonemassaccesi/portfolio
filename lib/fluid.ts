// Real-time 2D fluid simulation (stable fluids) on WebGL2.
//
// Each step: divergence > pressure > projection > advection. No vorticity boost:
// on a slow fluid it only adds wrinkles, here the shapes must stay wide and smooth.
// The "dye" texture does not store colors but three densities, one per brand
// color: the colors are applied when drawing, so the theme can change anytime.

export interface FluidQuality {
  simSize: number; // velocity grid, short side
  dyeSize: number; // ink grid, short side
  pressureSteps: number;
}

export interface FluidColors {
  bg: number[];
  a: number[];
  b: number[];
  c: number[];
  strength: number; // 0 = invisible, 1 = full color
}

interface Target {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

interface DoubleTarget {
  read: Target;
  write: Target;
}

interface Program {
  program: WebGLProgram;
  uniforms: Map<string, WebGLUniformLocation>;
}

const VELOCITY_FADE = 0.35; // how fast the motion calms down, per second
const INK_FADE = 0.22; // how fast the ink fades away, per second
const PRESSURE_KEEP = 0.8;

const VERTEX = /* glsl */ `#version 300 es
  in vec2 aPosition;
  out vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const HEADER = /* glsl */ `#version 300 es
  precision highp float;
  precision highp sampler2D;
  in vec2 vUv;
  out vec4 outColor;
  uniform vec2 uTexel;
`;

const SHADERS = {
  splat: /* glsl */ `
    uniform sampler2D uTarget;
    uniform float uAspect;
    uniform vec2 uPoint;
    uniform vec3 uValue;
    uniform float uRadius;
    void main() {
      vec2 p = vUv - uPoint;
      p.x *= uAspect;
      vec3 base = texture(uTarget, vUv).xyz;
      outColor = vec4(base + uValue * exp(-dot(p, p) / uRadius), 1.0);
    }
  `,
  divergence: /* glsl */ `
    uniform sampler2D uVelocity;
    void main() {
      vec2 L = vUv - vec2(uTexel.x, 0.0);
      vec2 R = vUv + vec2(uTexel.x, 0.0);
      vec2 B = vUv - vec2(0.0, uTexel.y);
      vec2 T = vUv + vec2(0.0, uTexel.y);
      vec2 c = texture(uVelocity, vUv).xy;
      // The fluid bounces on the screen edges
      float l = L.x < 0.0 ? -c.x : texture(uVelocity, L).x;
      float r = R.x > 1.0 ? -c.x : texture(uVelocity, R).x;
      float b = B.y < 0.0 ? -c.y : texture(uVelocity, B).y;
      float t = T.y > 1.0 ? -c.y : texture(uVelocity, T).y;
      outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
    }
  `,
  pressure: /* glsl */ `
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    uniform float uKeep;
    void main() {
      float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
      float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
      float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
      float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
      float d = texture(uDivergence, vUv).x;
      outColor = vec4(((l + r + b + t) * uKeep - d) * 0.25, 0.0, 0.0, 1.0);
    }
  `,
  project: /* glsl */ `
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    void main() {
      float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
      float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
      float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
      float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
      vec2 velocity = texture(uVelocity, vUv).xy - vec2(r - l, t - b);
      outColor = vec4(velocity, 0.0, 1.0);
    }
  `,
  advect: /* glsl */ `
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform float uDt;
    uniform float uFade;
    void main() {
      vec2 from = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
      outColor = vec4(texture(uSource, from).xyz / (1.0 + uFade * uDt), 1.0);
    }
  `,
  display: /* glsl */ `
    uniform sampler2D uInk;
    uniform vec3 uBg;
    uniform vec3 uA;
    uniform vec3 uB;
    uniform vec3 uC;
    uniform float uStrength;

    float amount(vec2 uv) {
      vec3 ink = texture(uInk, uv).rgb;
      return 1.0 - exp(-1.3 * (ink.r + ink.g + ink.b));
    }

    void main() {
      vec3 ink = max(texture(uInk, vUv).rgb, 0.0);
      float total = ink.r + ink.g + ink.b;
      vec3 color = (uA * ink.r + uB * ink.g + uC * ink.b) / max(total, 0.0001);

      // Brighter along the edges, as light on a liquid
      vec2 slope = vec2(
        amount(vUv + vec2(uTexel.x, 0.0)) - amount(vUv - vec2(uTexel.x, 0.0)),
        amount(vUv + vec2(0.0, uTexel.y)) - amount(vUv - vec2(0.0, uTexel.y))
      );
      float edge = min(length(slope) * 9.0, 1.0);
      float alpha = uStrength * min(amount(vUv) * 0.6 + edge * 0.5, 1.0);

      // A little noise hides the color bands on dark backgrounds
      float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      outColor = vec4(mix(uBg, color, alpha) + (noise - 0.5) / 255.0, 1.0);
    }
  `,
};

type ShaderName = keyof typeof SHADERS;
type UniformValues = Record<string, number | number[] | Target>;

export class Fluid {
  private gl: WebGL2RenderingContext;
  private programs = {} as Record<ShaderName, Program>;
  private vao: WebGLVertexArrayObject;
  private buffer: WebGLBuffer;
  private velocity!: DoubleTarget;
  private pressure!: DoubleTarget;
  private ink!: DoubleTarget;
  private divergence!: Target;
  private quality!: FluidQuality;

  // Returns null where the simulation cannot run (or would run on the CPU)
  static create(canvas: HTMLCanvasElement, quality: FluidQuality): Fluid | null {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl || gl.isContextLost()) return null;
    const canRender =
      gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
    if (!canRender) return null;
    try {
      return new Fluid(gl, quality);
    } catch {
      return null;
    }
  }

  private constructor(gl: WebGL2RenderingContext, quality: FluidQuality) {
    this.gl = gl;
    for (const name of Object.keys(SHADERS) as ShaderName[]) {
      this.programs[name] = this.compile(HEADER + SHADERS[name]);
    }

    // One big triangle covering the screen
    this.vao = gl.createVertexArray()!;
    this.buffer = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.setQuality(quality);
  }

  get aspect() {
    return this.gl.canvas.width / Math.max(1, this.gl.canvas.height);
  }

  // Also to be called after a resize: the grids follow the screen shape
  setQuality(quality: FluidQuality) {
    this.quality = quality;
    this.freeTargets();
    const sim = this.gridSize(quality.simSize);
    const dye = this.gridSize(quality.dyeSize);
    this.velocity = this.createDouble(sim);
    this.pressure = this.createDouble(sim);
    this.divergence = this.createTarget(sim);
    this.ink = this.createDouble(dye);
  }

  // Pushes the fluid and drops ink at a point (0-1, from the bottom left)
  splat(x: number, y: number, vx: number, vy: number, ink: number[], radius: number) {
    const size = this.aspect > 1 ? radius * this.aspect : radius;
    const common = { uAspect: this.aspect, uPoint: [x, y], uRadius: size };
    this.pass("splat", this.velocity.write, {
      ...common,
      uTarget: this.velocity.read,
      uValue: [vx, vy, 0],
    });
    this.swap(this.velocity);
    this.pass("splat", this.ink.write, { ...common, uTarget: this.ink.read, uValue: ink });
    this.swap(this.ink);
  }

  step(dt: number) {
    const { velocity, pressure, divergence, ink } = this;
    this.pass("divergence", divergence, { uVelocity: velocity.read });
    for (let i = 0; i < this.quality.pressureSteps; i++) {
      this.pass("pressure", pressure.write, {
        uPressure: pressure.read,
        uDivergence: divergence,
        // Start from the previous frame, slightly faded
        uKeep: i === 0 ? PRESSURE_KEEP : 1,
      });
      this.swap(pressure);
    }
    this.pass("project", velocity.write, { uPressure: pressure.read, uVelocity: velocity.read });
    this.swap(velocity);

    // The velocity is measured in cells of its own grid, for both textures
    const texel = [1 / velocity.read.width, 1 / velocity.read.height];
    this.pass("advect", velocity.write, {
      uTexel: texel,
      uVelocity: velocity.read,
      uSource: velocity.read,
      uDt: dt,
      uFade: VELOCITY_FADE,
    });
    this.swap(velocity);
    this.pass("advect", ink.write, {
      uTexel: texel,
      uVelocity: velocity.read,
      uSource: ink.read,
      uDt: dt,
      uFade: INK_FADE,
    });
    this.swap(ink);
  }

  draw(colors: FluidColors) {
    this.pass("display", null, {
      uTexel: [1 / this.ink.read.width, 1 / this.ink.read.height],
      uInk: this.ink.read,
      uBg: colors.bg,
      uA: colors.a,
      uB: colors.b,
      uC: colors.c,
      uStrength: colors.strength,
    });
  }

  dispose() {
    const { gl } = this;
    this.freeTargets();
    for (const { program } of Object.values(this.programs)) gl.deleteProgram(program);
    gl.deleteBuffer(this.buffer);
    gl.deleteVertexArray(this.vao);
  }

  // ---------- WebGL helpers ----------

  private pass(name: ShaderName, target: Target | null, values: UniformValues) {
    const { gl } = this;
    const { program, uniforms } = this.programs[name];
    const width = target?.width ?? gl.drawingBufferWidth;
    const height = target?.height ?? gl.drawingBufferHeight;

    gl.useProgram(program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(0, 0, width, height);

    const all: UniformValues = { uTexel: [1 / width, 1 / height], ...values };
    let unit = 0;
    for (const [key, value] of Object.entries(all)) {
      const location = uniforms.get(key);
      if (!location) continue;
      if (typeof value === "number") gl.uniform1f(location, value);
      else if (Array.isArray(value)) {
        if (value.length === 2) gl.uniform2fv(location, value);
        else gl.uniform3fv(location, value);
      } else {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value.texture);
        gl.uniform1i(location, unit++);
      }
    }
    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private compile(fragment: string): Program {
    const { gl } = this;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Fluid shader error");
    }
    const uniforms = new Map<string, WebGLUniformLocation>();
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(program, i)!;
      uniforms.set(name, gl.getUniformLocation(program, name)!);
    }
    return { program, uniforms };
  }

  private gridSize(shortSide: number) {
    const long = Math.round(shortSide * Math.max(this.aspect, 1 / this.aspect));
    return this.aspect > 1 ? [long, shortSide] : [shortSide, long];
  }

  private createTarget([width, height]: number[]): Target {
    const { gl } = this;
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error("Fluid textures not supported");
    }
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, framebuffer, width, height };
  }

  private createDouble(size: number[]): DoubleTarget {
    return { read: this.createTarget(size), write: this.createTarget(size) };
  }

  private swap(target: DoubleTarget) {
    [target.read, target.write] = [target.write, target.read];
  }

  private freeTargets() {
    const { gl } = this;
    const doubles = [this.velocity, this.pressure, this.ink].filter(Boolean);
    const targets = doubles.flatMap((double) => [double.read, double.write]);
    if (this.divergence) targets.push(this.divergence);
    targets.forEach(({ texture, framebuffer }) => {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
    });
  }
}
