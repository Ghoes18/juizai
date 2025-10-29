"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  navigationSections,
  type AppNavItem,
} from "@/config/navigation"
import { Menu, Scale } from "lucide-react"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href.startsWith("mailto:")) {
      return false
    }

    if (href === "/dashboard") {
      return pathname === href
    }

    return pathname?.startsWith(href)
  }

  const renderNavItem = (item: AppNavItem) => {
    const Icon = item.icon
    const active = isActive(item.href)
    const Component = item.external ? "a" : Link
    const componentProps = item.external
      ? {
          href: item.href,
          target: "_blank",
          rel: "noreferrer",
        }
      : {
          href: item.href,
          onClick: () => setOpen(false),
        }

    return (
      <Component
        key={item.href}
        {...componentProps}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground",
          active
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground"
        )}
      >
        <Icon className={cn("h-4 w-4", active && "text-primary")} />
        <span className="flex-1 truncate">{item.title}</span>
        {item.badge ? <Badge variant="outline">{item.badge}</Badge> : null}
      </Component>
    )
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
        >
          <Menu className="h-6 w-6" />
          <span className="sr-only">Abrir menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="pr-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            JuizAI
          </SheetTitle>
          <SheetDescription>
            Navegue pelas funcionalidades
          </SheetDescription>
        </SheetHeader>
        <div className="my-4 h-[calc(100vh-8rem)] overflow-auto pb-10 pl-6">
          <div className="flex flex-col space-y-6">
            {navigationSections.map((section, index) => (
              <div key={section.title} className="space-y-3">
                <h4 className="text-sm font-semibold text-muted-foreground">
                  {section.title}
                </h4>
                <nav className="flex flex-col space-y-1">
                  {section.items.map((item) => renderNavItem(item))}
                </nav>
                {index < navigationSections.length - 1 ? (
                  <Separator className="!mb-0 !mt-4" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

