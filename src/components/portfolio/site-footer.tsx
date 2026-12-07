"use client";

import { triggerCommandMenu } from "@/components/command-menu";
import { DATA } from "@/data/resume";

export function SiteFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-border pt-6 pb-24 text-sm text-muted-foreground sm:pb-28">
      <p>
        © {new Date().getFullYear()} {DATA.name}
      </p>

      <div className="flex items-center gap-5">
        <a
          href={DATA.contact.social.GitHub.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          GitHub
        </a>
        <a
          href={DATA.contact.social.LinkedIn.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          LinkedIn
        </a>
        <button
          type="button"
          onClick={triggerCommandMenu}
          className="cursor-pointer font-mono text-foreground underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          ⌘K
        </button>
      </div>
    </footer>
  );
}
