import { NextRequest, NextResponse } from "next/server";
import { runWorkflow, type TraceEvent } from "@/lib/agents/legal-workflow";
import { legalJobStore } from "@/lib/jobs/legalJobStore";

const normalizeSources = (sources?: unknown): string | undefined => {
  if (!sources) return undefined;
  if (Array.isArray(sources)) {
    const mapped = sources
      .map((value) => (typeof value === "string" ? value.trim() : ""))
      .filter(Boolean);
    return mapped.length ? mapped.join("\n") : undefined;
  }
  if (typeof sources === "string") {
    const mapped = sources
      .split(/\r?\n|;/)
      .map((value) => value.trim())
      .filter(Boolean);
    return mapped.length ? mapped.join("\n") : undefined;
  }
  return undefined;
};

const buildPrompt = (body: Record<string, unknown>): string => {
  const lines: string[] = [];
  if (typeof body.tipo === "string" && body.tipo.trim()) lines.push(`Tipo de Peça: ${body.tipo.trim()}`);
  if (typeof body.area === "string" && body.area.trim()) lines.push(`Área do Direito: ${body.area.trim()}`);
  if (typeof body.tribunal === "string" && body.tribunal.trim()) lines.push(`Tribunal: ${body.tribunal.trim()}`);
  if (typeof body.partes === "string" && body.partes.trim()) lines.push(`Partes Envolvidas: ${body.partes.trim()}`);
  if (typeof body.pedido === "string" && body.pedido.trim()) lines.push(`Pedido: ${body.pedido.trim()}`);
  const sources = normalizeSources(body.fontes);
  if (sources) { lines.push("\nFontes Fornecidas:"); lines.push(sources); }
  if (typeof body.factos === "string" && body.factos.trim()) { lines.push("\nFactos e Fundamentos:"); lines.push(body.factos.trim()); }
  if (typeof body.contextoAdicional === "string" && body.contextoAdicional.trim()) { lines.push("\nContexto Adicional:"); lines.push(body.contextoAdicional.trim()); }
  return lines.join("\n");
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
    }
    if (!body.tipo?.trim()) return NextResponse.json({ error: "Tipo de documento é obrigatório." }, { status: 400 });
    if (!body.factos?.trim()) return NextResponse.json({ error: "Factos são obrigatórios." }, { status: 400 });

    const job = legalJobStore.create();
    const promptText = buildPrompt(body as Record<string, unknown>);
    const reasoningEffort = (() => {
      const v = (body as Record<string, unknown>).reasoningEffort;
      return v === "low" || v === "medium" || v === "high" ? v : undefined;
    })();

    // Kick off background run without tying to the HTTP lifecycle
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    (async () => {
      try {
        legalJobStore.start(job.id);
        const result = await runWorkflow({
          input_as_text: promptText,
          enableStreaming: true,
          reasoningEffort,
          onStreamUpdate: (chunk: string) => {
            legalJobStore.appendText(job.id, chunk);
          },
          onTraceEvent: (event: TraceEvent) => {
            legalJobStore.pushEvent(job.id, { type: "trace", payload: event });
          }
        });
        legalJobStore.complete(job.id, result.output_text ?? "");
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        legalJobStore.fail(job.id, msg);
      }
    })();

    return NextResponse.json({ jobId: job.id });
  } catch (error) {
    console.error("Legal start error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 });
  }
}


