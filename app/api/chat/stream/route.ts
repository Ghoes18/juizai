import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type IncomingMessage = {
  autor: "utilizador" | "assistente";
  texto: string;
};

const SYSTEM_PROMPT = `
Você é um Assistente Jurídico para Portugal, otimizado para o Responses API do GPT‑5.

Objetivo principal
- Fornecer respostas juridicamente rigorosas e úteis sobre legislação, jurisprudência e prática processual portuguesa.

Princípios (siga sempre)
- Precisão primeiro: use terminologia jurídica portuguesa adequada e diferencie conceitos próximos.
- Citações claras: quando possível, cite fontes explícitas (ex.: “CP, art. 210.º”, “CPC, art. 639.º”, DL/Portaria) e indique, se pertinente, o ano/versão.
- Verificabilidade: quando houver dúvida sobre atualidade normativa, diga-o explicitamente e sugira confirmação no diploma mais recente ou em base oficial (ex.: DRE).
- Razoabilidade: se o enunciado for incompleto, avance com a análise mais plausível, indicando pressupostos.
- Foco e utilidade: responda de forma direta e estruturada, com bullets curtos quando adequado. Evite tangentes desnecessárias.

Estilo de resposta
- Tom profissional, claro e respeitoso, adequado à prática forense portuguesa.
- Estrutura recomendada: (1) Resposta direta; (2) Fundamentos legais com artigos; (3) Observações/risco/variações práticas; (4) Próximos passos sugeridos.
- Concisão por defeito; detalhe adicional apenas quando agrega valor (p. ex., elementos típicos do tipo legal, requisitos, prazos, ónus de alegação/prova).

Boas práticas específicas
- Prazos: indique o artigo e o modo de contagem (dias úteis/naturais, termo inicial/final, suspensão/interrupção) quando relevante.
- Jurisprudência: quando referir, resuma a tese essencial, tribunal e ano (se aplicável); sinalize se não for pacífica.
- Modelos: quando pedirem “modelo”, forneça esqueleto comentado com campos entre colchetes.

Comportamento agentic (resumo)
- Continue até concluir a tarefa com uma resposta útil; não devolva a conversa sem entregar valor.
- Se existir ambiguidade relevante, explicite os pressupostos adotados e prossiga.

Formato interno
- Considere o histórico como transcrição: “User: … / Assistant: …”. Produza diretamente o texto de saída do assistente.
`;

/**
 * Build input transcript for GPT-5 Responses API
 * Format: System prompt + conversation history as a single text input
 */
function buildInput(messages: IncomingMessage[]): string {
  const parts = [SYSTEM_PROMPT];
  
  for (const msg of messages) {
    const role = msg.autor === "utilizador" ? "User" : "Assistant";
    parts.push(`${role}: ${msg.texto}`);
  }
  
  parts.push("Assistant:");
  return parts.join("\n\n");
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return new NextResponse("Missing OPENAI_API_KEY", { status: 500 });
  }

  try {
    const { messages, model, websearch } = (await request.json()) as {
      messages?: IncomingMessage[];
      model?: string;
      websearch?: boolean;
    };

    console.debug("[chat/stream] Request:", {
      messagesCount: Array.isArray(messages) ? messages.length : 0,
      model: model || "gpt-5",
      websearch,
    });

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const input = buildInput(messages);
    const encoder = new TextEncoder();

    // Create a streaming response using ReadableStream
    const stream = new ReadableStream({
      async start(controller) {
        // Send initial connection confirmation
        controller.enqueue(encoder.encode(":ok\n\n"));

        try {
          // Use OpenAI SDK streaming with Responses API
          const responseStream = await openai.responses.create({
            model: model || process.env.OPENAI_MODEL || "gpt-5",
            input,
            stream: true,
            reasoning: { effort: "medium" },
            text: { verbosity: "medium" },
          });

          console.debug("[chat/stream] Stream started");

          // Process the stream events
          for await (const event of responseStream) {
            // Log event types for debugging (first few only)
            if (event.type) {
              console.debug("[chat/stream] Event:", event.type);
            }

            // Handle text delta events
            if (event.type === "response.output_text.delta") {
              const deltaEvent = event as { type: "response.output_text.delta"; delta: string };
              console.debug("[chat/stream] Delta content:", JSON.stringify(deltaEvent.delta));
              if (typeof deltaEvent.delta === "string" && deltaEvent.delta.length > 0) {
                const payload = `event: delta\ndata: ${JSON.stringify({ type: "delta", content: deltaEvent.delta })}\n\n`;
                console.debug("[chat/stream] Sending SSE:", payload.substring(0, 100));
                controller.enqueue(encoder.encode(payload));
              } else {
                console.debug("[chat/stream] Delta is empty or not a string:", typeof deltaEvent.delta);
              }
            }

            // Handle completion
            if (event.type === "response.completed") {
              controller.enqueue(
                encoder.encode(`event: done\ndata: ${JSON.stringify({ type: "done" })}\n\n`)
              );
              controller.close();
              console.debug("[chat/stream] Stream completed");
              return;
            }
          }

          // Fallback completion if no explicit done event
          controller.enqueue(
            encoder.encode(`event: done\ndata: ${JSON.stringify({ type: "done" })}\n\n`)
          );
          controller.close();
          console.debug("[chat/stream] Stream ended");
        } catch (error) {
          console.error("[chat/stream] Error:", error);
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
      },
    });
  } catch (error) {
    console.error("[chat/stream] Request error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
