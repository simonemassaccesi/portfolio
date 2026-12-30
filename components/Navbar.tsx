"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Sun, Moon, Menu, X } from "lucide-react";
import TransitionLink from "./TransitionLink";
import GlitchText from "./GlitchText";
import { useTheme } from "@/app/context/ThemeContext";
import { useLenis } from "@/components/SmoothScroll";
import { gsap } from "@/lib/gsap";
import Image from "next/image";

const navLinks = [
  { href: "/skills", label: "Skills" },
  { href: "/experience", label: "Experience" },
  { href: "/works", label: "Works" },
  { href: "/contact", label: "Contact" },
];

const homeLink = { href: "/", label: "Home" };
const allLinks = [homeLink, ...navLinks];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { lenis } = useLenis();

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const lastScrollY = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Hide on scroll down, show on scroll up (navbar stays solid after 80px)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      lastScrollY.current = y;
      setScrolled(y > 80);
      if (y <= 80 || delta < -2) setHidden(false);
      else if (delta > 2 && y > 80) setHidden(true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Open the fullscreen menu
  useEffect(() => {
    if (!menuOpen) return;
    setHidden(false);
    if (lenis) lenis.stop();
    else document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    if (!panel) return;

    const items = itemRefs.current.filter(Boolean) as HTMLLIElement[];
    panel.querySelector<HTMLAnchorElement>("a")?.focus();

    if (reducedMotion) {
      gsap.set(panel, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 });
      gsap.set(items, { opacity: 1, y: 0 });
    } else {
      gsap.fromTo(
        panel,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power3.out" },
      );
      gsap.fromTo(
        items,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.06,
          delay: 0.2,
          ease: "power3.out",
        },
      );
    }

    return () => {
      if (lenis) lenis.start();
      else document.body.style.overflow = "";
      gsap.killTweensOf([panel, ...items]);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  const closeMenu = useCallback(() => {
    const panel = panelRef.current;
    if (reducedMotion || !panel) {
      setMenuOpen(false);
      menuButtonRef.current?.focus();
      return;
    }
    const items = itemRefs.current.filter(Boolean) as HTMLLIElement[];
    gsap.to(items, {
      opacity: 0,
      y: -16,
      duration: 0.18,
      stagger: 0.02,
      ease: "power2.in",
    });
    gsap.to(panel, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.35,
      delay: 0.12,
      ease: "power3.in",
      onComplete: () => {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      },
    });
  }, [reducedMotion]);

  // Close on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  const atTop = !scrolled;

  return (
    <>
      <header
        inert={menuOpen}
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          hidden ? "-translate-y-full" : "translate-y-0"
        } ${
          atTop
            ? "border-b border-transparent"
            : "border-b border-[var(--line)] bg-[var(--bg)]"
        }`}
      >
        <div className="mx-auto flex h-16 md:h-20 items-center justify-between px-[clamp(1rem,4vw,4rem)] text-[var(--text)]">
          {/* SM logo */}
          <TransitionLink
            href="/"
            aria-label="Simone Massaccesi — home"
            className="transition-opacity hover:opacity-70"
          >
            <Image
              src="/images/logo/logo.png"
              alt=""
              width={416}
              height={384}
              loading="eager"
              sizes="52px"
              className="h-10 w-auto [html:not([data-theme=dark])_&]:brightness-0 md:h-12"
            />
          </TransitionLink>

          {/* Desktop nav */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-6 lg:gap-8"
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <TransitionLink
                  key={link.href}
                  href={link.href}
                  aria-label={link.label}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative pb-1 font-jetbrains text-[clamp(1rem,0.8vw,1.25rem)] uppercase tracking-[0.12em] transition-opacity hover:opacity-100 ${
                    isActive
                      ? "opacity-100 after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:bg-[var(--accent)]"
                      : "opacity-70"
                  }`}
                >
                  <GlitchText text={link.label} />
                </TransitionLink>
              );
            })}
            <span
              className="mx-1 hidden h-5 w-px bg-[var(--line)] lg:block"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center rounded-sm p-2 transition-colors hover:bg-[var(--line)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </nav>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center rounded-sm p-2 transition-colors hover:bg-[var(--line)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="inline-flex items-center gap-2 rounded-sm py-2 pr-2 font-jetbrains text-base uppercase tracking-[0.12em] transition-colors hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              <Menu size={18} aria-hidden="true" />
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen mobile menu */}
      {menuOpen && (
        <div
          ref={panelRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] flex flex-col justify-center bg-[#3455ff] px-[clamp(1.5rem,6vw,4rem)] md:hidden"
          style={{
            clipPath: reducedMotion
              ? "inset(0% 0% 0% 0%)"
              : "inset(100% 0% 0% 0%)",
          }}
        >
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="absolute right-[clamp(1.5rem,6vw,4rem)] top-5 inline-flex items-center justify-center p-2 text-white transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 cursor-pointer"
          >
            <X size={28} aria-hidden="true" />
          </button>
          <ul>
            {allLinks.map((link, i) => {
              const isActive = pathname === link.href;
              return (
                <li
                  key={link.href}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  className="border-b border-white/25 pb-4 pt-4 first:pt-0"
                  style={{ opacity: reducedMotion ? 1 : 0 }}
                >
                  <TransitionLink
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={isActive ? "page" : undefined}
                    className="text-[clamp(1.75rem,10.2vw,5rem)] font-bold uppercase leading-[0.95] tracking-[-0.03em] text-white [font-stretch:125%] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
