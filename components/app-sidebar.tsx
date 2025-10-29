"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  accountNavigation,
  primaryNavigation,
  workflowNavigation,
} from "@/config/navigation"
import { LifeBuoy, Sparkles } from "lucide-react"

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

  const renderNavigationGroup = (
    title: string,
    items: typeof primaryNavigation.items
  ) => {
    const isActive = (href: string) => {
      if (href.startsWith("mailto:")) {
        return false
      }

      if (href === "/dashboard") {
        return pathname === href
      }

      return pathname?.startsWith(href)
    }

    return (
      <SidebarGroup>
        <SidebarGroupLabel>{title}</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {items.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              const Wrapper = item.external ? "a" : Link
              const wrapperProps = item.external
                ? {
                    href: item.href,
                    target: "_blank",
                    rel: "noopener noreferrer",
                  }
                : { href: item.href }

              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    tooltip={item.title}
                  >
                    <Wrapper {...wrapperProps}>
                      <Icon className="size-4" />
                      <span>{item.title}</span>
                    </Wrapper>
                  </SidebarMenuButton>
                  {item.badge ? (
                    <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    )
  }

  return (
    <Sidebar
      className="border-r border-sidebar-border"
      collapsible="offcanvas"
      {...props}
    >
      <SidebarHeader className="gap-3 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wide text-sidebar-foreground/70">
              Painel principal
            </span>
            <span className="text-base font-semibold">JuizAI</span>
          </div>
          <Badge variant="outline" className="text-[10px] uppercase">
            Beta
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-sidebar-foreground/70">
          Acompanhe as métricas, gere documentos e colabore com a equipa jurídica
          num só lugar.
        </p>
      </SidebarHeader>
      <SidebarContent className="gap-4">
        {renderNavigationGroup(primaryNavigation.title, primaryNavigation.items)}
        {renderNavigationGroup(workflowNavigation.title, workflowNavigation.items)}
        {renderNavigationGroup(accountNavigation.title, accountNavigation.items)}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <div className="rounded-lg bg-sidebar-accent/50 p-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="size-4 text-sidebar-accent-foreground" />
            Nova funcionalidade
          </div>
          <p className="mt-2 text-xs text-sidebar-foreground/70">
            Teste a revisão inteligente para reduzir o tempo de análise de peças em
            até 40%.
          </p>
          <Button
            size="sm"
            className="mt-3 w-full"
            asChild
            variant="secondary"
          >
            <Link href="/review">Experimente agora</Link>
          </Button>
        </div>
        <Button
          size="sm"
          variant="ghost"
          className="justify-start gap-2"
          asChild
        >
          <a href="https://cal.com/juizai/demo" target="_blank" rel="noopener noreferrer">
            <LifeBuoy className="size-4" />
            Agendar demonstração
          </a>
        </Button>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

