"use client"

import Link from "next/link"
import dynamic from "next/dynamic"
import { ThemeToggle } from "@/components/nav/theme-toggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MobileNav } from "@/components/nav/mobile-nav"
import { ClientOnly } from "@/components/client-only"
import {
  Scale,
  User,
  Settings,
  LogOut,
  HelpCircle,
  Search,
} from "lucide-react"
import { SidebarTrigger } from "@/components/ui/sidebar"

const CommandMenu = dynamic(
  () => import("@/components/command-menu").then((mod) => ({ default: mod.CommandMenu })),
  { ssr: false }
)

export function Navbar() {
  const handleCommandMenuOpen = () => {
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      metaKey: true,
    })
    document.dispatchEvent(event)
  }

  return (
    <>
      <CommandMenu />
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <ClientOnly>
            <MobileNav />
            </ClientOnly>
            <div className="hidden md:block">
              <SidebarTrigger aria-label="Alternar sidebar" />
            </div>
            <Link href="/dashboard" className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <Scale className="h-5 w-5" />
              <span className="text-base font-bold">JuizAI</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="relative hidden h-9 w-full justify-start text-sm text-muted-foreground sm:flex sm:w-64 lg:w-80"
              onClick={handleCommandMenuOpen}
            >
              <Search className="mr-2 h-4 w-4" />
              <span>Pesquisar...</span>
              <kbd className="pointer-events-none absolute right-2 top-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                <span className="text-xs">⌘</span>K
              </kbd>
            </Button>
            
            <ThemeToggle />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Utilizador</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    utilizador@email.pt
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/account" className="flex cursor-pointer items-center">
                  <User className="mr-2 h-4 w-4" />
                  <span>Conta</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/account" className="flex cursor-pointer items-center">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Definições</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <HelpCircle className="mr-2 h-4 w-4" />
                <span>Ajuda</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Terminar sessão</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        </div>
      </header>
    </>
  );
}


