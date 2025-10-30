import { NextRequest, NextResponse } from "next/server";
import { runWorkflow, type TraceEvent } from "@/lib/agents/legal-workflow";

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

  // Tipo de documento
  if (typeof body.tipo === "string" && body.tipo.trim()) {
    lines.push(`Tipo de Peça: ${body.tipo.trim()}`);
  }

  // Área do direito
  if (typeof body.area === "string" && body.area.trim()) {
    lines.push(`Área do Direito: ${body.area.trim()}`);
  }

  // Tribunal
  if (typeof body.tribunal === "string" && body.tribunal.trim()) {
    lines.push(`Tribunal: ${body.tribunal.trim()}`);
  }

  // Partes
  if (typeof body.partes === "string" && body.partes.trim()) {
    lines.push(`Partes Envolvidas: ${body.partes.trim()}`);
  }

  // Pedido
  if (typeof body.pedido === "string" && body.pedido.trim()) {
    lines.push(`Pedido: ${body.pedido.trim()}`);
  }

  // Fontes
  const sources = normalizeSources(body.fontes);
  if (sources) {
    lines.push("\nFontes Fornecidas:");
    lines.push(sources);
  }

  // Factos (obrigatório)
  if (typeof body.factos === "string" && body.factos.trim()) {
    lines.push("\nFactos e Fundamentos:");
    lines.push(body.factos.trim());
  }

  // Contexto adicional
  if (typeof body.contextoAdicional === "string" && body.contextoAdicional.trim()) {
    lines.push("\nContexto Adicional:");
    lines.push(body.contextoAdicional.trim());
  }

  return lines.join("\n");
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400 }
      );
    }

    // Validate required fields
    if (!body.tipo?.trim()) {
      return NextResponse.json(
        { error: "Tipo de documento é obrigatório." },
        { status: 400 }
      );
    }

    if (!body.factos?.trim()) {
      return NextResponse.json(
        { error: "Factos são obrigatórios." },
        { status: 400 }
      );
    }

    // Build the prompt text
    const promptText = buildPrompt(body as Record<string, unknown>);

    const wantsStream = (() => {
      const value = (body as Record<string, unknown>).stream;
      if (typeof value === "string") {
        return value.toLowerCase() === "true";
      }
      return Boolean(value);
    })();

    // Handle streaming with trace events
    if (wantsStream) {
      const encoder = new TextEncoder();

      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          controller.enqueue(encoder.encode(":ok\n\n"));
          try {
            // Call workflow with streaming and trace callbacks
            const workflowResult = await runWorkflow({
              input_as_text: promptText,
              enableStreaming: true,
              reasoningEffort: (() => {
                const v = (body as Record<string, unknown>).reasoningEffort;
                return v === "low" || v === "medium" || v === "high" ? v : undefined;
              })(),
              onStreamUpdate: (chunk: string) => {
                // Stream text chunks
                controller.enqueue(
                  encoder.encode(
                    `event: piece\ndata: ${JSON.stringify({ type: "piece", content: chunk })}\n\n`
                  )
                );
              },
              onTraceEvent: (event: TraceEvent) => {
                // Stream trace events
                controller.enqueue(
                  encoder.encode(
                    `event: trace\ndata: ${JSON.stringify({ type: "trace", traceEvent: event })}\n\n`
                  )
                );
              }
            });

            // Send completion event
            controller.enqueue(
              encoder.encode(
                `event: done\ndata: ${JSON.stringify({ 
                  type: "done", 
                  piece: workflowResult.output_text, 
                  rawOutput: workflowResult.output_text 
                })}\n\n`
              )
            );
            controller.close();
          } catch (error) {
            console.error("Streaming error:", error);
            controller.enqueue(
              encoder.encode(
                `event: error\ndata: ${JSON.stringify({ 
                  type: "error", 
                  message: error instanceof Error ? error.message : "Unknown error" 
                })}\n\n`
              )
            );
            controller.close();
          }
        },
      });

      return new NextResponse(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          "Transfer-Encoding": "chunked",
        },
      });
    }

    // Non-streaming mode
    const workflowResult = await runWorkflow({
      input_as_text: promptText,
      enableStreaming: false,
      reasoningEffort: (() => {
        const v = (body as Record<string, unknown>).reasoningEffort;
        return v === "low" || v === "medium" || v === "high" ? v : undefined;
      })()
    });

    // Return result in format expected by frontend
    return NextResponse.json({
      result: {
        analysis: "",
        piece: workflowResult.output_text,
        rawOutput: workflowResult.output_text,
      },
    });
  } catch (error) {
    console.error("Legal agent API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
