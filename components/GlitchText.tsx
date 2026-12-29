"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

// No "<", ">" or "&": GSAP writes them as HTML and the word would shrink
const GLITCH_CHARS = "{}[]/=+*#01";

// Text that scrambles for a moment when its link is hovered or focused.
// The link needs an aria-label: this text is hidden from screen readers.
export default function GlitchText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const link = el?.closest("a");
    if (!el || !link) return;

    const play = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.killTweensOf(el);
      gsap.to(el, {
        duration: 0.55,
        ease: "none",
        scrambleText: { text, chars: GLITCH_CHARS, speed: 0.8 },
      });
      // Restart the CSS color split
      el.classList.remove("is-glitching");
      void el.offsetWidth;
      el.classList.add("is-glitching");
    };
    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") play();
    };
    const onFocus = () => {
      if (link.matches(":focus-visible")) play();
    };

    link.addEventListener("pointerenter", onPointerEnter);
    link.addEventListener("focus", onFocus);
    return () => {
      link.removeEventListener("pointerenter", onPointerEnter);
      link.removeEventListener("focus", onFocus);
      gsap.killTweensOf(el);
      el.textContent = text;
    };
  }, [text]);

  return (
    <span ref={ref} aria-hidden="true" className="glitch-text">
      {text}
    </span>
  );
}
