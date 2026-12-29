"use client";

import { useRef, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import DeviceStack from "@/components/DeviceStack";
import { useTransition } from "@/app/context/TransitionContext";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Project } from "@/lib/data";

interface ProjectShowcaseProps {
  project: Project;
  // Position in the list: even ones have the devices on the left, odd ones on the right
  index: number;
  // Adds the number and the "Visit" link (Works page)
  detailed?: boolean;
}

// A project with its device stack and big text, linked to the live site
export default function ProjectShowcase({ project, index, detailed = false }: ProjectShowcaseProps) {
  const { isTransitioning } = useTransition();
  const rootRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const devicesFirst = index % 2 === 0;

  // Titles with very long words get a smaller size, to stay inside their column
  const longestWord = Math.max(...project.title.split(" ").map((word) => word.length));
  const titleScale = Math.min(1, 10 / longestWord);

  useGSAP(
    () => {
      if (isTransitioning || !textRef.current) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(textRef.current!.children, {
          y: 56,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: textRef.current,
            start: "top 88%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [isTransitioning] },
  );

  return (
    <article ref={rootRef}>
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`group grid grid-cols-1 items-center gap-[clamp(2.5rem,5vw,7rem)] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[var(--accent)] ${
          devicesFirst ? "md:grid-cols-[7fr_5fr]" : "md:grid-cols-[5fr_7fr]"
        }`}
      >
        <div className={`min-w-0 ${devicesFirst ? "" : "md:order-2"}`}>
          <DeviceStack title={project.title} screens={project.screens} />
        </div>
        <div ref={textRef} className="flex min-w-0 flex-col gap-[clamp(1rem,1.6vw,2.25rem)]">
          {detailed && (
            <p
              aria-hidden="true"
              className="font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase tracking-[0.12em] text-light-accent"
            >
              {String(index + 1).padStart(2, "0")}
            </p>
          )}
          <h2
            style={{ "--title-scale": titleScale } as CSSProperties}
            className="text-[calc(clamp(2.75rem,6.4vw,11rem)*var(--title-scale))] font-bold leading-[0.95] tracking-[-0.03em] [font-stretch:112%] transition-colors group-hover:text-[var(--accent)]"
          >
            {project.title}
          </h2>
          <p className="max-w-[34ch] text-[clamp(1.125rem,1.45vw,2.25rem)] leading-snug text-light-secondary">
            {project.description}
          </p>
          <p className="font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase leading-relaxed tracking-[0.1em] text-light-secondary">
            {project.technologies.join(" · ")}
          </p>
          {detailed && (
            <span className="inline-flex items-center gap-3 font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase tracking-[0.12em] text-light-primary">
              Visit
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </span>
          )}
        </div>
      </a>
    </article>
  );
}
