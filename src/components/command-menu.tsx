"use client";

import {
  ArrowUpRight,
  Briefcase,
  Code2,
  Copy,
  FileDown,
  FolderGit2,
  Layers,
  Mail,
  MessageCircle,
  MoonStar,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Command,
  CommandCollection,
  CommandDialog,
  CommandDialogPopup,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Icons } from "@/components/ui/icons";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { useThemeToggle } from "@/components/ui/theme-transition";
import { DATA } from "@/data/resume";
import {
  copyPortfolioEmail,
  type PortfolioSectionId,
  scrollToPortfolioSection,
} from "@/lib/portfolio-actions";

const OPEN_COMMAND_EVENT = "portfolio:open-command";

export function triggerCommandMenu() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT));
  }
}

interface CommandEntry {
  id: string;
  label: string;
  keywords: string;
  shortcut?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

interface CommandGroupEntry {
  value: string;
  items: CommandEntry[];
}

function CommandMenuContent({ onClose }: { onClose: () => void }) {
  const { toggleTheme } = useThemeToggle();

  const navigateTo = (id: PortfolioSectionId) => {
    onClose();
    setTimeout(() => {
      scrollToPortfolioSection(id);
    }, 60);
  };

  const copyEmail = async () => {
    onClose();
    await copyPortfolioEmail();
  };

  const openExternal = (url: string) => {
    onClose();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const groups: CommandGroupEntry[] = [
    {
      value: "Seções",
      items: [
        {
          id: "nav-projects",
          label: "Projetos: Taut UI e Shark Hub",
          keywords: "projetos cases taut ui shark hub videos",
          icon: <FolderGit2 className="size-4" aria-hidden="true" />,
          onSelect: () => navigateTo("projects"),
        },
        {
          id: "nav-work",
          label: "Trajetória e Formação",
          keywords: "trabalho experiencia kebrada n1 uninassau",
          icon: <Briefcase className="size-4" aria-hidden="true" />,
          onSelect: () => navigateTo("work"),
        },
        {
          id: "nav-stack",
          label: "Stack de produção",
          keywords: "stack tecnologias react nextjs node docker flutter",
          icon: <Layers className="size-4" aria-hidden="true" />,
          onSelect: () => navigateTo("stack"),
        },
        {
          id: "nav-contact",
          label: "Contato",
          keywords: "contato falar orcamento whatsapp email",
          icon: <Mail className="size-4" aria-hidden="true" />,
          onSelect: () => navigateTo("contact"),
        },
      ],
    },
    {
      value: "Ações rápidas",
      items: [
        {
          id: "act-whatsapp",
          label: "Chamar no WhatsApp",
          keywords: "whatsapp telefone mensagem conversar",
          shortcut: "↗",
          icon: <MessageCircle className="size-4" aria-hidden="true" />,
          onSelect: () => openExternal(DATA.contact.whatsappUrl),
        },
        {
          id: "act-copy-email",
          label: `Copiar e-mail (${DATA.contact.email})`,
          keywords: "copiar email contato",
          shortcut: "⌘C",
          icon: <Copy className="size-4" aria-hidden="true" />,
          onSelect: copyEmail,
        },
        {
          id: "act-cv",
          label: "Baixar currículo (PDF)",
          keywords: "cv curriculo pdf download",
          shortcut: "PDF",
          icon: <FileDown className="size-4" aria-hidden="true" />,
          onSelect: () => openExternal(DATA.cvUrl),
        },
        {
          id: "act-theme",
          label: "Alternar tema (Claro / Escuro)",
          keywords: "tema escuro claro modo dark light",
          shortcut: "Tema",
          icon: <MoonStar className="size-4" aria-hidden="true" />,
          onSelect: () => {
            onClose();
            setTimeout(() => toggleTheme(), 90);
          },
        },
      ],
    },
    {
      value: "Links externos",
      items: [
        {
          id: "soc-github",
          label: "GitHub (@Williamlp-dev)",
          keywords: "github codigo repositorios open source",
          shortcut: "↗",
          icon: <Icons.github className="size-4" aria-hidden="true" />,
          onSelect: () => openExternal(DATA.contact.social.GitHub.url),
        },
        {
          id: "soc-linkedin",
          label: "LinkedIn (William Lopes)",
          keywords: "linkedin carreira perfil",
          shortcut: "↗",
          icon: <Icons.linkedin className="size-4" aria-hidden="true" />,
          onSelect: () => openExternal(DATA.contact.social.LinkedIn.url),
        },
        {
          id: "soc-taut",
          label: "Taut UI (taut-ui.com)",
          keywords: "taut ui design system componentes",
          shortcut: "↗",
          icon: <Code2 className="size-4" aria-hidden="true" />,
          onSelect: () => openExternal(DATA.projects[0].url),
        },
      ],
    },
  ];

  return (
    <Command
      items={groups}
      itemToStringValue={(item: unknown) => {
        const entry = item as CommandEntry;
        return `${entry.label} ${entry.keywords}`;
      }}
    >
      <CommandInput placeholder="Navegar, copiar e-mail, baixar currículo..." />
      <CommandPanel>
        <CommandEmpty>Nenhum comando encontrado.</CommandEmpty>
        <CommandList>
          {(group: CommandGroupEntry, groupIdx: number) => (
            <div key={group.value}>
              {groupIdx > 0 && <CommandSeparator />}
              <CommandGroup items={group.items}>
                <CommandGroupLabel className="font-mono text-sm font-medium">
                  {group.value}
                </CommandGroupLabel>
                <CommandCollection>
                  {(item: CommandEntry) => (
                    <CommandItem
                      key={item.id}
                      value={item}
                      onClick={() => item.onSelect()}
                      className="cursor-pointer"
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                      {item.shortcut && (
                        <CommandShortcut>{item.shortcut}</CommandShortcut>
                      )}
                    </CommandItem>
                  )}
                </CommandCollection>
              </CommandGroup>
            </div>
          )}
        </CommandList>
      </CommandPanel>
      <CommandFooter>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <KbdGroup>
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
            </KbdGroup>
            <span>Navegar</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            <span>Executar</span>
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <span>{DATA.shortName}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
      </CommandFooter>
    </Command>
  );
}

export function CommandMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_EVENT, onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_EVENT, onCustomOpen);
    };
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandDialogPopup>
        <CommandMenuContent onClose={() => setOpen(false)} />
      </CommandDialogPopup>
    </CommandDialog>
  );
}
