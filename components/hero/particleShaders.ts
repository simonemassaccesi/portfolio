// Logo particle shaders. Uniforms:
// uIntro    0 = scattered cloud, 1 = assembled logo
// uProgress 0 = assembled logo,  1 = exploded and gone (driven by scroll)
// uLight    0 = dark theme, 1 = light theme (animated on toggle)
// uBlue     blue circle behind the logo: center x, center y, radius (device px)
// uMouse    pointer position in local coordinates, on the z = 0 plane
export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uProgress;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uLight;
  uniform vec2 uMouse;

  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aRandom;

  varying vec3 vColor;
  varying float vAlpha;

  const vec3 WHITE = vec3(0.95, 0.96, 1.0);
  const vec3 INK = vec3(0.02, 0.024, 0.06);
  const vec3 DEEP_BLUE = vec3(0.1, 0.17, 0.72);

  void main() {
    // From cloud to logo, each particle with a small delay
    float intro = smoothstep(aRandom * 0.4, 0.6 + aRandom * 0.4, uIntro);
    vec3 p = mix(aScatter, position, intro);

    // Subtle breathing
    p.z += sin(uTime * 0.9 + aRandom * 6.2831) * 0.05;
    p.x += sin(uTime * 0.6 + aRandom * 12.566) * 0.006;

    // Theme change: a wave crosses the logo from left to right
    float across = clamp(position.x / 3.3 + 0.5, 0.0, 1.0);
    float light = smoothstep(0.0, 1.0, clamp(uLight * 1.7 - across * 0.7, 0.0, 1.0));
    p.z += sin(light * 3.1416) * 0.7 * intro;

    // The pointer pushes particles away
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float push = (1.0 - smoothstep(0.0, 0.7, dist)) * intro * (1.0 - uProgress);
    p.xy += d / max(dist, 0.001) * push * 0.28;

    // Scroll-driven explosion
    float burst = smoothstep(aRandom * 0.3, 0.7 + aRandom * 0.3, uProgress);
    p += aScatter * burst * 1.6;
    float angle = burst * (aRandom - 0.5) * 2.0;
    p.xy = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * p.xy;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.6 + aRandom * 0.8) * (1.0 + burst * 1.4) * (1.0 + light * 0.3) / max(-mv.z, 0.1);

    // Dark theme: logo colors, getting lighter during the explosion.
    // Light theme: ink to deep blue, readable over the light background.
    vec3 darkColor = mix(aColor, WHITE, smoothstep(0.2, 0.55, uProgress) * 0.85);
    vec3 lightColor = mix(INK, DEEP_BLUE, clamp(across * 0.7 + (0.5 - position.y / 3.0) * 0.4, 0.0, 1.0));
    vColor = mix(darkColor, lightColor, light);

    // Vanish one by one, each at its own moment
    float vanishAt = 0.5 + fract(aRandom * 7.13) * 0.35;
    float vanish = 1.0 - smoothstep(vanishAt, vanishAt + 0.15, uProgress);
    vAlpha = mix(0.35, 1.0, intro) * (1.0 - burst * 0.25) * vanish;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform vec3 uBlue;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    float alpha = (1.0 - smoothstep(0.35, 0.5, r)) * vAlpha;
    if (alpha < 0.01) discard;

    // Almost white wherever the blue circle is behind
    float d = distance(gl_FragCoord.xy, uBlue.xy);
    float overBlue = 1.0 - smoothstep(uBlue.z - 1.5, uBlue.z + 1.5, d);
    vec3 color = mix(vColor, vec3(0.92, 0.94, 1.0), overBlue * step(1.0, uBlue.z));
    gl_FragColor = vec4(color, alpha);
  }
`;
