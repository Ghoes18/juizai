import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Search, 
  MessageSquare, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  Scale,
  Clock,
  Shield
} from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: FileText,
      title: "Geração de Peças",
      description: "Crie petições, contestações e outros documentos jurídicos em minutos",
    },
    {
      icon: Search,
      title: "Pesquisa Jurisprudencial",
      description: "Acesso rápido a jurisprudência portuguesa relevante para o seu caso",
    },
    {
      icon: MessageSquare,
      title: "Chat Jurídico",
      description: "Tire dúvidas sobre legislação e procedimentos em tempo real",
    },
    {
      icon: Sparkles,
      title: "Revisão Inteligente",
      description: "Analise e otimize documentos jurídicos com sugestões automáticas",
    },
  ];

  const benefits = [
    "Economia de tempo na elaboração de documentos",
    "Base de conhecimento atualizada do direito português",
    "Sugestões inteligentes baseadas em precedentes",
    "Interface intuitiva e fácil de usar",
  ];

  return (
    <div className="min-h-dvh w-full">
      {/* Hero Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-6 w-6" />
            <span className="text-lg font-bold">JuizAI</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Entrar
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="gap-2">
                Começar Grátis
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden py-16 sm:py-24 lg:py-32">
          {/* Background gradient */}
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-muted/50 to-background" />
          
          <div className="mx-auto max-w-4xl text-center">
            <Badge variant="secondary" className="mb-6">
              <Sparkles className="mr-1 h-3 w-3" />
              Powered by AI
            </Badge>
            
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Assistente Jurídico com IA
              <span className="block text-primary">para Portugal</span>
            </h1>
            
            <p className="mt-6 text-lg leading-8 text-muted-foreground sm:text-xl">
              Gere peças processuais, pesquise jurisprudência e otimize documentos com 
              inteligência artificial — especializado no ordenamento jurídico português.
            </p>
            
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="w-full gap-2 sm:w-auto">
                  Experimentar Gratuitamente
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Já tenho conta
                </Button>
              </Link>
            </div>

            {/* Social proof */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>Sem cartão de crédito</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span>Configuração em 2 minutos</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>100% seguro</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Tudo o que precisa para trabalhar mais rápido
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Ferramentas poderosas de IA para advogados e profissionais do direito
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="group transition-all hover:shadow-lg">
                  <CardHeader>
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col justify-center">
              <Badge variant="secondary" className="mb-4 w-fit">
                Benefícios
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Potencialize a sua prática jurídica
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                JuizAI foi desenvolvido especificamente para o contexto jurídico português, 
                combinando tecnologia de ponta com profundo conhecimento legal.
              </p>
              <ul className="mt-8 space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link href="/register">
                  <Button size="lg" className="gap-2">
                    Começar Agora
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <Card className="flex items-center justify-center bg-muted/50 p-12">
              <div className="text-center">
                <Scale className="mx-auto h-24 w-24 text-muted-foreground/20" />
                <p className="mt-4 text-sm text-muted-foreground">
                  Interface moderna e intuitiva
                </p>
              </div>
            </Card>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 sm:py-24">
          <Card className="overflow-hidden border-2">
            <CardContent className="p-8 sm:p-12 lg:p-16">
        <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Pronto para começar?
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  Junte-se aos profissionais que já estão a usar IA para trabalhar de forma mais inteligente.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                  <Link href="/register">
                    <Button size="lg" className="w-full gap-2 sm:w-auto">
                      Experimentar Gratuitamente
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      Entrar na conta
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Scale className="h-4 w-4" />
              <span>© {new Date().getFullYear()} JuizAI. Todos os direitos reservados.</span>
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link href="#" className="transition-colors hover:text-foreground">
                Privacidade
              </Link>
              <Link href="#" className="transition-colors hover:text-foreground">
                Termos
              </Link>
              <Link href="#" className="transition-colors hover:text-foreground">
                Contacto
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
