"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Save,
  Copy,
  Download,
  FileText,
  AlertCircle,
  Loader2,
  Wand2,
  Shield,
  Brain,
  Zap,
  CheckCircle2,
  XCircle,
  Trash2,	
} from "lucide-react";

type FormData = {
  tipo: string;
  area: string;
  tribunal: string;
  partes: string;
  pedido: string;
  factos: string;
  fontes: string;
  contextoAdicional: string;
};

type AgentResult = {
  analysis: string;
  piece: string;
  rawOutput: string;
};

type StreamChunk = {
  type: "piece" | "done" | "error" | "trace";
  content?: string;
  piece?: string;
  rawOutput?: string;
  message?: string;
  traceEvent?: TraceEvent;
};

type TraceEvent = {
  type: 'workflow_start' | 'guardrails_check' | 'guardrails_passed' | 'guardrails_failed' | 
        'agent_thinking' | 'tool_call_start' | 'tool_call_end' | 'generation_start' | 
        'generation_chunk' | 'generation_complete' | 'workflow_complete' | 'error';
  timestamp: string;
  data?: {
    message?: string;
    toolName?: string;
    toolInput?: string;
    toolOutput?: string;
    chunk?: string;
    output?: string;
    error?: string;
    metadata?: Record<string, unknown>;
  };
};

const INITIAL_FORM: FormData = {
  tipo: "",
  area: "",
  tribunal: "",
  partes: "",
  pedido: "",
  factos: "",
  fontes: "",
  contextoAdicional: "",
};

export default function GeneratePage() {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [isGenerating, setIsGenerating] = useState(false);
  const [agentResult, setAgentResult] = useState<AgentResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [streamingContent, setStreamingContent] = useState<string>("");
  const [traceEvents, setTraceEvents] = useState<TraceEvent[]>([]);
  const [currentStatus, setCurrentStatus] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [eventSource, setEventSource] = useState<EventSource | null>(null);
  const [reasoningEffort, setReasoningEffort] = useState<"low" | "medium" | "high">("medium");
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("juizai_reasoning_effort");
      if (stored === "low" || stored === "medium" || stored === "high") {
        setReasoningEffort(stored);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem("juizai_reasoning_effort", reasoningEffort);
    } catch {}
  }, [reasoningEffort]);

  const effortMeta = useMemo(() => {
    // Rough heuristics based on input size; adjust as needed
    const inputLen = (
      formData.tipo +
      formData.area +
      formData.tribunal +
      formData.partes +
      formData.pedido +
      formData.factos +
      formData.fontes +
      formData.contextoAdicional
    ).length;
    const baseMs = Math.min(60000, 8000 + Math.ceil(inputLen / 8));
    const baseCost = Math.max(0.001, Math.ceil(inputLen / 1000) * 0.002);
    const map: Record<typeof reasoningEffort, { label: string; quality: string; latencyMs: number; cost: number }>= {
      low:    { label: "Rápido",    quality: "Bom",       latencyMs: Math.round(baseMs * 0.7), cost: +(baseCost * 0.7).toFixed(3) },
      medium: { label: "Equilíbrio",quality: "Muito bom", latencyMs: Math.round(baseMs * 1.0), cost: +(baseCost * 1.0).toFixed(3) },
      high:   { label: "Profundo",  quality: "Excelente", latencyMs: Math.round(baseMs * 1.6), cost: +(baseCost * 1.6).toFixed(3) },
    };
    return map[reasoningEffort];
  }, [reasoningEffort, formData]);

  const handleFieldChange = (
    field: keyof FormData
  ) =>
  (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const normalizeSources = (input: string) => {
    const entries = input
      .split(/\r?\n|;/)
      .map((value) => value.trim())
      .filter(Boolean);

    return entries.length ? entries : undefined;
  };

  const buildPayload = () => {
    return {
      tipo: formData.tipo.trim(),
      area: formData.area.trim() || undefined,
      tribunal: formData.tribunal.trim() || undefined,
      partes: formData.partes.trim() || undefined,
      pedido: formData.pedido.trim() || undefined,
      factos: formData.factos.trim(),
      contextoAdicional: formData.contextoAdicional.trim() || undefined,
      fontes: normalizeSources(formData.fontes),
      reasoningEffort,
    };
  };

  const handleTraceEvent = (event: TraceEvent) => {
    setTraceEvents(prev => [...prev, event]);

    // Update status and progress based on event type
    const statusMap: Record<TraceEvent['type'], { message: string; progress: number }> = {
      'workflow_start': { message: '🚀 Iniciando fluxo de trabalho...', progress: 10 },
      'guardrails_check': { message: '🛡️ Verificando segurança da entrada...', progress: 20 },
      'guardrails_passed': { message: '✅ Verificações de segurança aprovadas', progress: 30 },
      'guardrails_failed': { message: '⛔ Entrada bloqueada por medidas de segurança', progress: 0 },
      'agent_thinking': { message: '🤔 Analisando seu pedido...', progress: 40 },
      'tool_call_start': { message: `🔧 Consultando: ${event.data?.toolName || 'ferramenta'}`, progress: 50 },
      'tool_call_end': { message: '✅ Consulta concluída', progress: 60 },
      'generation_start': { message: '✍️ Gerando documento...', progress: 70 },
      'generation_chunk': { message: '✍️ Escrevendo...', progress: 80 },
      'generation_complete': { message: '✅ Documento gerado', progress: 90 },
      'workflow_complete': { message: '🎉 Processo concluído!', progress: 100 },
      'error': { message: `❌ Erro: ${event.data?.error || 'desconhecido'}`, progress: 0 }
    };

    const status = statusMap[event.type];
    if (status) {
      setCurrentStatus(status.message);
      setProgress(status.progress);
    }
  };

  // Connect to background stream for a given job
  const connectToStream = (jobId: string) => {
    if (eventSource) {
      try { eventSource.close(); } catch {}
    }
    const es = new EventSource(`/api/agents/legal/stream?id=${encodeURIComponent(jobId)}`);
    setEventSource(es);

    let accumulatedContent = "";

    es.addEventListener("piece", (e) => {
      try {
        const data = JSON.parse((e as MessageEvent).data) as { content?: string };
        if (data.content) {
          accumulatedContent += data.content;
          setStreamingContent(accumulatedContent);
        }
      } catch {}
    });

    es.addEventListener("trace", (e) => {
      try {
        const data = JSON.parse((e as MessageEvent).data) as { payload?: TraceEvent };
        if (data.payload) {
          handleTraceEvent(data.payload);
        }
      } catch {}
    });

    es.addEventListener("done", (e) => {
      try {
        const data = JSON.parse((e as MessageEvent).data) as { output?: string };
        const finalText = data.output || accumulatedContent;
        setAgentResult({ analysis: "", piece: finalText || "", rawOutput: finalText || "" });
      } catch {}
      setIsGenerating(false);
      setCurrentJobId(null);
      try { localStorage.removeItem("juizai_current_job"); } catch {}
      es.close();
      setEventSource(null);
    });

    es.addEventListener("error", (e) => {
      try {
        const data = JSON.parse((e as MessageEvent).data) as { message?: string };
        setErrorMessage(data.message || "Erro durante o streaming");
      } catch {}
      setIsGenerating(false);
    });
  };

  // Reconnect on mount if a job is running
  useEffect(() => {
    try {
      const saved = localStorage.getItem("juizai_current_job");
      if (saved) {
        setIsGenerating(true);
        setCurrentJobId(saved);
        fetch(`/api/agents/legal/status?id=${encodeURIComponent(saved)}`)
          .then(r => r.json())
          .then((s) => {
            if (s?.output) setStreamingContent(s.output as string);
          })
          .catch(() => {});
        connectToStream(saved);
      }
    } catch {}
  }, []);

  const handleGenerate = async () => {
    if (!formData.tipo.trim()) {
      setErrorMessage("Indique o tipo de peça processual.");
      return;
    }

    if (!formData.factos.trim()) {
      setErrorMessage("Descreva os factos e fundamentos do caso.");
      return;
    }

    try {
      setIsGenerating(true);
      setErrorMessage(null);
      setAgentResult(null);
      setStreamingContent("");
      setTraceEvents([]);
      setCurrentStatus("Iniciando...");
      setProgress(0);
      const payload = { ...buildPayload() };
      console.log("🚀 Iniciando job em background...", payload);

      const response = await fetch("/api/agents/legal/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Falha ao iniciar job");
      const jobId = data.jobId as string;
      setCurrentJobId(jobId);
      try { localStorage.setItem("juizai_current_job", jobId); } catch {}
      connectToStream(jobId);
    } catch (error) {
      console.error("❌ Erro na geração:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Ocorreu um erro inesperado"
      );
    } finally {
      // keep generating flag true until done/error
    }
  };

  const handleCopy = async () => {
    if (!agentResult?.rawOutput) return;
    try {
      await navigator.clipboard.writeText(agentResult.rawOutput);
    } catch (error) {
      console.error("Copy to clipboard failed", error);
    }
  };

  const handleDownload = (extension: "txt" | "docx") => {
    if (!agentResult?.rawOutput) return;
    const blob = new Blob([agentResult.rawOutput], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `peca-processual.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setAgentResult(null);
    setErrorMessage(null);
  };

  const handleTestGenerate = () => {
    const testData: FormData = {
      tipo: "Petição Inicial",
      area: "Direito Civil",
      tribunal: "Tribunal Judicial da Comarca de Lisboa",
      partes: "Autor: João Manuel Santos Silva | Réu: Empresa ABC, Lda.",
      pedido: "Condenação do réu ao pagamento de quantia de €5.000,00, mais juros de mora calculados à taxa legal e respetivos encargos processuais",
      factos: "Em 15 de março de 2023, o autor adquiriu ao réu um veículo automóvel pelo valor de €15.000,00, mediante contrato de compra e venda. O veículo apresentava defeitos ocultos que foram descobertos após a compra. O autor comunicou os defeitos ao vendedor, mas o réu recusou-se a cumprir as obrigações decorrentes de vício oculto, conforme previsto no Código Civil português. Foi realizada vistoria pericial comprovando os referidos defeitos.",
      fontes: "Código Civil (artigos 913.º a 917.º)\nJurisprudência do Supremo Tribunal de Justiça\nCódigo de Processo Civil",
      contextoAdicional: "Deve ser dada especial atenção aos prazos de denúncia e às formalidades previstas para o exercício da ação de vícios ocultos.",
    };
    setFormData(testData);
    setAgentResult(null);
    setErrorMessage(null);
  };

  const hasResult = Boolean(agentResult);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Gerar Peça Processual</h1>
        <p className="text-muted-foreground">
          Crie documentos jurídicos profissionais com ajuda da IA
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Informações do Documento
            </CardTitle>
            <CardDescription>
              Preencha os campos abaixo para gerar o seu documento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="basic">Informação Básica</TabsTrigger>
                <TabsTrigger value="details">Detalhes e Fontes</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="tipo">Tipo de documento</Label>
                  <Input
                    id="tipo"
                    placeholder="Ex: Petição Inicial, Contestação, Recurso..."
                    value={formData.tipo}
                    onChange={handleFieldChange("tipo")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="area">Área do Direito</Label>
                  <Input
                    id="area"
                    placeholder="Ex: Civil, Penal, Administrativo..."
                    value={formData.area}
                    onChange={handleFieldChange("area")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tribunal">Tribunal</Label>
                  <Input
                    id="tribunal"
                    placeholder="Ex: Tribunal Judicial da Comarca de Lisboa"
                    value={formData.tribunal}
                    onChange={handleFieldChange("tribunal")}
                  />
                </div>
              </TabsContent>

              <TabsContent value="details" className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="partes">Partes Envolvidas</Label>
                  <Input
                    id="partes"
                    placeholder="Ex: Autor: João Silva, Réu: Maria Santos"
                    value={formData.partes}
                    onChange={handleFieldChange("partes")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pedido">Pedido</Label>
                  <Input
                    id="pedido"
                    placeholder="O que pretende solicitar"
                    value={formData.pedido}
                    onChange={handleFieldChange("pedido")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="factos">Factos e Fundamentos</Label>
                  <Textarea
                    id="factos"
                    rows={8}
                    placeholder="Descreva os factos relevantes do caso e os fundamentos jurídicos..."
                    className="resize-none"
                    value={formData.factos}
                    onChange={handleFieldChange("factos")}
                  />
                  <p className="text-xs text-muted-foreground">
                    Seja o mais detalhado possível para melhores resultados
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fontes">Fontes ou Referências Relevantes</Label>
                  <Textarea
                    id="fontes"
                    rows={4}
                    placeholder="Liste diplomas legais, jurisprudência ou outra bibliografia relevante (uma por linha)"
                    className="resize-none"
                    value={formData.fontes}
                    onChange={handleFieldChange("fontes")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contextoAdicional">Instruções Adicionais</Label>
                  <Textarea
                    id="contextoAdicional"
                    rows={3}
                    placeholder="Indique requisitos formais específicos, preferências ou contexto adicional a considerar"
                    className="resize-none"
                    value={formData.contextoAdicional}
                    onChange={handleFieldChange("contextoAdicional")}
                  />
                </div>
              </TabsContent>
            </Tabs>

            {/* Reasoning effort selector and impact */}
            <div className="mt-2 rounded-lg border p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  <span className="text-sm font-medium">Nível de raciocínio</span>
                </div>
                <div className="flex gap-1">
                  {(["low","medium","high"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setReasoningEffort(opt)}
                      className={
                        "px-2 py-1 text-xs rounded-md border transition " +
                        (reasoningEffort === opt
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background hover:bg-muted border-muted")
                      }
                    >
                      {opt === "low" ? "Rápido" : opt === "medium" ? "Equilíbrio" : "Profundo"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-md bg-muted/40 p-2">
                  <div className="text-muted-foreground">Qualidade</div>
                  <div className="font-medium">{effortMeta.quality}</div>
                </div>
                <div className="rounded-md bg-muted/40 p-2">
                  <div className="text-muted-foreground">Tempo</div>
                  <div className="font-medium">~{Math.round(effortMeta.latencyMs/1000)}s</div>
                </div>
                <div className="rounded-md bg-muted/40 p-2">
                  <div className="text-muted-foreground">Custo estimado</div>
                  <div className="font-medium">€{effortMeta.cost.toFixed(3)}</div>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Benefício: maior {reasoningEffort === "high" ? "profundidade e consistência" : reasoningEffort === "medium" ? "equilíbrio qualidade/tempo" : "velocidade"}. Pior caso: pode {reasoningEffort === "high" ? "demorar mais" : reasoningEffort === "medium" ? "ser moderado" : "perder nuances"}.
              </p>
            </div>

            {errorMessage && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {errorMessage}
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button
                className="flex-1 gap-2"
                disabled={isGenerating}
                onClick={handleGenerate}
                type="button"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    A gerar...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Gerar Documento
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                disabled={isGenerating && !hasResult}
                type="button"
                onClick={handleReset}
              >
                <Trash2 className="h-4 w-4" />
                Limpar
              </Button>
              <Button
                variant="secondary"
                className="gap-2"
                disabled={isGenerating}
                type="button"
                onClick={handleTestGenerate}
              >
                <Wand2 className="h-4 w-4" />
                Preencher Teste
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Pré-visualização
                  <Badge variant="secondary" className="text-xs">
                    Estrutura em duas etapas
                  </Badge>
                </CardTitle>
                <CardDescription>
                  O documento gerado será apresentado com análise e peça completa
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            <div className="flex min-h-[400px] rounded-lg border bg-muted/50 p-6">
              {isGenerating ? (
                <div className="flex flex-1 flex-col gap-4">
                  {/* Progress Bar and Status */}
                  <div className="space-y-3 pb-4 border-b">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{currentStatus}</p>
                      <span className="text-xs text-muted-foreground">{progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-secondary relative">
                      <div 
                        className="absolute inset-y-0 left-0 bg-primary transition-all duration-500 ease-out"
                        style={{width: `${progress}%`}}
                      />
                    </div>
                  </div>

                  {/* Trace Events Timeline */}
                  {traceEvents.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {traceEvents.slice(-5).map((event, idx) => (
                        <div 
                          key={idx} 
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          {event.type === 'workflow_start' && <Sparkles className="h-3 w-3 mt-0.5 shrink-0" />}
                          {event.type === 'guardrails_check' && <Shield className="h-3 w-3 mt-0.5 shrink-0" />}
                          {event.type === 'guardrails_passed' && <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0 text-green-500" />}
                          {event.type === 'guardrails_failed' && <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-red-500" />}
                          {event.type === 'agent_thinking' && <Brain className="h-3 w-3 mt-0.5 shrink-0" />}
                          {event.type === 'tool_call_start' && <Zap className="h-3 w-3 mt-0.5 shrink-0 text-blue-500" />}
                          {event.type === 'tool_call_end' && <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" />}
                          {event.type === 'generation_start' && <FileText className="h-3 w-3 mt-0.5 shrink-0" />}
                          {(event.type === 'generation_chunk' || event.type === 'generation_complete') && <FileText className="h-3 w-3 mt-0.5 shrink-0" />}
                          {event.type === 'workflow_complete' && <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0 text-green-500" />}
                          {event.type === 'error' && <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-red-500" />}
                          <span>{event.data?.message || event.type}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Streaming Content */}
                  {streamingContent && (
                    <div className="flex-1 overflow-auto space-y-4 text-sm leading-relaxed border-t pt-4">
                      <h3 className="text-base font-semibold uppercase tracking-wide text-primary">
                        A gerar...
                      </h3>
                      <div className="mt-2 whitespace-pre-wrap text-foreground">
                        {streamingContent}
                        <span className="animate-pulse">▊</span>
                      </div>
                    </div>
                  )}
                  
                  {!streamingContent && (
                    <div className="flex flex-col items-center justify-center flex-1">
                      <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">
                        A IA está a processar o seu pedido...
                      </p>
                    </div>
                  )}
                </div>
              ) : hasResult ? (
                <div className="flex-1 overflow-auto space-y-6 text-sm leading-relaxed">
                  {agentResult?.analysis && (
                    <section>
                      <h3 className="text-base font-semibold uppercase tracking-wide text-primary">
                        Análise Jurídica
                      </h3>
                      <div className="mt-2 whitespace-pre-wrap text-muted-foreground">
                        {agentResult.analysis}
                      </div>
                    </section>
                  )}
                  <section>
                    <h3 className="text-base font-semibold uppercase tracking-wide text-primary">
                      Peça Processual Completa
                    </h3>
                    <div className="mt-2 whitespace-pre-wrap text-foreground">
                      {agentResult?.piece || agentResult?.rawOutput}
                    </div>
                  </section>
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <FileText className="mb-4 h-16 w-16 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold">Aguardando geração</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Preencha o formulário e clique em &quot;Gerar Documento&quot;
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="gap-2"
                disabled={!hasResult || isGenerating}
                onClick={handleCopy}
                type="button"
              >
                <Copy className="h-4 w-4" />
                Copiar Tudo
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                disabled={!hasResult || isGenerating}
                onClick={() => handleDownload("txt")}
                type="button"
              >
                <Download className="h-4 w-4" />
                Exportar TXT
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                disabled={!hasResult || isGenerating}
                onClick={() => handleDownload("docx")}
                type="button"
              >
                <Download className="h-4 w-4" />
                Exportar DOCX
              </Button>
            </div>

            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="flex gap-3 p-4">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div className="space-y-1 text-sm">
                  <p className="font-medium">Dica</p>
                  <p className="text-muted-foreground">
                    Indique artigos de lei, jurisprudência ou requisitos formais específicos
                    para que a IA os utilize diretamente na análise e na peça gerada.
                  </p>
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


