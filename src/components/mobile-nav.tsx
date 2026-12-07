"use client";

import { ArrowUpRight, FileDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CopyEmailButton } from "@/components/copy-email-button";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/components/ui/drawer";
import { DATA } from "@/data/resume";
import {
  PORTFOLIO_NAV_ITEMS,
  type PortfolioSectionId,
} from "@/lib/portfolio-actions";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  activeSection: PortfolioSectionId;
  onSelectSection: (id: PortfolioSectionId) => void;
}

export function MobileNav({ activeSection, onSelectSection }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pendingSectionRef = useRef<PortfolioSectionId | null>(null);
  const activeItem =
    PORTFOLIO_NAV_ITEMS.find((item) => item.id === activeSection) ??
    PORTFOLIO_NAV_ITEMS[0];

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        pendingSectionRef.current = null;
        setOpen(false);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleSelect = (id: PortfolioSectionId) => {
    pendingSectionRef.current = id;
    setOpen(false);
  };

  const handleOpenChangeComplete = (isOpen: boolean) => {
    if (isOpen) return;
    const target = pendingSectionRef.current;
    if (!target) return;
    pendingSectionRef.current = null;
    onSelectSection(target);
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Abrir menu de navegação. Seção atual: ${activeItem.label}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex h-8 cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-accent"
        />
        <span className="font-mono text-xs font-medium tabular-nums text-muted-foreground">
          {activeItem.code}
        </span>
        <span>{activeItem.label}</span>
        <Menu
          className="ms-0.5 size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </button>

      <Drawer
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            pendingSectionRef.current = null;
          }
          setOpen(nextOpen);
        }}
        onOpenChangeComplete={handleOpenChangeComplete}
      >
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>{DATA.shortName}</DrawerTitle>
            <DrawerDescription className="sr-only">
              Navegação pelas seções do portfólio e canais de contato.
            </DrawerDescription>

            <Button
              variant="secondary"
              size="icon-sm"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu de navegação"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </DrawerHeader>

          <DrawerPanel>
            <nav aria-label="Seções do portfólio">
              <ul className="space-y-1.5">
                {PORTFOLIO_NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        aria-current={isActive ? "location" : undefined}
                        className={cn(
                          "group relative flex min-h-12 w-full cursor-pointer select-none items-center rounded-xl px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isActive
                            ? "text-primary-foreground"
                            : "text-foreground",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute inset-0 z-0 origin-center rounded-[inherit] transition-[background-color,transform] duration-75 ease-linear group-active:[transform:scaleX(0.96)] motion-reduce:transition-none motion-reduce:group-active:[transform:none]",
                            isActive
                              ? "paper-surface bg-primary"
                              : "bg-transparent group-active:bg-card",
                          )}
                        />
                        <span className="relative z-10 flex w-full items-center gap-3.5">
                          <span
                            className={cn(
                              "font-mono text-xs font-medium tabular-nums",
                              isActive
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground",
                            )}
                          >
                            {item.code}
                          </span>
                          <span className="text-base font-medium">
                            {item.label}
                          </span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="ms-auto size-1.5 rounded-full bg-primary-foreground"
                            />
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </DrawerPanel>

          <DrawerFooter>
            <Button
              size="default"
              className="w-full"
              render={
                // biome-ignore lint/a11y/useAnchorContent: Base UI render composition
                <a
                  href={DATA.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                />
              }
            >
              <span>Chamar no WhatsApp</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>

            <CopyEmailButton
              label={DATA.contact.email}
              variant="inline"
              className="py-1 text-xs"
            />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-foreground">
              <a
                href={DATA.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <FileDown className="size-4" aria-hidden="true" />
                <span className="underline decoration-dashed underline-offset-4">
                  Currículo
                </span>
              </a>
              <a
                href={DATA.contact.social.GitHub.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="py-1 underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                GitHub
              </a>
              <a
                href={DATA.contact.social.LinkedIn.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="py-1 underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                LinkedIn
              </a>
            </div>
          </DrawerFooter>
        </DrawerPopup>
      </Drawer>
    </div>
  );
}
