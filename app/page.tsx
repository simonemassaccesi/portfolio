"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import HeroParticles from "@/components/hero/HeroParticles";
import ProjectShowcase from "@/components/ProjectShowcase";
import TransitionLink from "@/components/TransitionLink";
import { useTransition } from "@/app/context/TransitionContext";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  projects,
  INTRO_TEXT,
  AVAILABLE_FOR_WORK_TITLE,
  AVAILABLE_FOR_WORK_TEXT,
  SITE_ROLE,
  SITE_VERSION,
  type Project,
} from "@/lib/data";
import { getLogoY } from "@/lib/logoPosition";

// Featured works, in order: Torneo ASD Piantone, MovieApp
const FEATURED_IDS = [6, 5];

const featuredProjects: Project[] = FEATURED_IDS.map((id) =>
  projects.find((project) => project.id === id),
).filter((project): project is Project => project !== undefined);

// Maps `value` from [from, to] to [0, 1], clamped
const range = (value: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));

export default function Home() {
  const { isTransitioning } = useTransition();

  const rootRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const introSplitRef = useRef(false);
  const heroRef = useRef<HTMLElement>(null);
  const blueLayerRef = useRef<HTMLDivElement>(null);
  const nameBarRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const blueRadiusRef = useRef(0);
  const logoLayerRef = useRef<HTMLDivElement>(null);
  const introLayerRef = useRef<HTMLDivElement>(null);
  const [particlesVisible, setParticlesVisible] = useState(true);

  useGSAP(
    () => {
      if (isTransitioning) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(h1Ref.current, {
          y: 48,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
        });
        gsap.from(roleRef.current, {
          opacity: 0,
          y: 12,
          duration: 0.8,
          delay: 0.35,
          ease: "power3.out",
        });

        // The text is split into word spans only after mount,
        // so the SSR HTML stays a plain, readable paragraph.
        const introEl = introRef.current;
        if (introEl && !introSplitRef.current) {
          const frag = document.createDocumentFragment();
          (introEl.textContent ?? "")
            .split(/\s+/)
            .filter(Boolean)
            .forEach((word, i) => {
              if (i > 0) frag.appendChild(document.createTextNode(" "));
              const span = document.createElement("span");
              span.dataset.word = "";
              span.className = "inline-block";
              span.textContent = word;
              frag.appendChild(span);
            });
          introEl.replaceChildren(frag);
          introSplitRef.current = true;
        }
        gsap.set("[data-word]", { opacity: 0, y: 24 });
        gsap.set(introLayerRef.current, { opacity: 1 });

        // Words appear one after the other, once the particles are gone
        const wordsTween = gsap.to("[data-word]", {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          duration: 1,
          stagger: 0.25,
          paused: true,
        });

        // Hero sequence, driven by a single scroll progress:
        // name fades > logo explodes > blue grows behind > particles vanish > text
        const heroTrigger = ScrollTrigger.create({
          trigger: heroRef.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: ({ progress }) => {
            progressRef.current = range(progress, 0, 0.5);
            setParticlesVisible(progress < 0.54);

            if (nameBarRef.current) {
              nameBarRef.current.style.opacity = String(
                1 - range(progress, 0.02, 0.12),
              );
            }
            if (blueLayerRef.current) {
              const radius = Math.pow(range(progress, 0.12, 0.42), 1.4) * 100;
              blueRadiusRef.current = radius;
              const logoY =
                getLogoY(window.innerWidth, window.innerHeight) * 100;
              blueLayerRef.current.style.clipPath = `circle(${radius.toFixed(2)}% at 50% ${logoY}%)`;
            }
            if (logoLayerRef.current) {
              logoLayerRef.current.style.opacity = String(
                1 - range(progress, 0.4, 0.5),
              );
            }
            wordsTween.progress(range(progress, 0.5, 0.82));
          },
        });

        return () => {
          heroTrigger.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [isTransitioning] },
  );

  return (
    <main ref={rootRef} className="overflow-x-clip">
      {/* =================== HERO =================== */}
      <section
        ref={heroRef}
        className="hero-section relative h-[460vh] text-[var(--text)]"
      >
        <div className="hero-sticky sticky top-0 h-[100dvh] overflow-hidden">
          {/* Blue layer growing behind the particles */}
          <div
            ref={blueLayerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#3455ff]"
            style={{ clipPath: "circle(0% at 50% 34%)" }}
          />

          {/* Particle logo (or AnimatedLogo fallback) */}
          <div
            ref={logoLayerRef}
            className="hero-stage pointer-events-none absolute inset-0"
          >
            <HeroParticles
              progressRef={progressRef}
              blueRadiusRef={blueRadiusRef}
              visible={particlesVisible}
            />
          </div>

          {/* Name and role, at the bottom */}
          <div
            ref={nameBarRef}
            className="hero-name absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 px-[clamp(1rem,4vw,4rem)] pb-[clamp(1.5rem,4vh,2.5rem)]"
          >
            <h1
              ref={h1Ref}
              aria-label="Simone Massaccesi"
              className="text-[min(13vw,clamp(2.75rem,9vw,19vh))] font-bold leading-[0.95] tracking-[-0.03em] [font-stretch:125%]"
            >
              <span aria-hidden="true" className="block">
                Simone
              </span>
              <span aria-hidden="true" className="block">
                Massaccesi
              </span>
            </h1>
            <div
              ref={roleRef}
              className="flex w-full items-center justify-between gap-4 whitespace-nowrap pb-1 font-jetbrains uppercase md:w-auto md:flex-col md:items-end"
            >
              <p className="text-sm tracking-[0.15em] text-[var(--accent)] md:order-2 md:text-[clamp(1rem,1.1vw,1.75rem)]">
                {SITE_ROLE}
              </p>
              <p className="rounded-md border border-current/30 px-3 py-1 text-xs tracking-[0.08em] text-light-secondary md:px-[1em] md:py-[0.4em] md:text-[clamp(0.75rem,0.75vw,1.125rem)]">
                {SITE_VERSION}
              </p>
            </div>
          </div>

          {/* Intro text, shown on the full blue screen */}
          <div
            ref={introLayerRef}
            className="hero-intro absolute inset-0 flex items-center px-[clamp(1rem,4vw,4rem)] text-white"
          >
            <p
              ref={introRef}
              className="max-w-[34em] text-[clamp(min(1.75rem,4vh),min(4.3vw,8.4vh),8rem)] font-bold leading-[1.12] tracking-[-0.025em] [font-stretch:112%]"
            >
              {INTRO_TEXT}
            </p>
          </div>
        </div>
      </section>
      <noscript>
        <style>{`.hero-section,.hero-sticky{height:auto!important}.hero-sticky{position:relative!important;padding-top:100vh}.hero-name{top:0;bottom:auto!important;height:100vh}.hero-intro{position:relative!important;opacity:1!important;background:#3455ff;padding-block:6rem}`}</style>
      </noscript>

      {/* =================== FEATURED WORK =================== */}
      <section
        aria-label="Featured work"
        className="border-t border-[var(--line)] px-[clamp(1rem,4vw,4rem)] py-[clamp(6rem,14vw,12rem)]"
      >
        <div className="grid gap-[clamp(6rem,14vw,16rem)]">
          {featuredProjects.map((project, index) => (
            <ProjectShowcase key={project.id} project={project} index={index} />
          ))}
        </div>

        <div className="mt-[clamp(3rem,7vw,5rem)] border-t border-[var(--line)] pt-6">
          <TransitionLink
            href="/works"
            className="group/link inline-flex items-center gap-3 font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase tracking-[0.12em] text-light-primary transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            Works
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="transition-transform group-hover/link:translate-x-1"
            />
          </TransitionLink>
        </div>
      </section>

      {/* =================== CLOSING =================== */}
      <section className="border-t border-[var(--line)] px-[clamp(1rem,4vw,4rem)] py-[clamp(6rem,14vw,12rem)]">
        <h2 className="page-title">{AVAILABLE_FOR_WORK_TITLE}</h2>
        <p className="mt-6 max-w-[60ch] text-[clamp(1.125rem,1.45vw,2.25rem)] leading-snug text-light-secondary">
          {AVAILABLE_FOR_WORK_TEXT}
        </p>
        <TransitionLink
          href="/contact"
          className="group/link mt-8 inline-flex items-center gap-3 border-b border-[var(--line)] pb-2 font-jetbrains text-[clamp(0.875rem,0.95vw,1.5rem)] uppercase tracking-[0.12em] text-light-primary transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          Contact
          <ArrowRight
            size={18}
            aria-hidden="true"
            className="transition-transform group-hover/link:translate-x-1"
          />
        </TransitionLink>
      </section>
    </main>
  );
}
