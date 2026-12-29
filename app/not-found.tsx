import { ArrowLeft } from "lucide-react";
import TransitionLink from "@/components/TransitionLink";

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col justify-center px-[clamp(1rem,4vw,4rem)] pt-24 pb-16">
      <h1 className="page-title">404</h1>
      <h2 className="mt-8 text-[clamp(1.5rem,3vw,2.5rem)] font-semibold leading-tight">
        Page Not Found
      </h2>
      <p className="mt-4 max-w-md text-light-secondary">
        Oops! The page you're looking for doesn't exist or has been moved.
      </p>
      <TransitionLink
        href="/"
        className="group/link mt-10 inline-flex w-fit items-center gap-3 border-b border-[var(--line)] pb-2 font-jetbrains text-sm uppercase tracking-[0.12em] text-light-primary transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
      >
        <ArrowLeft
          size={18}
          aria-hidden="true"
          className="transition-transform group-hover/link:-translate-x-1"
        />
        Back to Home
      </TransitionLink>
    </main>
  );
}
