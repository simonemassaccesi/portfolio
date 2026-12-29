import { Github, Linkedin, Mail } from "lucide-react";
import TransitionLink from "./TransitionLink";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--line)] text-light-primary">
      <div className="mx-auto w-full max-w-[2560px] px-[clamp(1rem,4vw,4rem)]">
        {/* Big email */}
        <div className="border-b border-[var(--line)] py-10 md:py-14">
          <a
            href="mailto:mail@simonemassaccesi.it"
            className="inline-block max-w-full font-bold leading-[1.05] tracking-[-0.02em] text-[clamp(min(6.4vw,1.5rem),4.5vw,3.25rem)] [overflow-wrap:anywhere] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            mail@simonemassaccesi.it
          </a>
        </div>

        {/* Social + policies */}
        <div className="flex flex-col items-center justify-between gap-6 border-b border-[var(--line)] py-6 sm:flex-row">
          <div className="flex items-center gap-4">
            <a
              href="mailto:mail@simonemassaccesi.it"
              aria-label="Email"
              className="text-light-secondary transition-colors hover:text-light-primary"
            >
              <Mail size={20} />
            </a>
            <a
              href="https://www.linkedin.com/in/simonemassaccesi"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-light-secondary transition-colors hover:text-light-primary"
            >
              <Linkedin size={20} />
            </a>
            <a
              href="https://www.github.com/simonemassaccesi"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-light-secondary transition-colors hover:text-light-primary"
            >
              <Github size={20} />
            </a>
          </div>

          <div className="flex items-center gap-4 text-xs text-light-secondary">
            <TransitionLink
              href="/privacy"
              className="transition-colors hover:text-light-primary hover:underline"
            >
              Privacy Policy
            </TransitionLink>
            <span aria-hidden="true">•</span>
            <TransitionLink
              href="/cookies"
              className="transition-colors hover:text-light-primary hover:underline"
            >
              Cookie Policy
            </TransitionLink>
          </div>
        </div>

        {/* Copyright */}
        <div className="py-6 text-center sm:text-left">
          <p className="text-xs text-light-secondary">
            © {currentYear} Simone Massaccesi. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
