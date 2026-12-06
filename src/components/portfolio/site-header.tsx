"use client";

import { CommandIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { triggerCommandMenu } from "@/components/command-menu";
import { MobileNav } from "@/components/mobile-nav";
import { ModeToggle } from "@/components/mode-toggle";
import { PlaneStencil } from "@/components/portfolio/flight/plane-stencil";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { useThemeToggle } from "@/components/ui/theme-transition";
import { DATA } from "@/data/resume";
import {
  PORTFOLIO_NAV_ITEMS,
  type PortfolioSectionId,
  scrollToPortfolioSection,
} from "@/lib/portfolio-actions";

export function SiteHeader() {
  const { toggleTheme } = useThemeToggle();
  const [activeSection, setActiveSection] = useState<PortfolioSectionId>("top");
  const [isAirborne, setIsAirborne] = useState(false);
  const manualLockUntilRef = useRef(0);
  const lastActiveRef = useRef<PortfolioSectionId>("top");
  const lastAirborneRef = useRef(false);

  useEffect(() => {
    let viewportHeight = window.innerHeight;
    let scrollHeight = document.documentElement.scrollHeight;
    let sectionTops: { id: PortfolioSectionId; top: number }[] = [];
    let scrollRafId: number | null = null;
    let measureRafId: number | null = null;

    const syncScrollState = () => {
      scrollRafId = null;
      const y = window.scrollY;
      const nextAirborne = y > 32;
      if (nextAirborne !== lastAirborneRef.current) {
        lastAirborneRef.current = nextAirborne;
        setIsAirborne(nextAirborne);
      }

      if (performance.now() < manualLockUntilRef.current) return;

      let nextSection: PortfolioSectionId = "top";
      if (y <= 60) {
        nextSection = "top";
      } else if (y + viewportHeight >= scrollHeight - 40) {
        nextSection = "contact";
      } else {
        const probeY = y + viewportHeight * 0.38;
        for (const section of sectionTops) {
          if (section.top <= probeY) {
            nextSection = section.id;
          }
        }
      }

      if (nextSection !== lastActiveRef.current) {
        lastActiveRef.current = nextSection;
        setActiveSection(nextSection);
      }
    };

    const measure = () => {
      if (measureRafId !== null) window.cancelAnimationFrame(measureRafId);
      measureRafId = window.requestAnimationFrame(() => {
        measureRafId = null;
        const y = window.scrollY;
        viewportHeight = window.innerHeight;
        scrollHeight = document.documentElement.scrollHeight;
        const nextTops: { id: PortfolioSectionId; top: number }[] = [];
        for (const item of PORTFOLIO_NAV_ITEMS) {
          if (item.id === "top") continue;
          const el = document.getElementById(item.id);
          if (!el) continue;
          nextTops.push({
            id: item.id,
            top: el.getBoundingClientRect().top + y,
          });
        }
        sectionTops = nextTops;
        syncScrollState();
      });
    };

    const onScroll = () => {
      if (scrollRafId === null) {
        scrollRafId = window.requestAnimationFrame(syncScrollState);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("load", measure);

    return () => {
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      if (measureRafId !== null) window.cancelAnimationFrame(measureRafId);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, []);

  const handleSectionSelect = (nextValue: unknown) => {
    if (typeof nextValue !== "string") return;
    const match = PORTFOLIO_NAV_ITEMS.find((item) => item.id === nextValue);
    if (!match) return;
    manualLockUntilRef.current = performance.now() + 700;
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
