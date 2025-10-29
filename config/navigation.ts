import type { LucideIcon } from "lucide-react"
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Search,
  FileCheck,
  History,
  Wrench,
  User,
  HelpCircle,
  LifeBuoy,
} from "lucide-react"

export type AppNavItem = {
  title: string
  href: string
  icon: LucideIcon
  badge?: string
  description?: string
  external?: boolean
}

export type AppNavSection = {
  title: string
  items: AppNavItem[]
}

export const primaryNavigation: AppNavSection = {
  title: "Menu principal",
  items: [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Gerar Peça",
      href: "/generate",
      icon: FileText,
    },
    {
      title: "Chat Jurídico",
      href: "/chat",
      icon: MessageSquare,
    },
    {
      title: "Pesquisar",
      href: "/search",
      icon: Search,
    },
    {
      title: "Revisão",
      href: "/review",
      icon: FileCheck,
      badge: "IA",
    },
  ],
}

export const workflowNavigation: AppNavSection = {
  title: "Fluxo de trabalho",
  items: [
    {
      title: "Histórico",
      href: "/history",
      icon: History,
    },
    {
      title: "Ferramentas",
      href: "/tools",
      icon: Wrench,
    },
  ],
}

export const accountNavigation: AppNavSection = {
  title: "Conta & suporte",
  items: [
    {
      title: "Conta",
      href: "/account",
      icon: User,
    },
    {
      title: "Ajuda e suporte",
      href: "mailto:suporte@juizai.com",
      icon: HelpCircle,
      external: true,
    },
    {
      title: "Agendar demonstração",
      href: "https://cal.com/juizai/demo",
      icon: LifeBuoy,
      external: true,
    },
  ],
}

export const navigationSections: AppNavSection[] = [
  primaryNavigation,
  workflowNavigation,
  accountNavigation,
]

export const flattenedNavigation = navigationSections.flatMap(
  (section) => section.items
)

