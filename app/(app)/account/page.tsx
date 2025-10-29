import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Mail, 
  Lock, 
  Bell, 
  CreditCard, 
  Shield,
  Save,
  Trash2
} from "lucide-react";

export default function AccountPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Definições da Conta</h1>
        <p className="text-muted-foreground">
          Gerencie as suas informações pessoais e preferências
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="flex flex-col items-center gap-4 pt-6">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="bg-primary/10 text-2xl text-primary">
                  <User className="h-12 w-12" />
                </AvatarFallback>
              </Avatar>
              <div className="text-center">
                <h3 className="font-semibold">João Silva</h3>
                <p className="text-sm text-muted-foreground">joao.silva@email.pt</p>
              </div>
              <Badge variant="secondary">Plano Gratuito</Badge>
              <Button variant="outline" size="sm" className="w-full">
                Alterar Fotografia
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Utilização</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Documentos</span>
                  <span className="font-medium">24 / ∞</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[24%] bg-primary"></div>
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Pesquisas</span>
                  <span className="font-medium">156 / ∞</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[40%] bg-primary"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Profile Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informações Pessoais
              </CardTitle>
              <CardDescription>
                Atualize as suas informações de perfil
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Primeiro Nome</Label>
                    <Input id="firstName" placeholder="João" defaultValue="João" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Último Nome</Label>
                    <Input id="lastName" placeholder="Silva" defaultValue="Silva" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="joao.silva@email.pt" 
                    defaultValue="joao.silva@email.pt"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input id="phone" type="tel" placeholder="+351 912 345 678" />
                </div>
                <Button className="gap-2">
                  <Save className="h-4 w-4" />
                  Guardar Alterações
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Segurança
              </CardTitle>
              <CardDescription>
                Gerencie a segurança da sua conta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Palavra-passe Atual
                  </Label>
                  <Input id="currentPassword" type="password" placeholder="••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nova Palavra-passe</Label>
                  <Input id="newPassword" type="password" placeholder="••••••••" />
                  <p className="text-xs text-muted-foreground">
                    Mínimo de 8 caracteres com letras e números
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Nova Palavra-passe</Label>
                  <Input id="confirmPassword" type="password" placeholder="••••••••" />
                </div>
                <Button className="gap-2">
                  <Save className="h-4 w-4" />
                  Atualizar Palavra-passe
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notificações
              </CardTitle>
              <CardDescription>
                Configure as suas preferências de notificação
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketingEmail">Email de Marketing</Label>
                  <p className="text-sm text-muted-foreground">
                    Receba novidades e atualizações
                  </p>
                </div>
                <input type="checkbox" id="marketingEmail" aria-label="Email de Marketing" className="h-4 w-4" />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="systemNotifications">Notificações de Sistema</Label>
                  <p className="text-sm text-muted-foreground">
                    Alertas importantes sobre a sua conta
                  </p>
                </div>
                <input type="checkbox" id="systemNotifications" aria-label="Notificações de Sistema" defaultChecked className="h-4 w-4" />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="weeklySummary">Resumo Semanal</Label>
                  <p className="text-sm text-muted-foreground">
                    Receba um resumo semanal da sua atividade
                  </p>
                </div>
                <input type="checkbox" id="weeklySummary" aria-label="Resumo Semanal" defaultChecked className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          {/* Billing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Plano e Faturação
              </CardTitle>
              <CardDescription>
                Gerencie o seu plano de subscrição
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">Plano Gratuito</p>
                    <p className="text-sm text-muted-foreground">
                      Acesso a todas as funcionalidades básicas
                    </p>
                  </div>
                  <Badge>Ativo</Badge>
                </div>
              </div>
              <Button variant="outline" className="w-full">
                Atualizar para Premium
              </Button>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <Trash2 className="h-5 w-5" />
                Zona de Perigo
              </CardTitle>
              <CardDescription>
                Ações irreversíveis na sua conta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
                <h4 className="mb-2 font-semibold">Eliminar Conta</h4>
                <p className="mb-4 text-sm text-muted-foreground">
                  Esta ação é permanente e não pode ser desfeita. Todos os seus dados serão eliminados.
                </p>
                <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground">
                  Eliminar Conta
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


