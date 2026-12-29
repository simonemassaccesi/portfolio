"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { useTransition } from "@/app/context/TransitionContext";

type TransitionLinkProps = ComponentProps<typeof Link> & {
  children?: ReactNode;
};

export default function TransitionLink({
  href,
  children,
  onClick,
  ...rest
}: TransitionLinkProps) {
  const pathname = usePathname();
  const { startTransition, isTransitioning } = useTransition();
  const hrefStr = typeof href === "string" ? href : (href?.pathname ?? "/");

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Let the browser handle modified clicks (new tab, download, ...)
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      e.button !== 0
    ) {
      onClick?.(e);
      return;
    }

    // Reduced motion: navigate immediately
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClick?.(e);
      return;
    }

    // Same page: nothing to transition
    if (hrefStr === pathname) {
      onClick?.(e);
      return;
    }

    // Already transitioning: block
    if (isTransitioning) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    onClick?.(e);
    startTransition(hrefStr);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
