"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "@/app/context/TransitionContext";
import { useLenis } from "@/components/SmoothScroll";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Wavy paths (viewBox 0 0 100 100). y=0 top, y=100 bottom.
const FLAT_BOTTOM = "M 0 100 V 100 Q 50 100 100 100 V 100 z";
const MID_BOTTOM = "M 0 100 V 50 Q 50 0 100 50 V 100 z";
const COVERED = "M 0 100 V 0 Q 50 0 100 0 V 100 z";
// Same full cover, but drawn from the top edge: the reveal must start here.
const COVERED_TOP = "M 0 0 V 100 Q 50 100 100 100 V 0 z";
const MID_TOP = "M 0 0 V 50 Q 50 0 100 50 V 0 z";
const FLAT_TOP = "M 0 0 V 0 Q 50 0 100 0 V 0 z";

export default function PageTransition() {
  const { isTransitioning, pendingHref, completeTransition } = useTransition();
  const { lenis } = useLenis();
  const router = useRouter();
  const pathname = usePathname();

  const pathRef = useRef<SVGPathElement>(null);
  const prevPathnameRef = useRef(pathname);
  const inTransitionRef = useRef(false);

  // Cover: the wave rises from the bottom, then the new page is navigated to.
  useEffect(() => {
    if (!isTransitioning) return;
    inTransitionRef.current = true;
    const path = pathRef.current;

    const safety = window.setTimeout(() => {
      // Safety net: reveal after 4s even if navigation never completes.
      completeTransition();
    }, 4000);

    if (!path) {
      if (pendingHref) router.push(pendingHref);
      return () => window.clearTimeout(safety);
    }

    gsap.set(path, { attr: { d: FLAT_BOTTOM } });
    const tl = gsap.timeline({
      onComplete: () => {
        if (pendingHref) router.push(pendingHref);
      },
    });
    tl.to(path, {
      attr: { d: MID_BOTTOM },
      duration: 0.3,
      ease: "power2.in",
    }).to(path, { attr: { d: COVERED }, duration: 0.25, ease: "power2.out" });

    return () => {
      window.clearTimeout(safety);
      tl.kill();
    };
  }, [isTransitioning, pendingHref, completeTransition, router]);

  // Navigation finished: scroll to top instantly, refresh, reveal.
  useEffect(() => {
    if (pathname === prevPathnameRef.current) return;
    prevPathnameRef.current = pathname;
    if (!inTransitionRef.current) return;

    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true });
    ScrollTrigger.refresh();
    completeTransition();
  }, [pathname, lenis, completeTransition]);

  // Reveal: the wave exits from the top once navigation is done.
  useEffect(() => {
    if (isTransitioning) return;
    if (!inTransitionRef.current) return;
    inTransitionRef.current = false;

    const path = pathRef.current;
    if (!path) return;

    gsap.set(path, { attr: { d: COVERED_TOP } });
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(path, { attr: { d: FLAT_BOTTOM } });
      },
    });
    tl.to(path, {
      attr: { d: MID_TOP },
      duration: 0.3,
      ease: "power2.in",
    }).to(path, { attr: { d: FLAT_TOP }, duration: 0.3, ease: "power2.out" });

    return () => {
      tl.kill();
    };
  }, [isTransitioning]);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] h-full w-full"
    >
      <path ref={pathRef} d={FLAT_BOTTOM} fill="#3455ff" />
    </svg>
  );
}
