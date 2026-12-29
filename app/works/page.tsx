"use client";

import { useRef } from "react";
import ProjectShowcase from "@/components/ProjectShowcase";
import { useTransition } from "@/app/context/TransitionContext";
import { gsap, useGSAP } from "@/lib/gsap";
import { projects, WORKS_SUBTITLE } from "@/lib/data";

// Most recent first
const orderedProjects = projects.toReversed();

export default function Works() {
  const { isTransitioning } = useTransition();
  const rootRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (isTransitioning) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(headerRef.current, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [isTransitioning] },
  );

  return (
    <main ref={rootRef} className="overflow-x-clip">
      {/* Header */}
      <header
        ref={headerRef}
        className="px-[clamp(1rem,4vw,4rem)] pt-[clamp(9rem,18vw,10rem)] pb-[clamp(3rem,7vw,5rem)]"
      >
        <h1 className="page-title text-light-primary">Works</h1>
        <p className="mt-6 font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase tracking-[0.12em] text-light-secondary">
          {WORKS_SUBTITLE}
        </p>
      </header>

      {/* Projects */}
      <section
        aria-label="Projects"
        className="grid gap-[clamp(6rem,14vw,16rem)] px-[clamp(1rem,4vw,4rem)] pt-[clamp(1rem,3vw,3rem)] pb-[clamp(6rem,14vw,12rem)]"
      >
        {orderedProjects.map((project, index) => (
          <ProjectShowcase key={project.id} project={project} index={index} detailed />
        ))}
      </section>
    </main>
  );
}
