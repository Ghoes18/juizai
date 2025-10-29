import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Mail, Lock, User, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  return (
    <Card className="w-full">
      <CardHeader className="space-y-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-2xl font-bold">Criar conta</CardTitle>
          <Badge variant="secondary" className="text-xs">
            Grátis
          </Badge>
        </div>
        <CardDescription>
          Comece a usar o JuizAI hoje mesmo. Sem necessidade de cartão de crédito.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Benefits */}
        <div className="space-y-2 rounded-lg bg-muted/50 p-4">
          <p className="text-sm font-medium">O que está incluído:</p>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <span>Geração ilimitada de documentos</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <span>Acesso ao chat jurídico com IA</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <span>Pesquisa em jurisprudência portuguesa</span>
            </li>
          </ul>
        </div>

        <form className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome" className="text-sm font-medium">
              Nome completo
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="nome"
                placeholder="João Silva"
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium">
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="o.seu@email.pt"
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium">
              Palavra-passe
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="Mínimo 8 caracteres"
                className="pl-10"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Deve ter pelo menos 8 caracteres
            </p>
          </div>
          <Button type="submit" className="w-full gap-2">
            Criar conta
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="text-xs text-center text-muted-foreground">
          Ao criar uma conta, concorda com os nossos{" "}
          <Link href="#" className="text-primary underline-offset-4 hover:underline">
            Termos de Serviço
          </Link>
          {" "}e{" "}
          <Link href="#" className="text-primary underline-offset-4 hover:underline">
            Política de Privacidade
          </Link>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Já tem conta?
            </span>
          </div>
        </div>

        <div className="text-center">
          <Link href="/login">
            <Button variant="outline" className="w-full">
              Entrar na sua conta
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}


