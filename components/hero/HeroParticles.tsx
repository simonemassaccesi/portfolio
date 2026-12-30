"use client";

import { Component, useCallback, useEffect, useState, type ReactNode, type RefObject } from "react";
import dynamic from "next/dynamic";
import AnimatedLogo from "@/components/AnimatedLogo";
import { useTheme } from "@/app/context/ThemeContext";

const DynamicParticleLogo = dynamic(() => import("./ParticleLogo"), {
  ssr: false,
});

class ParticleErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

interface HeroParticlesProps {
  progressRef: RefObject<number>;
  blueRadiusRef: RefObject<number>;
  visible: boolean;
}

export default function HeroParticles({ progressRef, blueRadiusRef, visible }: HeroParticlesProps) {
  const { theme } = useTheme();
  const [fallback, setFallback] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrowLowCores =
      window.innerWidth < 768 && (navigator.hardwareConcurrency ?? 8) <= 4;
    let webgl2 = false;
    try {
      webgl2 = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webgl2 = false;
    }
    setFallback(reduced || narrowLowCores || !webgl2);
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);

  const showCanvas = fallback === false && !failed;
  const showFallback = fallback === true || failed;

  return (
    <>
      {/* Flat logo: only when the 3D version can't run, never as a loading state */}
      {showFallback && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex h-[61%] items-center justify-center pt-16 portrait:h-[73%]"
        >
          <div className="hero-flat-logo relative aspect-square w-[clamp(10rem,32vmin,20rem)]">
            <AnimatedLogo />
          </div>
        </div>
      )}

      {/* 3D canvas, fades in once the particles are ready */}
      {showCanvas && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <ParticleErrorBoundary onError={onError}>
            <DynamicParticleLogo
              progressRef={progressRef}
              blueRadiusRef={blueRadiusRef}
              light={theme === "light"}
              visible={visible}
              onReady={onReady}
              onError={onError}
            />
          </ParticleErrorBoundary>
        </div>
      )}
    </>
  );
}
