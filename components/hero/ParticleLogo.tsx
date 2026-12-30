"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { getLogoY } from "@/lib/logoPosition";
import { sampleLogo, type LogoPoints } from "./sampleLogo";
import { vertexShader, fragmentShader } from "./particleShaders";

const CAMERA_Z = 5;
const FOV = 45;
// Visible area at the z = 0 plane with this camera:
const VISIBLE_HEIGHT = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360); // ~4.142
const LOGO_WIDTH = 3.25;
// Particle size, relative to the canvas height
const PARTICLE_SIZE = 0.017;

interface ParticleLogoProps {
  progressRef: React.RefObject<number>;
  // Radius of the blue circle behind, in CSS circle() percent
  blueRadiusRef: React.RefObject<number>;
  light: boolean;
  visible: boolean;
  onReady: () => void;
  onError: () => void;
}

export default function ParticleLogo({
  progressRef,
  blueRadiusRef,
  light,
  visible,
  onReady,
  onError,
}: ParticleLogoProps) {
  const [data, setData] = useState<LogoPoints | null>(null);

  useEffect(() => {
    let cancelled = false;
    const count = window.innerWidth < 768 ? 24000 : 60000;
    sampleLogo(count, 3)
      .then((points) => {
        if (!cancelled) setData(points);
      })
      .catch(() => {
        if (!cancelled) onError();
      });
    return () => {
      cancelled = true;
    };
  }, [onError]);

  if (!data) return null;

  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV }}
      dpr={[1, 2]}
      frameloop={visible ? "always" : "never"}
      style={{ pointerEvents: "none" }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Points
        data={data}
        progressRef={progressRef}
        blueRadiusRef={blueRadiusRef}
        light={light}
        onReady={onReady}
      />
    </Canvas>
  );
}

function Points({
  data,
  progressRef,
  blueRadiusRef,
  light,
  onReady,
}: {
  data: LogoPoints;
  progressRef: React.RefObject<number>;
  blueRadiusRef: React.RefObject<number>;
  light: boolean;
  onReady: () => void;
}) {
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const gl = useThree((s) => s.gl);

  const targetMouse = useRef(new THREE.Vector2(99, 99));
  const smoothMouse = useRef(new THREE.Vector2(99, 99));
  const startTime = useRef(performance.now());
  const reported = useRef(false);
  // Starts on the current theme, then follows it with an animation
  const lightRef = useRef(light ? 1 : 0);

  const logoY = getLogoY(size.width, size.height);
  const centerY = (0.5 - logoY) * VISIBLE_HEIGHT;
  const scale = Math.min(
    0.58,
    (0.8 * (VISIBLE_HEIGHT * (size.width / size.height))) / LOGO_WIDTH,
  );

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute("aScatter", new THREE.BufferAttribute(data.scatter, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(data.colors, 3));
    geo.setAttribute("aRandom", new THREE.BufferAttribute(data.randoms, 1));
    return geo;
  }, [data]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uProgress: { value: 0 },
      uSize: { value: 4 },
      uPixelRatio: { value: 1 },
      uLight: { value: 0 },
      uBlue: { value: new THREE.Vector3(0, 0, 0) },
      uMouse: { value: new THREE.Vector2(99, 99) },
    }),
    [],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms],
  );

  useEffect(() => () => material.dispose(), [material]);

  // Pointer (mouse only): world position on the z = 0 plane.
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const visibleWidth = VISIBLE_HEIGHT * (rect.width / rect.height);
      targetMouse.current.set(ndcX * (visibleWidth / 2), ndcY * (VISIBLE_HEIGHT / 2));
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl]);

  // Points are ready: signal and let the intro animation run.
  useEffect(() => {
    if (!reported.current) {
      reported.current = true;
      onReady();
    }
  }, [onReady]);

  useFrame((_, delta) => {
    const elapsed = (performance.now() - startTime.current) / 1000;
    const raw = Math.min(elapsed / 2.2, 1);
    const intro = 1 - Math.pow(1 - raw, 3);

    uniforms.uTime.value = elapsed;
    uniforms.uIntro.value = intro;
    uniforms.uProgress.value = progressRef.current ?? 0;
    uniforms.uSize.value = PARTICLE_SIZE * size.height * scale;
    uniforms.uPixelRatio.value = dpr;

    // Theme wave, 1.1 seconds from one theme to the other
    const step = Math.min(delta, 0.05) / 1.1;
    lightRef.current = light
      ? Math.min(1, lightRef.current + step)
      : Math.max(0, lightRef.current - step);
    uniforms.uLight.value = lightRef.current;

    // Same circle as the CSS clip-path of the blue layer, in device pixels
    uniforms.uBlue.value.set(
      size.width * 0.5 * dpr,
      size.height * (1 - logoY) * dpr,
      ((blueRadiusRef.current ?? 0) / 100) * (Math.hypot(size.width, size.height) / Math.SQRT2) * dpr,
    );

    const target = targetMouse.current;
    const smooth = smoothMouse.current;
    const k = 1 - Math.exp(-delta * 5);
    smooth.x += (target.x - smooth.x) * k;
    smooth.y += (target.y - smooth.y) * k;

    // Pointer position in group-local coordinates (group is scaled).
    uniforms.uMouse.value.set(smooth.x / scale, (smooth.y - centerY) / scale);
  });

  return (
    <group position={[0, centerY, 0]} scale={scale}>
      <points frustumCulled={false} geometry={geometry} material={material} />
    </group>
  );
}
