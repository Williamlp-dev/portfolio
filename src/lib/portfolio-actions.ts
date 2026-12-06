"use client";

import { toastManager } from "@/components/ui/toast";
import { DATA } from "@/data/resume";

export type PortfolioSectionId =
  | "top"
  | "projects"
  | "work"
  | "stack"
  | "contact";

export const PORTFOLIO_NAV_ITEMS: readonly {
  id: PortfolioSectionId;
  code: string;
  label: string;
}[] = [
  { id: "top", code: "01", label: "Início" },
  { id: "projects", code: "02", label: "Projetos" },
  { id: "work", code: "03", label: "Trajetória" },
  { id: "stack", code: "04", label: "Stack" },
  { id: "contact", code: "05", label: "Contato" },
];

export const EMAIL_COPY_COOLDOWN_MS = 2000;

let lastEmailCopyAt = 0;

export function scrollToPortfolioSection(id: PortfolioSectionId) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduced ? "auto" : "smooth";

  if (id === "top") {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });
}

export async function copyPortfolioEmail(): Promise<
  "copied" | "cooldown" | "fallback"
> {
  const now = performance.now();
  if (now - lastEmailCopyAt < EMAIL_COPY_COOLDOWN_MS) {
    return "cooldown";
  }

  try {
    await navigator.clipboard.writeText(DATA.contact.email);
    lastEmailCopyAt = now;
    toastManager.add({
      title: "E-mail copiado",
      description: DATA.contact.email,
      type: "success",
    });
    return "copied";
  } catch {
    window.location.href = `mailto:${DATA.contact.email}`;
    return "fallback";
  }
}
