"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Search,
  FileCheck,
  History,
  Wrench,
  User,
  Scale,
} from "lucide-react";

export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Digite um comando ou pesquisa..." />
      <CommandList>
        <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>
        <CommandGroup heading="Navegação">
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard"))}
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/generate"))}
          >
            <FileText className="mr-2 h-4 w-4" />
            <span>Gerar Peça</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/chat"))}
          >
            <MessageSquare className="mr-2 h-4 w-4" />
            <span>Chat Jurídico</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/search"))}
          >
            <Search className="mr-2 h-4 w-4" />
            <span>Pesquisar Jurisprudência</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/review"))}
          >
            <FileCheck className="mr-2 h-4 w-4" />
            <span>Revisão de Documentos</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/history"))}
          >
            <History className="mr-2 h-4 w-4" />
            <span>Histórico</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Configurações">
          <CommandItem
            onSelect={() => runCommand(() => router.push("/account"))}
          >
            <User className="mr-2 h-4 w-4" />
            <span>Conta</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/tools"))}
          >
            <Wrench className="mr-2 h-4 w-4" />
            <span>Ferramentas</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Ações Rápidas">
          <CommandItem>
            <Scale className="mr-2 h-4 w-4" />
            <span>Ir para Homepage</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

