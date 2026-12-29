"use client";

import { useEffect, useRef } from "react";
import { useTransition } from "@/app/context/TransitionContext";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { experiences, EXPERIENCE_SUBTITLE } from "@/lib/data";

// Most recent first
const orderedExperiences = experiences.toReversed();
const startYearOf = (year: string) => year.split(" ")[0];

export default function Experience() {
  const { isTransitioning } = useTransition();
  const rootRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const yearRef = useRef<HTMLSpanElement>(null);

  // Sticky giant year swaps when each block crosses the viewport center.
  // Works in both scroll directions; not animation-gated (no motion, just text).
  useEffect(() => {
    if (isTransitioning) return;
    const blocks = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>("[data-exp-block]") ?? [],
    );
    const triggers = blocks.map((block) => {
      const year = block.dataset.startYear;
      return ScrollTrigger.create({
        trigger: block,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: () => {
          if (yearRef.current && year) yearRef.current.textContent = year;
        },
        onEnterBack: () => {
          if (yearRef.current && year) yearRef.current.textContent = year;
        },
      });
    });
    return () => triggers.forEach((trigger) => trigger.kill());
  }, [isTransitioning]);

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

        if (yearRef.current) {
          gsap.fromTo(
            yearRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 1.2, ease: "power3.out" },
          );
        }

        const blocks = gsap.utils.toArray<HTMLElement>("[data-exp-block]");
        blocks.forEach((block) => {
          const content = block.querySelector<HTMLElement>("[data-exp-content]");
          if (!content) return;
          gsap.fromTo(
            content,
            { y: 48, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: content,
                start: "top 92%",
                once: true,
              },
            },
          );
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
        <h1 className="page-title text-light-primary">Experience</h1>
        <p className="mt-6 font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase tracking-[0.12em] text-light-secondary">
          {EXPERIENCE_SUBTITLE}
        </p>
      </header>

      {/* Timeline */}
      <section
        aria-label="Experience"
        className="px-[clamp(1rem,4vw,4rem)] pb-[clamp(4rem,10vw,8rem)]"
      >
        <div className="grid gap-x-[clamp(2rem,4vw,4rem)] lg:grid-cols-2">
          {/* Giant sticky year (decorative) */}
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="sticky top-[32vh]">
              <span
                ref={yearRef}
                className="block text-[clamp(4rem,14vw,15rem)] font-bold leading-[0.9] tracking-[-0.03em] [font-stretch:125%] text-[var(--year)] select-none"
              >
                {startYearOf(orderedExperiences[0].year)}
              </span>
            </div>
          </div>

          {/* Blocks */}
          <div className="flex flex-col border-b border-light">
            {orderedExperiences.map((exp) => (
              <article
                key={exp.id}
                data-exp-block
                data-start-year={startYearOf(exp.year)}
                className="border-t border-light py-10 lg:min-h-[70vh] lg:py-0 lg:flex lg:items-center"
              >
                <div data-exp-content className="max-w-[max(42rem,38vw)]">
                  {/* Giant year above the block, on small screens */}
                  <p
                    aria-hidden="true"
                    className="mb-6 block text-[clamp(4rem,20vw,9rem)] font-bold leading-[0.9] tracking-[-0.03em] [font-stretch:125%] text-[var(--year)] select-none lg:hidden"
                  >
                    {startYearOf(exp.year)}
                  </p>

                  <p className="font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase tracking-[0.12em] text-light-accent">
                    {exp.year}
                  </p>

                  <h2 className="mt-4 text-[clamp(1.5rem,3vw,5rem)] font-bold leading-[0.98] tracking-[-0.02em] [font-stretch:110%] text-light-primary">
                    {exp.title}
                  </h2>

                  <p className="mt-3 text-[clamp(1.125rem,1.45vw,2.25rem)] text-light-secondary">
                    {exp.company}
                  </p>

                  <p className="mt-6 max-w-[60ch] text-[clamp(1rem,1.2vw,1.75rem)] leading-relaxed text-light-secondary">
                    {exp.description}
                  </p>

                  <p className="mt-6 font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase leading-relaxed tracking-[0.12em] text-light-secondary">
                    {exp.technologies.join(" · ")}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
