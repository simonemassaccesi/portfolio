"use client";

import { useEffect, useRef } from "react";
import { Fluid, type FluidColors, type FluidQuality } from "@/lib/fluid";

// From the best quality down: a slow device moves to the next one,
// after the last one the fluid freezes as a still picture.
const DESKTOP: FluidQuality[] = [
  { simSize: 128, dyeSize: 768, pressureSteps: 16 },
  { simSize: 96, dyeSize: 448, pressureSteps: 10 },
];
const MOBILE: FluidQuality[] = [
  { simSize: 96, dyeSize: 384, pressureSteps: 10 },
  { simSize: 64, dyeSize: 256, pressureSteps: 8 },
];

const FRAME = 1000 / 60;
// Simulated seconds needed to fill an empty screen
const WARM_UP = 9;

// Three invisible brushes that wander slowly, one per color: they keep the
// background always alive, without sudden flashes. Speeds never line up.
const BRUSHES = [
  { fx: 0.113, fy: 0.171, px: 0.0, py: 1.3 },
  { fx: 0.139, fy: 0.097, px: 2.1, py: 4.0 },
  { fx: 0.083, fy: 0.151, px: 4.4, py: 0.4 },
];

const readColors = (): FluidColors => {
  const style = getComputedStyle(document.documentElement);
  const rgb = (name: string) => {
    const hex = style.getPropertyValue(name).trim().slice(1);
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  };
  return {
    bg: rgb("--bg"),
    a: rgb("--fluid-a"),
    b: rgb("--fluid-b"),
    c: rgb("--fluid-c"),
    strength: parseFloat(style.getPropertyValue("--fluid-strength")),
  };
};

// Slow fluid in the brand colors behind every page.
// Colors and intensity are the --fluid-* variables in globals.css.
export default function FluidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const small = window.innerWidth < 768;
    const levels = small ? MOBILE : DESKTOP;
    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (small && (navigator.hardwareConcurrency ?? 4) <= 4);

    const fitCanvas = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    fitCanvas();

    let level = 0;
    const fluid = Fluid.create(canvas, levels[level]);
    if (!fluid) return; // the plain page background stays

    let raf = 0;
    let last = 0;
    let time = Math.random() * 200;
    let warmUp = WARM_UP;
    let frozen = false;
    let slowFrames = 0;
    let target = readColors();
    // Starts invisible, on the plain background
    let shown: FluidColors = { ...target, strength: 0 };
    let settling = true;
    const mouse = { x: 0, y: 0, dx: 0, dy: 0, known: false, color: 0 };

    const advance = (dt: number) => {
      time += dt;
      BRUSHES.forEach(({ fx, fy, px, py }, i) => {
        const ax = time * fx * 2 + px;
        const ay = time * fy * 2 + py;
        const ink = [0, 0, 0];
        ink[i] = 0.75 * dt;
        fluid.splat(
          0.5 + 0.46 * Math.sin(ax),
          0.5 + 0.44 * Math.sin(ay),
          Math.cos(ax) * 210 * dt,
          Math.cos(ay) * 210 * dt,
          ink,
          0.0035,
        );
      });
      if (mouse.dx || mouse.dy) {
        const distance = Math.hypot(mouse.dx, mouse.dy);
        const ink = [0, 0, 0];
        mouse.color = (mouse.color + distance * 0.5) % 3;
        ink[Math.floor(mouse.color)] = Math.min(distance * 2.2, 0.12);
        fluid.splat(mouse.x, mouse.y, mouse.dx * 1100, mouse.dy * 1100, ink, 0.0016);
        mouse.dx = 0;
        mouse.dy = 0;
      }
      fluid.step(dt);
    };

    // Moves the visible colors towards the theme ones
    const blendColors = (amount: number) => {
      const mix = (from: number[], to: number[]) => from.map((v, i) => v + (to[i] - v) * amount);
      shown = {
        bg: mix(shown.bg, target.bg),
        a: mix(shown.a, target.a),
        b: mix(shown.b, target.b),
        c: mix(shown.c, target.c),
        strength: shown.strength + (target.strength - shown.strength) * amount,
      };
      settling =
        Math.abs(shown.strength - target.strength) > 0.002 ||
        shown.bg.some((v, i) => Math.abs(v - target.bg[i]) > 0.002);
      if (!settling) shown = target;
    };

    const checkSpeed = (elapsed: number) => {
      // Long pauses are tab switches, not slowness
      if (elapsed > 250) return;
      slowFrames = Math.max(0, slowFrames + (elapsed > 30 ? 1 : -1));
      if (slowFrames < 90) return;
      slowFrames = 0;
      level += 1;
      if (level < levels.length) {
        fluid.setQuality(levels[level]);
        warmUp = WARM_UP;
      } else {
        frozen = true;
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const elapsed = now - last;
      // 60 steps per second are enough, on faster screens too
      if (elapsed < FRAME - 2) return;
      last = now;
      const dt = Math.min(elapsed / 1000, 1 / 30);

      if (warmUp > 0) {
        // Fast-forward, a few steps at a time
        for (let i = 0; i < 6; i++) advance(1 / 40);
        warmUp -= 6 / 40;
      } else if (!still && !frozen) {
        advance(dt);
        checkSpeed(elapsed);
      }

      // Let some ink spread before showing it
      if (warmUp < WARM_UP / 2) blendColors(1 - Math.exp(-dt * 4));
      fluid.draw(shown);

      // Still picture: stop until the theme or the size changes
      if ((still || frozen) && warmUp <= 0 && !settling) stop();
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still || frozen) return;
      const x = e.clientX / canvas.clientWidth;
      const y = 1 - e.clientY / canvas.clientHeight;
      if (mouse.known) {
        mouse.dx += x - mouse.x;
        mouse.dy += y - mouse.y;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.known = true;
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (canvas.width === canvas.clientWidth && canvas.height === canvas.clientHeight) return;
        fitCanvas();
        fluid.setQuality(levels[Math.min(level, levels.length - 1)]);
        warmUp = WARM_UP;
        start();
      }, 200);
    };

    const themeObserver = new MutationObserver(() => {
      target = readColors();
      settling = true;
      start();
    });
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    const onContextLost = () => {
      stop();
      canvas.style.visibility = "hidden";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.style.visibility = "visible";
    start();

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      fluid.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none invisible fixed left-0 top-0 -z-10 h-[100lvh] w-full"
    />
  );
}
