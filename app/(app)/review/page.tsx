"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  FileCheck, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  Download,
  Loader2
} from "lucide-react";
import { useState } from "react";

export default function ReviewPage() {
  const [hasDocument, setHasDocument] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setHasDocument(true);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 2000);
  };

  const suggestions = [
    {
      type: "error",
      icon: AlertTriangle,
      title: "Erro de formatação",
      description: "O cabeçalho do documento não segue os padrões exigidos pelo tribunal.",
      severity: "high",
    },
    {
      type: "warning",
      icon: Info,
      title: "Sugestão de melhoria",
      description: "Considere adicionar mais jurisprudência relevante para fundamentar o pedido.",
      severity: "medium",
    },
    {
      type: "success",
      icon: CheckCircle2,
      title: "Linguagem adequada",
      description: "O documento utiliza terminologia jurídica apropriada.",
      severity: "low",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Revisão e Otimização</h1>
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" />
            IA
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Analise e melhore seus documentos jurídicos com sugestões inteligentes
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Carregar Documento
            </CardTitle>
            <CardDescription>
              Faça upload do documento que deseja revisar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isUploading ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 p-12">
                <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
                <h3 className="mb-2 text-lg font-semibold">
                  A carregar ficheiro...
                </h3>
                <div className="mt-4 w-full max-w-xs space-y-2">
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-center text-sm text-muted-foreground">
                    {uploadProgress}% concluído
                  </p>
                </div>
              </div>
            ) : !hasDocument ? (
              <div 
                className="flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50 p-12 transition-colors hover:border-muted-foreground/50"
                onClick={handleFileUpload}
              >
                <Upload className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <h3 className="mb-2 text-lg font-semibold">
                  Arraste o ficheiro aqui
                </h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  ou clique para selecionar
                </p>
                <Button variant="outline">
                  Selecionar Ficheiro
                </Button>
                <p className="mt-4 text-xs text-muted-foreground">
                  Formatos suportados: PDF, DOCX (máx. 10MB)
                </p>
              </div>
            ) : (
              <div className="space-y-3 rounded-lg border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <FileCheck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">peticao_inicial.docx</p>
                      <p className="text-xs text-muted-foreground">2.4 MB</p>
                    </div>
                  </div>
                  <Badge variant="secondary">Carregado</Badge>
                </div>
                <Button 
                  className="w-full gap-2" 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      A analisar...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Analisar Documento
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analysis Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="h-5 w-5" />
              Análise e Sugestões
            </CardTitle>
            <CardDescription>
              Melhorias sugeridas pela IA
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!hasDocument ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                <FileCheck className="mb-4 h-16 w-16 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold">Aguardando documento</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Carregue um documento para ver as sugestões
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary */}
                <div className="grid gap-3 rounded-lg bg-muted/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Pontuação Geral</span>
                    <Badge className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      85/100
                    </Badge>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[85%] bg-primary"></div>
                  </div>
                </div>

                {/* Suggestions List */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Sugestões de Melhoria</h4>
                  {suggestions.map((suggestion, index) => {
                    const Icon = suggestion.icon;
                    return (
                      <div
                        key={index}
                        className="flex gap-3 rounded-lg border p-3 transition-colors hover:bg-accent"
                      >
                        <div
                          className={`mt-0.5 rounded-lg p-2 ${
                            suggestion.severity === "high"
                              ? "bg-destructive/10 text-destructive"
                              : suggestion.severity === "medium"
                              ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-500"
                              : "bg-green-500/10 text-green-600 dark:text-green-500"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium">{suggestion.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {suggestion.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4">
                  <Button variant="outline" className="flex-1 gap-2">
                    <Download className="h-4 w-4" />
                    Exportar Relatório
                  </Button>
                  <Button className="flex-1">Aplicar Sugestões</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Features */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="rounded-lg bg-primary/10 p-2">
              <FileCheck className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Análise Completa</p>
              <p className="text-xs text-muted-foreground">
                Verifica formatação, linguagem e estrutura
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="rounded-lg bg-primary/10 p-2">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Sugestões Inteligentes</p>
              <p className="text-xs text-muted-foreground">
                Baseadas em milhares de documentos
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="rounded-lg bg-primary/10 p-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Conformidade Legal</p>
              <p className="text-xs text-muted-foreground">
                Verifica normas e padrões portugueses
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


