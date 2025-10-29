"use client";

import { useState, type ChangeEvent } from "react";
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
  type: "piece" | "done" | "error";
  content?: string;
  piece?: string;
  rawOutput?: string;
  message?: string;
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
    };
  };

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

      const payload = { ...buildPayload(), stream: true };
      console.log("🚀 Iniciando geração com streaming...", payload);

      const response = await fetch("/api/agents/legal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("📡 Resposta recebida:", response.status, response.headers.get("content-type"));

      const contentType = response.headers.get("content-type");
      
      if (contentType?.includes("text/event-stream")) {
        console.log("📺 Stream detectado, processando SSE...");
        
        let accumulatedContent = "";
        let buffer = "";
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error("Não foi possível obter o reader do stream");
        }

        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            console.log("✅ Stream concluído");
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          console.log("📦 Buffer acumulado:", buffer.length, "bytes");
          
          // Process complete SSE messages (separated by \n\n)
          const messages = buffer.split("\n\n");
          // Keep incomplete message in buffer
          buffer = messages.pop() || "";
          
          for (const message of messages) {
            console.log("📨 Mensagem completa:", message.substring(0, 100));
            
            let currentEvent = "";
            let currentData = "";
            
            for (const line of message.split("\n")) {
              if (line.startsWith("event: ")) {
                currentEvent = line.replace("event: ", "").trim();
                console.log("🎯 Evento:", currentEvent);
              } else if (line.startsWith("data: ")) {
                currentData = line.replace("data: ", "").trim();
              }
            }
            
            if (currentData) {
              try {
                const data: StreamChunk = JSON.parse(currentData);
                console.log("💾 Dados:", data.type, data.content?.substring(0, 50) || "");
                
                if (data.type === "piece" && data.content) {
                  accumulatedContent += data.content;
                  console.log("➕ Acumulado:", accumulatedContent.length, "chars");
                  setStreamingContent(accumulatedContent);
                } else if (data.type === "done") {
                  console.log("🏁 Finalização recebida");
                  setAgentResult({
                    analysis: "",
                    piece: data.piece || accumulatedContent,
                    rawOutput: data.rawOutput || "",
                  });
                } else if (data.type === "error") {
                  console.error("❌ Erro no stream:", data.message);
                  setErrorMessage(data.message || "Erro durante o streaming");
                }
              } catch (e) {
                console.error("❌ Erro ao parsear JSON:", e, "Data:", currentData.substring(0, 100));
              }
            }
          }
        }
      } else {
        console.log("📄 Resposta JSON normal");
        const data = await response.json();
        const output = data?.result;

        if (!output) {
          throw new Error("Resposta do agente vazia");
        }

        setAgentResult(output as AgentResult);
      }
    } catch (error) {
      console.error("❌ Erro na geração:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Ocorreu um erro inesperado"
      );
    } finally {
      setIsGenerating(false);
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
                <Save className="h-4 w-4" />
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
                <div className="flex flex-1 flex-col">
                  <div className="flex flex-col items-center justify-center flex-1">
                    <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                      A IA está a gerar o seu documento...
                    </p>
                  </div>
                  {streamingContent && (
                    <div className="flex-1 overflow-auto space-y-6 text-sm leading-relaxed border-t pt-4 mt-4">
                      <h3 className="text-base font-semibold uppercase tracking-wide text-primary">
                        A gerar...
                      </h3>
                      <div className="mt-2 whitespace-pre-wrap text-foreground">
                        {streamingContent}
                        <span className="animate-pulse">▊</span>
                      </div>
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


