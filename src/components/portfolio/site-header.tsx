"use client";

import { CommandIcon } from "lucide-react";
import { useRef, useState } from "react";
import { triggerCommandMenu } from "@/components/command-menu";
import { MobileNav } from "@/components/mobile-nav";
import { ModeToggle } from "@/components/mode-toggle";
import { FLIGHT_LAUNCH_DEADZONE_PX } from "@/components/portfolio/flight/geometry";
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

const SECTION_IDS: readonly Exclude<PortfolioSectionId, "top">[] = [
  "projects",
  "work",
  "stack",
  "contact",
];

export function SiteHeader() {
  const { toggleTheme } = useThemeToggle();
  const [activeSection, setActiveSection] = useState<PortfolioSectionId>("top");
  const [isAirborne, setIsAirborne] = useState(false);
  const manualLockUntilRef = useRef(0);
  const lastActiveRef = useRef<PortfolioSectionId>("top");
  const syncActiveRef = useRef<() => void>(() => {});

  useGSAP(() => {
    const sectionTriggers: { id: PortfolioSectionId; st: ScrollTrigger }[] = [];
    let bottomTrigger: ScrollTrigger | null = null;
    // Extend past maxScroll so subpixel DPR or overscroll bounce at the footer never triggers onLeave.
    const pastBottom = () => ScrollTrigger.maxScroll(window) + 9999;

    const resolveActiveSection = (): PortfolioSectionId => {
      if (
        bottomTrigger &&
        (bottomTrigger.isActive || bottomTrigger.progress > 0)
      ) {
        return "contact";
      }
      for (let i = sectionTriggers.length - 1; i >= 0; i--) {
        const { st, id } = sectionTriggers[i];
        if (st.isActive || st.progress > 0) {
          return id;
        }
      }
      return "top";
    };

    const syncActiveSection = (force = false) => {
      if (!force && performance.now() < manualLockUntilRef.current) return;
      const next = resolveActiveSection();
      if (lastActiveRef.current === next) return;
      lastActiveRef.current = next;
      setActiveSection(next);
    };

    syncActiveRef.current = () => syncActiveSection(true);

    ScrollTrigger.create({
      start: FLIGHT_LAUNCH_DEADZONE_PX,
      end: pastBottom,
      onToggle: (self) => setIsAirborne(self.isActive || self.progress > 0),
    });

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;

      const st = ScrollTrigger.create({
        trigger: el,
        start: id === "contact" ? "top 62%" : "top 38%",
        end: pastBottom,
        onToggle: () => syncActiveSection(false),
      });

      sectionTriggers.push({ id, st });
    }

    bottomTrigger = ScrollTrigger.create({
      start: () => Math.max(0, ScrollTrigger.maxScroll(window) - 180),
      end: pastBottom,
      onToggle: () => syncActiveSection(false),
      onRefresh: () => {
        setIsAirborne(window.scrollY >= FLIGHT_LAUNCH_DEADZONE_PX);
        syncActiveSection(true);
      },
    });

    ScrollTrigger.refresh();
    setIsAirborne(window.scrollY >= FLIGHT_LAUNCH_DEADZONE_PX);
    syncActiveSection(true);

    let active = true;
    const onFontsOrLoad = () => {
      if (!active) return;
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", onFontsOrLoad);
    void document.fonts?.ready.then(onFontsOrLoad);

    return () => {
      active = false;
      syncActiveRef.current = () => {};
      window.removeEventListener("load", onFontsOrLoad);
    };
  }, []);

  const handleSectionSelect = (nextValue: unknown) => {
    if (typeof nextValue !== "string") return;
    const match = PORTFOLIO_NAV_ITEMS.find((item) => item.id === nextValue);
    if (!match) return;
    manualLockUntilRef.current = performance.now() + 900;
    lastActiveRef.current = match.id;
    setActiveSection(match.id);
    scrollToPortfolioSection(match.id, () => {
      manualLockUntilRef.current = 0;
      syncActiveRef.current();
    });
  };

  return (
    <>
      <header className="relative z-10 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="flex h-16 items-center justify-between gap-4 border-b border-dashed border-border">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSectionSelect("top")}
                className="cursor-pointer font-heading text-base font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {DATA.shortName}
              </button>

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

            <p className="font-mono text-xs font-medium text-muted-foreground">
              <span className="hidden sm:inline">{DATA.role}</span>
              <span className="sm:hidden">Full-Stack</span>
            </p>
          </div>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <nav
          aria-label="Navegação principal"
          className="paper-surface pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-border bg-popover p-1.5 shadow-md"
        >
          <Tabs
            value={activeSection}
            onValueChange={handleSectionSelect}
            className="hidden md:block"
          >
            <TabsList
              aria-label="Seções do portfólio"
              className="bg-transparent p-0"
            >
              {PORTFOLIO_NAV_ITEMS.map((item) => (
                <TabsTab key={item.id} value={item.id} className="px-3.5">
                  {item.label}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>

          <MobileNav
            activeSection={activeSection}
            onSelectSection={handleSectionSelect}
          />

          <span
            aria-hidden="true"
            className="mx-0.5 h-5 border-l border-dashed border-border"
          />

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
        </nav>
      </div>
    </>
  );
}
