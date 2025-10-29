import Link from "next/link";
import { Scale } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-muted/50 via-background to-muted/30" />
      
      {/* Left side - Branding (hidden on mobile) */}
      <div className="hidden flex-1 items-center justify-center bg-primary/5 p-12 lg:flex">
        <div className="max-w-md space-y-6">
          <Link href="/" className="flex items-center gap-3">
            <Scale className="h-10 w-10" />
            <span className="text-3xl font-bold">JuizAI</span>
          </Link>
          <h2 className="text-2xl font-bold leading-tight">
            Assistente Jurídico com Inteligência Artificial
          </h2>
          <p className="text-lg text-muted-foreground">
            Simplifique o seu trabalho jurídico com as ferramentas de IA mais avançadas, 
            desenvolvidas especificamente para o ordenamento jurídico português.
          </p>
          <div className="space-y-3 pt-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <span className="text-xs font-bold text-primary">✓</span>
              </div>
              <div>
                <p className="font-medium">Geração Automática de Documentos</p>
                <p className="text-sm text-muted-foreground">
                  Crie petições e documentos em minutos
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <span className="text-xs font-bold text-primary">✓</span>
              </div>
              <div>
                <p className="font-medium">Pesquisa Jurisprudencial</p>
                <p className="text-sm text-muted-foreground">
                  Acesso rápido a casos relevantes
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <span className="text-xs font-bold text-primary">✓</span>
              </div>
              <div>
                <p className="font-medium">Suporte 24/7</p>
                <p className="text-sm text-muted-foreground">
                  Chat jurídico sempre disponível
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex w-full items-center justify-center p-6 lg:w-auto lg:flex-1 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex justify-center lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <Scale className="h-8 w-8" />
              <span className="text-2xl font-bold">JuizAI</span>
            </Link>
          </div>
          
          {children}
          
          {/* Back to home link */}
          <div className="mt-8 text-center">
            <Link 
              href="/" 
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Voltar à página inicial
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


