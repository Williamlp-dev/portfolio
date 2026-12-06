"use client";

import { CommandIcon } from "lucide-react";
import { useRef, useState } from "react";
import { triggerCommandMenu } from "@/components/command-menu";
import { MobileNav } from "@/components/mobile-nav";
import { ModeToggle } from "@/components/mode-toggle";
import { PlaneStencil } from "@/components/portfolio/flight/plane-stencil";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { useThemeToggle } from "@/components/ui/theme-transition";
import { DATA } from "@/data/resume";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  PORTFOLIO_NAV_ITEMS,
  type PortfolioSectionId,
  scrollToPortfolioSection,
} from "@/lib/portfolio-actions";

const SECTION_TRIGGERS: readonly {
  id: Exclude<PortfolioSectionId, "top">;
  prev: PortfolioSectionId;
}[] = [
  { id: "projects", prev: "top" },
  { id: "work", prev: "projects" },
  { id: "stack", prev: "work" },
  { id: "contact", prev: "stack" },
];

export function SiteHeader() {
  const { toggleTheme } = useThemeToggle();
  const [activeSection, setActiveSection] = useState<PortfolioSectionId>("top");
  const [isAirborne, setIsAirborne] = useState(false);
  const manualLockUntilRef = useRef(0);
  const lastActiveRef = useRef<PortfolioSectionId>("top");

  useGSAP(() => {
    const applySection = (id: PortfolioSectionId) => {
      if (performance.now() < manualLockUntilRef.current) return;
      if (lastActiveRef.current === id) return;
      lastActiveRef.current = id;
      setActiveSection(id);
    };

    ScrollTrigger.create({
      start: 24,
      end: "max",
      onEnter: () => setIsAirborne(true),
      onLeaveBack: () => setIsAirborne(false),
    });

    const sectionTriggers: { id: PortfolioSectionId; st: ScrollTrigger }[] = [];

    for (const { id, prev } of SECTION_TRIGGERS) {
      const el = document.getElementById(id);
      if (!el) continue;

      const st =
        id === "contact"
          ? ScrollTrigger.create({
              trigger: el,
              start: "top 72%",
              end: "max",
              onEnter: () => applySection("contact"),
              onLeaveBack: () => applySection("stack"),
            })
          : ScrollTrigger.create({
              trigger: el,
              start: "top 38%",
              end: "bottom 38%",
              onEnter: () => applySection(id),
              onEnterBack: () => applySection(id),
              onLeaveBack: () => applySection(prev),
            });

      sectionTriggers.push({ id, st });
    }

    const contactTrigger = sectionTriggers.find(
      (entry) => entry.id === "contact",
    )?.st;

    const bottomTrigger = ScrollTrigger.create({
      start: () => Math.max(0, ScrollTrigger.maxScroll(window) - 80),
      end: "max",
      onEnter: () => applySection("contact"),
      onLeaveBack: () => {
        if (!contactTrigger?.isActive) applySection("stack");
      },
    });

    const syncInitial = () => {
      setIsAirborne(window.scrollY > 24);
      let current: PortfolioSectionId = "top";
      for (const entry of sectionTriggers) {
        if (entry.st.isActive) current = entry.id;
      }
      if (bottomTrigger.isActive) current = "contact";
      lastActiveRef.current = current;
      setActiveSection(current);
    };

    ScrollTrigger.refresh();
    syncInitial();

    let active = true;
    const onFontsOrLoad = () => {
      if (!active) return;
      ScrollTrigger.refresh();
      syncInitial();
    };
    window.addEventListener("load", onFontsOrLoad);
    void document.fonts?.ready.then(onFontsOrLoad);

    return () => {
      active = false;
      window.removeEventListener("load", onFontsOrLoad);
    };
  }, []);

  const handleSectionSelect = (nextValue: unknown) => {
    if (typeof nextValue !== "string") return;
    const match = PORTFOLIO_NAV_ITEMS.find((item) => item.id === nextValue);
    if (!match) return;
    manualLockUntilRef.current = performance.now() + 750;
    lastActiveRef.current = match.id;
    setActiveSection(match.id);
    scrollToPortfolioSection(match.id);
  };

  return (
    <header className="paper-surface sticky top-0 z-30 bg-background pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex h-16 items-center justify-between gap-4 border-b border-dashed border-border">
          <div className="flex items-center gap-2.5">
            <a
              href="#top"
              className="font-heading text-base font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {DATA.shortName}
            </a>

            <button
              type="button"
              data-flight-stop="launch"
              onClick={() => handleSectionSelect("top")}
              aria-label="Molde de decolagem do avião: clicar para voltar ao topo"
              className="inline-flex h-10 w-12 shrink-0 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <PlaneStencil
                transform="scale(0.6)"
                active={isAirborne}
                strokeWidth={1.8}
                creaseWidth={1.4}
              />
            </button>
          </div>

          <Tabs
            value={activeSection}
            onValueChange={handleSectionSelect}
            className="hidden md:block"
          >
            <TabsList
              aria-label="Seções do portfólio"
              className="paper-surface w-fit border border-border bg-card"
            >
              {PORTFOLIO_NAV_ITEMS.map((item) => (
                <TabsTab key={item.id} value={item.id} className="px-3.5">
                  {item.label}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={triggerCommandMenu}
              aria-label="Abrir busca rápida (Ctrl+K)"
              className="hidden font-mono md:inline-flex"
            >
              <CommandIcon className="size-3.5" aria-hidden="true" />
              <span>K</span>
            </Button>

            <Button
              variant="secondary"
              size="icon-sm"
              onClick={toggleTheme}
              aria-label="Alternar tema claro e escuro"
            >
              <ModeToggle />
            </Button>

            <MobileNav
              activeSection={activeSection}
              onSelectSection={handleSectionSelect}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
