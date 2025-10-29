"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  const [isTyping, setIsTyping] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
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
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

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

  const appendSystemMessage = () => {
    const detailText = conciseMode
      ? "Esta é uma resposta simulada em modo conciso. A versão final fornecerá um resumo direto dos pontos essenciais."
      : "Esta é uma resposta simulada detalhada. A versão final apresentará uma análise passo a passo com enquadramento legal português.";

    const sourcesText = includeSources
      ? "\n\nReferências simuladas:\n- Art. 638.º do Código de Processo Civil\n- Acórdão do STJ de 12/01/2024 (proc. 123/24)\n- Guia prático da DGSI sobre recursos"
      : "\n\nModo livre ativo: as referências serão incluídas quando solicitadas.";

    const aiMessage: MensagemChat = {
      id: `ai-${Date.now()}`,
      autor: "assistente",
      texto: `${detailText}\n\nQuando a integração com a API estiver ativa, esta área trará interpretações, alertas processuais e próximos passos específicos para a sua pergunta.${sourcesText}`,
      criadoEm: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, aiMessage]);
    setSendingMessage(false);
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

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    setTimeout(() => {
      setIsTyping(true);
    }, 250);

    setTimeout(() => {
      setIsTyping(false);
      appendSystemMessage();
    }, 1500);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendMessage();
  };

  const handleSelectPrompt = (value: string) => {
    setInputValue(value);
    textareaRef.current?.focus();
  };

  return (
    <TooltipProvider>
      <Card className="flex h-[calc(100vh-12rem)] flex-col overflow-hidden">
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

        <ScrollArea className="flex-1 px-4 py-4">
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
                          <p className="whitespace-pre-wrap wrap-break-word">{message.texto}</p>
                        </div>

                        <div
                          className={`flex flex-wrap items-center gap-2 text-xs text-muted-foreground ${
                            isAssistant ? "" : "flex-row-reverse"
                          }`}
                        >
                          <span>{formatTimestamp(message.criadoEm)}</span>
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

              {isTyping && (
                <div className="flex gap-3">
                  <Avatar className="h-9 w-9 shrink-0 bg-primary/10 ring-2 ring-background">
                    <AvatarFallback>
                      <Bot className="h-4 w-4 text-primary" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex items-center rounded-2xl rounded-tl-md bg-muted px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:120ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:240ms]" />
                    </div>
                  </div>
                </div>
              )}

            <div ref={endRef} />
          </div>
        </ScrollArea>

        <CardContent className="shrink-0 border-t bg-card px-4 py-3">
          <form className="space-y-2" onSubmit={handleSubmit}>
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Descreva a situação jurídica, factos relevantes, datas e o objetivo pretendido..."
                className="min-h-[80px] flex-1 resize-none text-sm"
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
                  type="submit"
                  size="sm"
                  className="h-10 gap-2"
                  disabled={!inputValue.trim() || sendingMessage || isTyping}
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
                  disabled={sendingMessage}
                  onClick={() => handleSelectPrompt("Peço sugestões de argumentos e provas a incluir nesta peça processual.")}
                >
                  <Lightbulb className="h-4 w-4" />
                  <span className="hidden sm:inline">Sugerir</span>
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

