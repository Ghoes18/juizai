"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  MessageSquare,
  Send,
  User,
  Bot,
  Info,
  Sparkles,
  Loader2,
  CheckCheck,
  Lightbulb,
  ShieldCheck,
  Scale,
  FileText,
  BookOpen,
  ListChecks,
  ArrowUpRight,
  Copy,
  Check,
  HelpCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { MensagemChat } from "@/lib/types";

type QuickPrompt = {
  label: string;
  description: string;
  value: string;
};

type InsightCard = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const quickPrompts: QuickPrompt[] = [
  {
    label: "Prazo de recurso",
    description: "Calcule rapidamente prazos processuais críticos",
    value: "Quais são os prazos para interpor recurso de apelação no processo civil português?",
  },
  {
    label: "Modelo de petição",
    description: "Estrutura base para petições iniciais",
    value: "Preciso de um modelo de petição inicial para uma ação declarativa comum relacionada com incumprimento contratual.",
  },
  {
    label: "Jurisprudência recente",
    description: "Resumos de decisões relevantes",
    value: "Indique jurisprudência recente sobre despedimento ilícito em tribunais do trabalho portugueses.",
  },
  {
    label: "Custas e taxas",
    description: "Cálculo de custos processuais",
    value: "Explique como calcular as custas processuais numa ação de valor 25.000€ no Tribunal Judicial.",
  },
];

const insightCards: InsightCard[] = [
  {
    title: "Rigor Jurídico",
    description: "Análises baseadas em legislação, jurisprudência e prática portuguesa atualizada.",
    icon: Scale,
  },
  {
    title: "Fontes Citadas",
    description: "Possibilidade de anexar artigos, acórdãos e doutrina relevante nas respostas da IA.",
    icon: BookOpen,
  },
  {
    title: "Confidencialidade",
    description: "Dados isolados por conta, cumprindo as normas deontológicas e o RGPD.",
    icon: ShieldCheck,
  },
];

const goodPractices = [
  "Inclua factos relevantes, datas e pedidos para respostas mais precisas.",
  "Confirme sempre as referências sugeridas antes de submeter em tribunal.",
  "Utilize a IA para brainstorming inicial e refine com a sua experiência.",
  "Peça contrapontos ou riscos processuais para identificar fragilidades.",
];

interface ChatInterfaceProps {
  initialMessages: MensagemChat[];
}

export function ChatInterface({ initialMessages }: ChatInterfaceProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [enhancingPrompt, setEnhancingPrompt] = useState(false);
  const [includeSources, setIncludeSources] = useState(true);
  const [conciseMode, setConciseMode] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const assistantMessages = useMemo(
    () => messages.filter((message) => message.autor === "assistente"),
    [messages],
  );

  const assistantResponsesCount = assistantMessages.length;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  // Auto-resize textarea based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 120; // max height in pixels (about 4-5 lines)
      textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [inputValue]);

  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (minutes < 1) return "agora";
    if (minutes < 60) return `${minutes} min atrás`;
    if (hours < 24) return `${hours}h atrás`;

    return date.toLocaleDateString("pt-PT", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatMessageText = (text: string): React.ReactNode[] => {
    // Parse markdown bold (**text**) and convert to JSX
    const parts: React.ReactNode[] = [];
    const regex = /\*\*(.+?)\*\*/g;
    let lastIndex = 0;
    let match;
    let keyCounter = 0;

    while ((match = regex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      // Add bold text
      parts.push(<strong key={`bold-${keyCounter++}`}>{match[1]}</strong>);
      lastIndex = regex.lastIndex;
    }
    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : [text];
  };

  const handleCopy = async (text: string, messageId: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(messageId);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => setCopiedMessageId(null), 1500);
    } catch (error) {
      console.error("Erro ao copiar mensagem", error);
    }
  };

  const streamAssistant = async (history: MensagemChat[]) => {
    // Generate ID before any async operations to avoid race conditions
    const assistantId = `ai-${Date.now()}`;

    try {
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({ autor: m.autor, texto: m.texto })),
          websearch: includeSources,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Stream API error:", response.status, errorText);
        throw new Error(`Falha ao iniciar streaming: ${response.status}`);
      }
      
      if (!response.body) {
        throw new Error("Falha ao iniciar streaming: sem body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      // Append an assistant placeholder message (no need for separate typing indicator)
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          autor: "assistente",
          texto: "",
          criadoEm: new Date().toISOString(),
          tipo: includeSources ? "websearch" : "analysis",
          metadata: includeSources ? { sources: [] } : undefined,
        },
      ]);

      let buffer = "";
      let streamEnded = false;
      const applyDelta = (delta: string) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, texto: (m.texto || "") + delta } : m
          )
        );
      };

      while (!streamEnded) {
        const { value, done } = await reader.read();
        if (done) {
          streamEnded = true;
          break;
        }
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() || "";
        for (const chunk of chunks) {
          const lines = chunk.split("\n");
          let event: string | null = null;
          let data: string | null = null;
          for (const line of lines) {
            if (line.startsWith("event:")) event = line.slice(6).trim();
            if (line.startsWith("data:")) data = line.slice(5).trim();
          }
          if (event === "delta" && data) {
            try {
              const payload = JSON.parse(data) as { content?: string };
              console.debug("[Frontend] Delta received:", payload.content?.substring(0, 50));
              if (payload.content) applyDelta(payload.content);
            } catch (e) {
              console.error("Failed to parse delta:", e, data);
            }
          }
          if (event === "done") {
            streamEnded = true;
            setSendingMessage(false);
            break;
          }
          if (event === "error" && data) {
            try {
              const payload = JSON.parse(data) as { message?: string };
              const errorMsg = payload.message || "Erro no servidor";
              console.error("Server error event:", errorMsg);
              streamEnded = true;
              throw new Error(errorMsg);
            } catch (e) {
              if (e instanceof Error) {
                streamEnded = true;
                throw e;
              }
            }
          }
        }
      }

      setSendingMessage(false);
    } catch (error) {
      console.error("Stream error:", error);
      setSendingMessage(false);
      
      // Update the assistant message with error
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId && !m.texto
            ? {
                ...m,
                texto: error instanceof Error 
                  ? `Erro: ${error.message}` 
                  : "Não foi possível obter resposta no momento. Por favor, tente novamente.",
                tipo: "info",
              }
            : m
        )
      );
    }
  };

  const sendMessage = () => {
    if (!inputValue.trim() || sendingMessage) return;

    setSendingMessage(true);

    const userMessage: MensagemChat = {
      id: `user-${Date.now()}`,
      autor: "utilizador",
      texto: inputValue,
      criadoEm: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue("");

    // Reset textarea height after sending
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    // Stream assistant response from server
    streamAssistant(newMessages);
  };

  const handleSelectPrompt = (value: string) => {
    setInputValue(value);
    textareaRef.current?.focus();
  };

  const enhancePrompt = async () => {
    const currentPrompt = inputValue.trim();
    
    if (!currentPrompt) {
      // If empty, use a default prompt
      handleSelectPrompt("Peço sugestões de argumentos e provas a incluir nesta peça processual.");
      return;
    }

    setEnhancingPrompt(true);
    
    try {
      const response = await fetch("/api/chat/enhance-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: currentPrompt }),
      });

      if (!response.ok) {
        throw new Error("Failed to enhance prompt");
      }

      const data = (await response.json()) as { enhancedPrompt?: string };
      if (data.enhancedPrompt && typeof data.enhancedPrompt === 'string') {
        setInputValue(data.enhancedPrompt);
        textareaRef.current?.focus();
        // Scroll to end of textarea
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
          }
        }, 0);
      }
    } catch (error) {
      console.error("Error enhancing prompt:", error);
      // On error, keep the original prompt
    } finally {
      setEnhancingPrompt(false);
    }
  };

  return (
    <TooltipProvider>
      <Card className="flex h-[calc(100vh-10rem)] min-h-[600px] flex-col overflow-hidden">
        <CardHeader className="shrink-0 space-y-3 border-b bg-muted/30 pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquare className="h-5 w-5" />
                Assistente Jurídico Inteligente
              </CardTitle>
              <CardDescription className="text-xs">
                Tire dúvidas sobre legislação, jurisprudência e prática processual portuguesa
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <HelpCircle className="h-4 w-4" />
                    Guia de uso
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                      <Lightbulb className="h-5 w-5 text-primary" />
                      Guia do Assistente Jurídico
                    </DialogTitle>
                    <DialogDescription>
                      Aprenda a tirar o máximo partido do assistente IA e melhores práticas de uso.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-6 py-4">
                    {/* Context and Guarantees */}
                    <div className="space-y-3">
                      <h3 className="flex items-center gap-2 text-base font-semibold">
                        <Info className="h-4 w-4 text-primary" />
                        Porque confiar nas respostas
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        O assistente é afinado para o ordenamento jurídico português e melhora continuamente com validações humanas.
                      </p>
                      <div className="grid gap-3">
                        {insightCards.map((insight) => {
                          const Icon = insight.icon;
                          return (
                            <div key={insight.title} className="flex gap-3 rounded-lg border border-dashed bg-card p-3">
                              <div className="mt-1">
                                <Icon className="h-5 w-5 text-primary" />
                              </div>
                              <div className="space-y-1 text-sm">
                                <p className="font-medium text-card-foreground">{insight.title}</p>
                                <p className="text-muted-foreground">{insight.description}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Prompts */}
                    <div className="space-y-3">
                      <h3 className="flex items-center gap-2 text-base font-semibold">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Sugestões rápidas
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Toque para preencher automaticamente o campo de mensagem com estes exemplos.
                      </p>
                      <div className="space-y-3">
                        {quickPrompts.map((prompt) => (
                          <Button
                            key={prompt.label}
                            type="button"
                            variant="secondary"
                            className="flex h-auto w-full items-start justify-between gap-3 py-3 text-left"
                            onClick={() => handleSelectPrompt(prompt.value)}
                            disabled={sendingMessage}
                          >
                            <div className="flex-1">
                              <p className="font-medium">{prompt.label}</p>
                              <p className="text-xs text-muted-foreground">{prompt.description}</p>
                            </div>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Best Practices */}
                    <div className="space-y-3">
                      <h3 className="flex items-center gap-2 text-base font-semibold">
                        <Lightbulb className="h-4 w-4 text-primary" />
                        Melhores práticas
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Diretrizes para obter respostas alinhadas com a prática forense.
                      </p>
                      <div className="space-y-3">
                        {goodPractices.map((tip) => (
                          <div key={tip} className="flex gap-3 rounded-lg border border-dashed bg-muted/40 p-3">
                            <div className="mt-1">
                              <Check className="h-4 w-4 text-primary" />
                            </div>
                            <p className="text-sm text-muted-foreground">{tip}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Badge variant="secondary" className="gap-1.5 text-xs">
                <Sparkles className="h-3 w-3" />
                IA
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="shrink-0 border-b bg-muted/20 px-4 py-2">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Switch
                id="toggle-sources"
                checked={includeSources}
                onCheckedChange={setIncludeSources}
              />
              <Label htmlFor="toggle-sources" className="cursor-pointer text-xs font-medium">
                Referências
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="toggle-concise"
                checked={conciseMode}
                onCheckedChange={setConciseMode}
              />
              <Label htmlFor="toggle-concise" className="cursor-pointer text-xs font-medium">
                Conciso
              </Label>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Scale className="h-3 w-3 text-primary" />
              {messages.length > 0 ? "Sessão ativa" : "Nova conversa"}
            </div>
            {assistantResponsesCount > 0 && (
              <Badge variant="outline" className="gap-1 text-[10px]">
                <FileText className="h-2.5 w-2.5" />
                {assistantResponsesCount}
              </Badge>
            )}
          </div>
        </CardContent>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="space-y-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <div className="relative">
                    <Bot className="h-16 w-16 text-muted-foreground/50" />
                    <Sparkles className="absolute -bottom-2 -right-2 h-5 w-5 text-primary animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">Prepare o contexto do seu caso</h3>
                    <p className="max-w-md text-sm text-muted-foreground">
                      Descreva a situação, as partes, os prazos relevantes e o objetivo pretendido. Quanto mais detalhe, mais precisa será a resposta.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {quickPrompts.slice(0, 3).map((prompt) => (
                      <Badge
                        key={prompt.label}
                        variant="outline"
                        className="cursor-pointer border-dashed px-3 py-1 text-sm transition-all hover:border-primary hover:bg-primary/10"
                        onClick={() => handleSelectPrompt(prompt.value)}
                      >
                        {prompt.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => {
                  const isAssistant = message.autor === "assistente";

                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isAssistant ? "" : "flex-row-reverse"}`}
                    >
                      <Avatar
                        className={`h-9 w-9 shrink-0 ring-2 ring-background ${
                          isAssistant ? "bg-primary/10" : "bg-muted"
                        }`}
                      >
                        <AvatarFallback>
                          {isAssistant ? (
                            <Bot className="h-4 w-4 text-primary" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </AvatarFallback>
                      </Avatar>

                      <div
                        className={`group flex max-w-[85%] flex-col gap-2 md:max-w-[80%] ${
                          isAssistant ? "items-start" : "items-end"
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm transition-all hover:shadow-md ${
                            isAssistant
                              ? "bg-muted text-foreground"
                              : "bg-primary text-primary-foreground"
                          }`}
                        >
                          {isAssistant && !message.texto && sendingMessage ? (
                            <div className="flex items-center gap-2 py-1 text-muted-foreground">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span className="text-sm">A processar...</span>
                            </div>
                          ) : (
                            <p className="whitespace-pre-wrap wrap-break-word">{formatMessageText(message.texto)}</p>
                          )}
                          {isAssistant && message.tipo === "websearch" && message.metadata?.sources && message.metadata.sources.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {message.metadata.sources.slice(0, 3).map((s, idx) => (
                                <div key={idx} className="rounded-md bg-background/70 p-2 text-xs">
                                  <p className="font-medium line-clamp-1">{s.title || s.url}</p>
                                  {s.snippet && (
                                    <p className="text-muted-foreground line-clamp-2">{s.snippet}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div
                          className={`flex flex-wrap items-center gap-2 text-xs text-muted-foreground ${
                            isAssistant ? "" : "flex-row-reverse"
                          }`}
                        >
                          <span>{formatTimestamp(message.criadoEm)}</span>
                          {isAssistant && message.tipo && (
                            <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide">
                              {message.tipo === "analysis" ? "Análise" : message.tipo === "websearch" ? "Web" : "Info"}
                            </Badge>
                          )}
                          {isAssistant ? (
                            <div className="flex items-center gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 p-0"
                                    onClick={() => handleCopy(message.texto, message.id)}
                                  >
                                    {copiedMessageId === message.id ? (
                                      <Check className="h-3.5 w-3.5 text-primary" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Copiar resposta</TooltipContent>
                              </Tooltip>
                              <Badge
                                variant="outline"
                                className="hidden rounded-full border-dashed px-2 py-0.5 text-[10px] uppercase tracking-wide sm:inline-flex"
                              >
                                {includeSources ? "Com referências" : "Modo livre"}
                              </Badge>
                            </div>
                          ) : (
                            <CheckCheck className="h-3.5 w-3.5 text-primary" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}


            <div ref={endRef} />
          </div>
        </div>

        <CardContent className="shrink-0 border-t bg-card px-4 py-3">
          <form className="space-y-2">
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Descreva a situação jurídica, factos relevantes, datas e o objetivo pretendido..."
                className="min-h-[40px] max-h-[120px] flex-1 resize-none overflow-y-auto text-sm"
                disabled={sendingMessage}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <div className="flex shrink-0 flex-col gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="h-10 gap-2"
                  disabled={!inputValue.trim() || sendingMessage}
                  onClick={sendMessage}
                >
                  {sendingMessage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="sr-only">A processar...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span className="hidden sm:inline">Enviar</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 gap-2"
                  disabled={sendingMessage || enhancingPrompt}
                  onClick={enhancePrompt}
                >
                  {enhancingPrompt ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="hidden sm:inline">A melhorar...</span>
                    </>
                  ) : (
                    <>
                      <Lightbulb className="h-4 w-4" />
                      <span className="hidden sm:inline">Melhorar</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <ListChecks className="h-3 w-3" />
                <span>Enter envia · Shift+Enter quebra linha</span>
              </div>
              {assistantResponsesCount > 0 && (
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  {assistantResponsesCount} {assistantResponsesCount === 1 ? "resposta" : "respostas"}
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}

