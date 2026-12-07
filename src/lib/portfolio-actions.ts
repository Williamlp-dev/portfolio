"use client";

import { toastManager } from "@/components/ui/toast";
import { DATA } from "@/data/resume";
import { gsap } from "@/lib/gsap";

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

export function scrollToPortfolioSection(
  id: PortfolioSectionId,
  onSettled?: () => void,
) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (id !== "top" && !document.getElementById(id)) {
    onSettled?.();
    return;
  }

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    onSettled?.();
  };

  gsap.to(window, {
    duration: reduced ? 0 : 0.65,
    scrollTo: {
      y: id === "top" ? 0 : `#${id}`,
      offsetY: id === "top" ? 0 : 24,
      autoKill: true,
      onAutoKill: finish,
    },
    ease: "power2.out",
    overwrite: "auto",
    onComplete: finish,
  });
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
