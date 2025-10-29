"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { 
  FileText, 
  MessageSquare, 
  Clock, 
  TrendingUp, 
  ArrowRight,
  FileCheck,
  Sparkles,
  TrendingDown,
  Activity
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Label, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState, useMemo } from "react";

interface Document {
  id: string;
  titulo: string;
  tipo: string;
  criadoEm: Date;
}

// Mock data for charts
const monthlyDocumentsData = [
  { month: "Jan", documentos: 12, consultas: 45 },
  { month: "Fev", documentos: 15, consultas: 52 },
  { month: "Mar", documentos: 18, consultas: 61 },
  { month: "Abr", documentos: 14, consultas: 48 },
  { month: "Mai", documentos: 20, consultas: 73 },
  { month: "Jun", documentos: 24, consultas: 89 },
];

const documentTypeData = [
  { tipo: "Petição", quantidade: 45 },
  { tipo: "Contrato", quantidade: 32 },
  { tipo: "Parecer", quantidade: 28 },
  { tipo: "Recurso", quantidade: 22 },
  { tipo: "Outros", quantidade: 15 },
];

const documentTypePieData = [
  { tipo: "peticao", quantidade: 45, fill: "#00674F" },
  { tipo: "contrato", quantidade: 32, fill: "#10b981" },
  { tipo: "parecer", quantidade: 28, fill: "#6366f1" },
  { tipo: "recurso", quantidade: 22, fill: "#f59e0b" },
  { tipo: "outros", quantidade: 15, fill: "#8b5cf6" },
];

const weeklyActivityData = [
  { dia: "Seg", atividade: 24 },
  { dia: "Ter", atividade: 32 },
  { dia: "Qua", atividade: 28 },
  { dia: "Qui", atividade: 45 },
  { dia: "Sex", atividade: 38 },
  { dia: "Sáb", atividade: 12 },
  { dia: "Dom", atividade: 8 },
];

const chartConfig = {
  documentos: {
    label: "Documentos",
    color: "#00674F",
  },
  consultas: {
    label: "Consultas",
    color: "#10b981",
  },
  quantidade: {
    label: "Quantidade",
    color: "#6366f1",
  },
  atividade: {
    label: "Atividade",
    color: "#f59e0b",
  },
  peticao: {
    label: "Petição",
    color: "#00674F",
  },
  contrato: {
    label: "Contrato",
    color: "#10b981",
  },
  parecer: {
    label: "Parecer",
    color: "#6366f1",
  },
  recurso: {
    label: "Recurso",
    color: "#f59e0b",
  },
  outros: {
    label: "Outros",
    color: "#8b5cf6",
  },
} satisfies ChartConfig;

export default function DashboardPage() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const totalDocuments = useMemo(() => {
    return documentTypePieData.reduce((acc, curr) => acc + curr.quantidade, 0);
  }, []);

  useEffect(() => {
    // Simulating data fetch
    const fetchData = async () => {
      try {
        // In a real app, replace with actual API call
        // const response = await fetchDocumentos();
        // setDocs(response);
        setDocs([]);
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);
  
  const stats = [
    {
      title: "Documentos Gerados",
      value: "24",
      change: "+12% este mês",
      icon: FileText,
      trend: "up",
      progress: 75,
    },
    {
      title: "Consultas ao Chat",
      value: "156",
      change: "+8% este mês",
      icon: MessageSquare,
      trend: "up",
      progress: 85,
    },
    {
      title: "Horas Poupadas",
      value: "32h",
      change: "Este mês",
      icon: Clock,
      trend: "neutral",
      progress: 60,
    },
    {
      title: "Revisões Feitas",
      value: "18",
      change: "+5% este mês",
      icon: FileCheck,
      trend: "up",
      progress: 45,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bem-vindo de volta</h1>
          <p className="text-muted-foreground">
            Aqui está um resumo da sua atividade e análises
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link href="/generate">
            <Button className="w-full gap-2 sm:w-auto">
              <Sparkles className="h-4 w-4" />
              Gerar Peça
            </Button>
          </Link>
          <Link href="/chat">
            <Button variant="outline" className="w-full gap-2 sm:w-auto">
              <MessageSquare className="h-4 w-4" />
              Fazer Pergunta
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="transition-all hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className="rounded-lg bg-primary/10 p-2.5">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="space-y-2">
                  <Progress value={stat.progress} className="h-2" />
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    {stat.trend === "up" && (
                      <TrendingUp className="h-3 w-3 text-green-500" />
                    )}
                    {stat.trend === "down" && (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    {stat.change}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Documents & Queries Area Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Tendência Mensal</CardTitle>
            <CardDescription>
              Documentos gerados e consultas realizadas nos últimos 6 meses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig}>
              <AreaChart
                accessibilityLayer
                data={monthlyDocumentsData}
                margin={{
                  left: 12,
                  right: 12,
                }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Area
                  dataKey="consultas"
                  type="monotone"
                  fill="var(--color-consultas)"
                  fillOpacity={0.4}
                  stroke="var(--color-consultas)"
                  stackId="a"
                />
                <Area
                  dataKey="documentos"
                  type="monotone"
                  fill="var(--color-documentos)"
                  fillOpacity={0.4}
                  stroke="var(--color-documentos)"
                  stackId="a"
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
          <CardFooter>
            <div className="flex w-full items-start gap-2 text-sm">
              <div className="grid gap-2">
                <div className="flex items-center gap-2 font-medium leading-none">
                  Crescimento de 12% este mês <TrendingUp className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2 leading-none text-muted-foreground">
                  Janeiro - Junho 2024
                </div>
              </div>
            </div>
          </CardFooter>
        </Card>

        {/* Weekly Activity Line Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Atividade Semanal</CardTitle>
            <CardDescription>
              Sua atividade nos últimos 7 dias
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig}>
              <LineChart
                accessibilityLayer
                data={weeklyActivityData}
                margin={{
                  left: 12,
                  right: 12,
                }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="dia"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Line
                  dataKey="atividade"
                  type="monotone"
                  stroke="var(--color-atividade)"
                  strokeWidth={2}
                  dot={{
                    fill: "var(--color-atividade)",
                    r: 4,
                  }}
                  activeDot={{
                    r: 6,
                  }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
          <CardFooter className="flex-col items-start gap-2 text-sm">
            <div className="flex gap-2 font-medium leading-none">
              Pico na Quinta-feira <Activity className="h-4 w-4" />
            </div>
            <div className="leading-none text-muted-foreground">
              45 interações registradas
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Document Types Donut Chart */}
        <Card className="flex flex-col">
          <CardHeader className="items-center pb-0">
            <CardTitle>Tipos de Documentos</CardTitle>
            <CardDescription>
              Distribuição por categoria
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 pb-0">
            <ChartContainer
              config={chartConfig}
              className="mx-auto aspect-square max-h-[250px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={documentTypePieData}
                  dataKey="quantidade"
                  nameKey="tipo"
                  innerRadius={60}
                  strokeWidth={5}
                >
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-foreground text-3xl font-bold"
                            >
                              {totalDocuments}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy || 0) + 24}
                              className="fill-muted-foreground"
                            >
                              Documentos
                            </tspan>
                          </text>
                        );
                      }
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
          <CardFooter className="flex-col gap-2 text-sm">
            <div className="flex gap-2 font-medium leading-none">
              142 documentos no total
            </div>
            <div className="leading-none text-muted-foreground">
              Petições lideram a categoria
            </div>
          </CardFooter>
        </Card>

        {/* Document Types Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Ranking de Tipos</CardTitle>
            <CardDescription>
              Documentos por categoria
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig}>
              <BarChart 
                accessibilityLayer 
                data={documentTypeData}
                layout="vertical"
                margin={{
                  left: 0,
                }}
              >
                <CartesianGrid horizontal={false} />
                <YAxis
                  dataKey="tipo"
                  type="category"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  width={80}
                />
                <XAxis type="number" hide />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar 
                  dataKey="quantidade" 
                  fill="var(--color-quantidade)" 
                  radius={5}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
          <CardFooter className="flex-col items-start gap-2 text-sm">
            <div className="flex gap-2 font-medium leading-none">
              5 categorias ativas
            </div>
            <div className="leading-none text-muted-foreground">
              Última atualização: Hoje
            </div>
          </CardFooter>
        </Card>

        {/* Recent Documents */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Documentos Recentes</CardTitle>
                <CardDescription>
                  Os seus documentos mais recentes
                </CardDescription>
              </div>
              <Link href="/history">
                <Button variant="ghost" size="sm" className="gap-2">
                  Ver todos
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
              ) : docs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold">Nenhum documento ainda</h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Comece a gerar o seu primeiro documento
                  </p>
                  <Link href="/generate">
                    <Button>Criar Documento</Button>
                  </Link>
                </div>
              ) : (
                docs.slice(0, 3).map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent"
                  >
                    <div className="flex items-start gap-4">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <div className="space-y-1">
                        <Link 
                          href={`/history/${doc.id}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {doc.titulo}
                        </Link>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="secondary" className="text-xs">
                            {doc.tipo}
                          </Badge>
                          <span>•</span>
                          <Clock className="h-3 w-3" />
                          <span>{formatDate(doc.criadoEm)}</span>
                        </div>
                      </div>
                    </div>
                    <Link href={`/history/${doc.id}`}>
                      <Button variant="ghost" size="sm">
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Acesse rapidamente as funcionalidades mais usadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/generate" className="group">
              <div className="flex flex-col items-center justify-center rounded-lg border p-6 transition-all hover:border-primary hover:bg-accent">
                <div className="mb-3 rounded-lg bg-primary/10 p-3 transition-colors group-hover:bg-primary/20">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Gerar Peça</h3>
                <p className="text-center text-xs text-muted-foreground">
                  Criar novo documento
                </p>
              </div>
            </Link>
            <Link href="/chat" className="group">
              <div className="flex flex-col items-center justify-center rounded-lg border p-6 transition-all hover:border-primary hover:bg-accent">
                <div className="mb-3 rounded-lg bg-primary/10 p-3 transition-colors group-hover:bg-primary/20">
                  <MessageSquare className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Chat Jurídico</h3>
                <p className="text-center text-xs text-muted-foreground">
                  Fazer perguntas
                </p>
              </div>
            </Link>
            <Link href="/review" className="group">
              <div className="flex flex-col items-center justify-center rounded-lg border p-6 transition-all hover:border-primary hover:bg-accent">
                <div className="mb-3 rounded-lg bg-primary/10 p-3 transition-colors group-hover:bg-primary/20">
                  <FileCheck className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Revisar Docs</h3>
                <p className="text-center text-xs text-muted-foreground">
                  Revisar documentos
                </p>
              </div>
            </Link>
            <Link href="/history" className="group">
              <div className="flex flex-col items-center justify-center rounded-lg border p-6 transition-all hover:border-primary hover:bg-accent">
                <div className="mb-3 rounded-lg bg-primary/10 p-3 transition-colors group-hover:bg-primary/20">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Histórico</h3>
                <p className="text-center text-xs text-muted-foreground">
                  Ver todos os docs
                </p>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
