"use client";

import { useEffect, useRef } from "react";
import { useTransition } from "@/app/context/TransitionContext";
import { gsap, useGSAP } from "@/lib/gsap";
import { skills, INTRO_TEXT } from "@/lib/data";

export default function Skills() {
  const { isTransitioning } = useTransition();
  const rootRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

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

        const rows = gsap.utils.toArray<HTMLElement>("[data-skill-row]");
        rows.forEach((row) => {
          gsap.fromTo(
            row,
            { y: 48, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: row,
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

  // On touch devices, the row nearest the viewport center lights up
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const rows = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-skill-row]") ?? [],
    );
    if (!rows.length) return;

    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const center = window.innerHeight / 2;
        let best: HTMLElement | null = null;
        let bestDist = Infinity;
        rows.forEach((row) => {
          const rect = row.getBoundingClientRect();
          const rowCenter = rect.top + rect.height / 2;
          const dist = Math.abs(rowCenter - center);
          if (dist < bestDist) {
            bestDist = dist;
            best = row;
          }
        });
        rows.forEach((row) => row.classList.toggle("is-active", row === best));
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      rows.forEach((row) => row.classList.remove("is-active"));
    };
  }, [isTransitioning]);

  return (
    <main ref={rootRef} className="overflow-x-clip">
      {/* Header */}
      <header
        ref={headerRef}
        className="px-[clamp(1rem,4vw,4rem)] pt-[clamp(9rem,18vw,10rem)] pb-[clamp(2rem,5vw,3.5rem)]"
      >
        <h1 className="page-title text-light-primary">Skills</h1>
        <p className="mt-6 max-w-[58ch] text-[clamp(1.125rem,1.45vw,2.25rem)] leading-normal text-light-secondary">
          {INTRO_TEXT}
        </p>
      </header>

      {/* Skills list */}
      <section
        aria-label="Skills"
        className="pb-[clamp(4rem,10vw,8rem)]"
      >
        <ul ref={listRef} className="border-b border-light">
          {skills.map((skill) => {
            const Icon = skill.icon;
            return (
              <li
                key={skill.name}
                data-skill-row
                className="skill-row border-t border-light"
              >
                <span
                  aria-hidden="true"
                  className="skill-row-fill"
                />
                <div className="skill-row-inner flex items-center justify-between gap-3 px-[clamp(1rem,4vw,4rem)] py-4 md:gap-6 md:py-6">
                  <span className="skill-row-name text-[clamp(2.25rem,9vw,7rem)] font-bold leading-[0.95] tracking-[-0.03em] [font-stretch:125%] text-light-primary">
                    {skill.name}
                  </span>
                  <Icon
                    aria-hidden="true"
                    className="skill-row-icon h-6 w-6 shrink-0 text-light-secondary md:h-11 md:w-11"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
