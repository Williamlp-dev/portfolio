export const DATA = {
  name: "William Lopes da Silva",
  shortName: "William Lopes",
  role: "Engenheiro de Software Full-Stack",
  url: "https://www.williamlopes.dev.br/",
  cvUrl: "/Currículo - William Lopes Da Silva.pdf",
  location: "Pernambuco, BR",
  avatarUrl: "/me.png",
  description:
    "Desenvolvedor full-stack focado em TypeScript, performance e cuidado real com cada detalhe da interface. Gosto de resolver problemas do zero, da arquitetura no backend até a experiência final de quem usa.",
  stackGroups: [
    {
      title: "Interface e Web",
      items: [
        "React",
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "React Query",
        "React Router",
      ],
    },
    {
      title: "Backend e Dados",
      items: [
        "Node.js",
        "Fastify",
        "NestJS",
        "Python",
        "PostgreSQL",
        "Prisma",
        "Drizzle ORM",
      ],
    },
    {
      title: "Infra, Mobile e IA",
      items: [
        "Docker",
        "Cloudflare",
        "Vercel",
        "GitHub",
        "Flutter",
        "Dart",
        "Vitest",
        "Jest",
        "Claude AI",
      ],
    },
  ],
  contact: {
    email: "williamlp.dev@gmail.com",
    whatsappUrl: "https://wa.me/5581985044180",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/Williamlp-dev",
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/william-lopes-5537792a1",
      },
    },
  },
  work: [
    {
      company: "Kebrada Burguer",
      location: "Remoto",
      title: "Desenvolvedor Full-Stack",
      logoUrl: "/logo/logo-kebrada.webp",
      logoBg: "#E53935",
      period: "Mar 2025 a Jun 2025",
      impact: "R$ 350k+ processados",
      description:
        "Projetei e lancei do zero um SaaS de cardápio digital com infraestrutura Docker e painel administrativo em tempo real para estoque e promoções.",
    },
    {
      company: "N1 Burger",
      location: "Remoto",
      title: "Desenvolvedor Front-End",
      logoUrl: "/logo/logo-n1.webp",
      logoBg: "#FFAC00",
      period: "Dez 2024 a Mar 2025",
      impact: "30k+ visitas mensais sustentadas",
      description:
        "Conduzi a engenharia frontend de uma aplicação de alto tráfego, com foco em estabilidade operacional, velocidade de carregamento e conversão.",
    },
  ],
  education: [
    {
      school: "Uninassau",
      degree: "Tecnólogo em Análise e Desenvolvimento de Sistemas",
      description:
        "Cinco períodos de graduação passando por diversas disciplinas, projetos práticos e desafios técnicos que construíram minha base em engenharia de software, algoritmos e trabalho em equipe.",
      logoUrl: "/logo/logo-uninassau.webp",
      logoBg: "#FFFFFF",
      period: "2022 a 2025",
    },
  ],
  projects: [
    {
      id: "taut-ui",
      title: "Taut UI",
      subtitle: "Biblioteca de Componentes com Base UI e shadcn",
      year: "2026",
      url: "https://taut-ui.com",
      githubUrl: "https://github.com/Williamlp-dev/taut-ui",
      specs: [
        "Base UI + shadcn Registry (aprovado)",
        "Física spring nativa em CSS",
        "Zero libs externas de animação",
      ],
      description:
        "Biblioteca de componentes construída sobre Base UI e shadcn para Tailwind CSS v4, distribuída e aprovada no shadcn registry oficial. Entrega física spring nativa e interações táteis sem depender de bibliotecas externas de animação.",
      technologies: ["React", "TypeScript", "Tailwind CSS", "Next.js"],
      video: "/videos/taut-ui-launch.mp4",
    },
    {
      id: "shark-hub",
      title: "Shark Hub",
      subtitle: "Configurador Desktop para Attack Shark X8 Plus",
      year: "2026",
      url: "",
      githubUrl: "https://github.com/Williamlp-dev/shark-hub",
      specs: [
        "Executável (.exe) via engenharia reversa",
        "DPI, Polling Rate e Macros",
        "Gravação na Memória Onboard",
      ],
      description:
        "Aplicativo desktop (.exe) desenvolvido com engenharia reversa do protocolo do Attack Shark X8 Plus. Permite ajustar DPI, polling rate, macros e remapeamento de teclas com gravação direta na memória onboard do mouse.",
      technologies: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
      video: "/videos/attack-shark-hub-promo.mp4",
    },
  ],
} as const;
