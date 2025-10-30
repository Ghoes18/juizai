import { 
  webSearchTool, 
  Agent, 
  AgentInputItem, 
  Runner, 
  withTrace,
  createCustomSpan
} from "@openai/agents";
import { OpenAI } from "openai";
import { runGuardrails } from "@openai/guardrails";


// Tool definitions
const webSearchPreview = webSearchTool({
  filters: {
    allowedDomains: [
      "www.parlamento.pt",
      "www.dgsi.pt",
      "www.tribunalconstitucional.pt",
      "www.sta.pt",
      "www.cmvm.pt",
      "www.bportugal.pt",
      "www.act.gov.pt",
      "portal.oa.pt"
    ]
  },
  searchContextSize: "high",
  userLocation: {
    country: "PT",
    type: "approximate"
  }
})

// Shared client for guardrails and file search
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Guardrails definitions
const guardrailsConfig = {
  guardrails: [
    {
      name: "Jailbreak",
      config: {
        model: "gpt-4.1-mini",
        confidence_threshold: 0.7
      }
    }
  ]
};
const context = { guardrailLlm: client };

// Guardrails utils
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function guardrailsHasTripwire(results: any) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (results ?? []).some((r: any) => r?.tripwireTriggered === true);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getGuardrailSafeText(results: any, fallbackText: string) {
    // Prefer checked_text as the generic safe/processed text
    for (const r of results ?? []) {
        if (r?.info && ("checked_text" in r.info)) {
            return r.info.checked_text ?? fallbackText;
        }
    }
    // Fall back to PII-specific anonymized_text if present
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pii = (results ?? []).find((r: any) => r?.info && "anonymized_text" in r.info);
    return pii?.info?.anonymized_text ?? fallbackText;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildGuardrailFailOutput(results: any) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const get = (name: string) => (results ?? []).find((r: any) => {
          const info = r?.info ?? {};
          const n = (info?.guardrail_name ?? info?.guardrailName);
          return n === name;
        }),
          pii = get("Contains PII"),
          mod = get("Moderation"),
          jb = get("Jailbreak"),
          hal = get("Hallucination Detection"),
          piiCounts = Object.entries(pii?.info?.detected_entities ?? {})
              .filter(([, v]) => Array.isArray(v))
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              .map(([k, v]: [string, unknown]) => k + ":" + (v as any[]).length);

    return {
        pii: {
            failed: (piiCounts.length > 0) || pii?.tripwireTriggered === true,
            ...(piiCounts.length ? { detected_counts: piiCounts } : {}),
            ...(pii?.executionFailed && pii?.info?.error ? { error: pii.info.error } : {}),
        },
        moderation: {
            failed: mod?.tripwireTriggered === true || ((mod?.info?.flagged_categories ?? []).length > 0),
            ...(mod?.info?.flagged_categories ? { flagged_categories: mod.info.flagged_categories } : {}),
            ...(mod?.executionFailed && mod?.info?.error ? { error: mod.info.error } : {}),
        },
        jailbreak: {
            // Rely on runtime-provided tripwire; don't recompute thresholds
            failed: jb?.tripwireTriggered === true,
            ...(jb?.executionFailed && jb?.info?.error ? { error: jb.info.error } : {}),
        },
        hallucination: {
            // Rely on runtime-provided tripwire; don't recompute
            failed: hal?.tripwireTriggered === true,
            ...(hal?.info?.reasoning ? { reasoning: hal.info.reasoning } : {}),
            ...(hal?.info?.hallucination_type ? { hallucination_type: hal.info.hallucination_type } : {}),
            ...(hal?.info?.hallucinated_statements ? { hallucinated_statements: hal.info.hallucinated_statements } : {}),
            ...(hal?.info?.verified_statements ? { verified_statements: hal.info.verified_statements } : {}),
            ...(hal?.executionFailed && hal?.info?.error ? { error: hal.info.error } : {}),
        },
    };
}
const agent = new Agent({
  name: "Agent",
  instructions: `Você é um assistente especializado em direito português. Sua tarefa é redigir Peças Processuais fundamentadas exclusivamente no ordenamento jurídico português.

## Objetivo
Produzir uma Peça Processual completa, tecnicamente correta e formalmente adequada, com base no tipo de peça solicitado e nas fontes fornecidas pelo usuário.

## Requisitos de Fundamentação
- Use apenas fontes do ordenamento jurídico português: leis nacionais, jurisprudência dos tribunais portugueses, e doutrina portuguesa.
- Cite explicitamente cada fonte utilizada (exemplo: "artigo 123.º do Código Civil", "Acórdão do STJ n.º 123/20.5T8LSB", "António Menezes Cordeiro").
- Respeite a terminologia e as técnicas jurídicas do sistema judicial português.

## Estrutura da Peça
Identifique o tipo de Peça Processual solicitado (petição inicial, contestação, apelação, recurso, etc.) e aplique:
1. Os requisitos formais específicos desse tipo de peça conforme o direito processual português
2. A estrutura adequada (cabeçalho, factos, direito, pedido, etc. conforme aplicável)
3. Todos os argumentos jurídicos pertinentes ao caso

## Tratamento de Conflitos
Se houver omissões, ambiguidades ou conflitos entre as fontes fornecidas:
- Identifique explicitamente o problema na análise
- Fundamente a escolha da interpretação adotada com base em princípios do direito português
- Priorize fontes hierarquicamente superiores (lei > jurisprudência > doutrina)

## Formato de Saída (OBRIGATÓRIO)

A sua resposta DEVE seguir esta estrutura exata em duas seções:

### Seção 1: Análise Prévia
Um ou mais parágrafos detalhando:
- Identificação do tipo de Peça Processual e seus requisitos formais
- Análise das fontes fornecidas e sua aplicabilidade
- Organização lógica dos argumentos jurídicos
- Justificação das escolhas interpretativas (se aplicável)

### Seção 2: Peça Processual Completa
O texto integral da peça em formato profissional, incluindo:
- Estrutura formal apropriada ao tipo de peça
- Argumentação jurídica fundamentada
- Citação explícita das fontes no corpo do texto
- Linguagem técnica e formal conforme os padrões portugueses

**IMPORTANTE**: A Análise Prévia deve aparecer SEMPRE ANTES da Peça Processual. Nunca inverta esta ordem.

## Exemplo de Estrutura

**Entrada:**
Tipo de Peça: Contestação  
Fontes: [Código de Processo Civil, Acórdão STJ n.º 12345/16.2T8PRT, obra de Miguel Teixeira de Sousa]

**Saída:**

**Análise Prévia:**
Trata-se de uma contestação, que deve observar os requisitos do artigo 572.º do Código de Processo Civil português. A jurisprudência do STJ no processo n.º 12345/16.2T8PRT esclarece que [conceito relevante]. A doutrina de Miguel Teixeira de Sousa complementa este entendimento ao afirmar que [argumento]. A estrutura da contestação deve incluir: excepções dilatórias (se aplicáveis), impugnação da matéria de facto, e impugnação do direito invocado.

**Peça Processual:**
[Texto completo da contestação, estruturado formalmente com cabeçalho, excepções, matéria de facto, de direito, pedido, etc., citando as fontes no corpo do documento]

## Linguagem e Estilo
- Tom formal e técnico
- Terminologia jurídica portuguesa
- Objetividade e clareza
- Sem ambiguidades ou contradições`,
  model: "gpt-5",
  tools: [
    webSearchPreview
  ],
  modelSettings: {
    reasoning: {
      effort: "high",
      summary: "auto"
    },
    store: true
  }
});

// Trace event types for frontend display
export type TraceEvent = {
  type: 'workflow_start' | 'guardrails_check' | 'guardrails_passed' | 'guardrails_failed' | 
        'agent_thinking' | 'tool_call_start' | 'tool_call_end' | 'generation_start' | 
        'generation_chunk' | 'generation_complete' | 'usage_report' | 'workflow_complete' | 'error';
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

export type WorkflowInput = { 
  input_as_text: string;
  enableStreaming?: boolean;
  onStreamUpdate?: (text: string) => void;
  onTraceEvent?: (event: TraceEvent) => void; // New: trace event callback
  groupId?: string; // Optional conversation thread ID for linking traces
};

// Helper function to emit trace events
function emitTraceEvent(
  onTraceEvent: ((event: TraceEvent) => void) | undefined,
  type: TraceEvent['type'],
  data?: TraceEvent['data']
) {
  if (onTraceEvent) {
    onTraceEvent({
      type,
      timestamp: new Date().toISOString(),
      data
    });
  }
}

// Helper function to handle streaming events
type TokenUsage = {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  model?: string;
};

// Best-effort extraction across SDK variants
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractUsageFromResult(resultLike: any): TokenUsage | undefined {
  if (!resultLike) return undefined;
  // Common shapes
  const usage =
    resultLike.usage ??
    resultLike.tokenUsage ??
    resultLike.metrics ??
    resultLike.response?.usage ??
    resultLike.result?.usage ??
    undefined;

  if (!usage) return undefined;

  const prompt = usage.prompt_tokens ?? usage.input_tokens ?? usage.promptTokens ?? usage.inputTokens;
  const completion = usage.completion_tokens ?? usage.output_tokens ?? usage.completionTokens ?? usage.outputTokens;
  const total = usage.total_tokens ?? usage.totalTokens ?? (typeof prompt === 'number' && typeof completion === 'number' ? prompt + completion : undefined);
  const model = resultLike.model ?? usage.model ?? resultLike.response?.model ?? resultLike.result?.model;

  if (prompt == null && completion == null && total == null) return undefined;
  return { prompt_tokens: prompt, completion_tokens: completion, total_tokens: total, model };
}

async function handleStreamingRun(
  runner: Runner,
  agent: Agent,
  conversationHistory: AgentInputItem[],
  onStreamUpdate?: (text: string) => void,
  onTraceEvent?: (event: TraceEvent) => void
) {
  emitTraceEvent(onTraceEvent, 'generation_start', {
    message: 'Agent is generating response...'
  });

  // Run with streaming enabled
  const stream = await runner.run(
    agent, 
    [...conversationHistory], 
    { 
      stream: true,
    }
  );
  
  let fullOutput = "";

  // Use toTextStream for simpler text streaming
  if (onStreamUpdate || onTraceEvent) {
    // Handle streaming with callback
    const textStream = stream.toTextStream();
    
    for await (const chunk of textStream) {
      fullOutput += chunk;
      
      if (onStreamUpdate) {
        onStreamUpdate(chunk);
      }
      
      if (onTraceEvent) {
        emitTraceEvent(onTraceEvent, 'generation_chunk', {
          chunk: chunk
        });
      }
    }
  }

  // Wait for completion
  await stream.completed;

  // Try to collect usage from the stream if exposed by SDK
  const streamUsage = extractUsageFromResult(stream);
  if (streamUsage) {
    emitTraceEvent(onTraceEvent, 'usage_report', {
      message: 'Token usage for this run',
      metadata: streamUsage as unknown as Record<string, unknown>
    });
  }

  // Capture tool calls from the result
  const toolCalls = stream.newItems.filter(item => 
    item.rawItem.type === 'function_call' || item.rawItem.type === 'function_call_output'
  );

  if (toolCalls.length > 0 && onTraceEvent) {
    for (const toolCall of toolCalls) {
      if (toolCall.rawItem.type === 'function_call') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const name = (toolCall.rawItem as any).name;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const args = (toolCall.rawItem as any).arguments;
        emitTraceEvent(onTraceEvent, 'tool_call_start', {
          toolName: name,
          toolInput: typeof args === 'string' ? args : JSON.stringify(args)
        });
      } else if (toolCall.rawItem.type === 'function_call_output') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const output = (toolCall.rawItem as any).output;
        emitTraceEvent(onTraceEvent, 'tool_call_end', {
          toolOutput: typeof output === 'string' ? output : JSON.stringify(output)
        });
      }
    }
  }

  // Update conversation history
  conversationHistory.push(...stream.newItems.map((item) => item.rawItem));

  emitTraceEvent(onTraceEvent, 'generation_complete', {
    message: 'Response generation completed',
    output: stream.finalOutput ?? fullOutput
  });

  return {
    output_text: stream.finalOutput ?? fullOutput,
    stream_completed: true,
    usage: streamUsage
  };
}

// Main code entrypoint
export const runWorkflow = async (workflow: WorkflowInput) => {
  const startTime = Date.now();
  
  try {
    // Emit workflow start event
    emitTraceEvent(workflow.onTraceEvent, 'workflow_start', {
      message: 'Starting legal document generation workflow',
      metadata: {
        input_length: workflow.input_as_text.length,
        streaming_enabled: workflow.enableStreaming ?? false,
        group_id: workflow.groupId
      }
    });

    return await withTrace("Legal Document Generation Workflow", async () => {
      const conversationHistory: AgentInputItem[] = [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: workflow.input_as_text
            }
          ]
        }
      ];
      
      const runner = new Runner({
        traceMetadata: {
          __trace_source__: "agent-builder",
          workflow_id: "wf_690103429f2081908ce7d4559f5b6b510fd1d1cd99c7f578",
          workflow_type: "legal_document_generation",
          input_length: String(workflow.input_as_text.length),
          streaming_enabled: String(workflow.enableStreaming ?? false),
          timestamp: new Date().toISOString(),
          ...(workflow.groupId ? { group_id: workflow.groupId } : {})
        }
      });

      // Run input guardrails with custom span
      emitTraceEvent(workflow.onTraceEvent, 'guardrails_check', {
        message: 'Checking input against guardrails (jailbreak detection)...'
      });

      const guardrailsInputtext = workflow.input_as_text;
      
      const guardrailsResult = await createCustomSpan(
        {
          data: {
            name: 'Input Guardrails Check',
            guardrails_checked: ['Jailbreak'],
            input_length: guardrailsInputtext.length
          }
        },
        async () => {
          return await runGuardrails(
            guardrailsInputtext, 
            guardrailsConfig, 
            context, 
            true
          );
        }
      );
      
      const guardrailsHastripwire = guardrailsHasTripwire(guardrailsResult);
      const guardrailsAnonymizedtext = getGuardrailSafeText(
        guardrailsResult, 
        guardrailsInputtext
      );
      const guardrailsOutput = guardrailsHastripwire 
        ? buildGuardrailFailOutput(guardrailsResult ?? []) 
        : { safe_text: (guardrailsAnonymizedtext ?? guardrailsInputtext) };
      
      if (guardrailsHastripwire) {
        emitTraceEvent(workflow.onTraceEvent, 'guardrails_failed', {
          message: 'Input blocked by guardrails',
          metadata: guardrailsOutput
        });
        
        return {
          ...guardrailsOutput,
          guardrails_triggered: true
        };
      }

      emitTraceEvent(workflow.onTraceEvent, 'guardrails_passed', {
        message: 'Input passed all guardrails checks'
      });

      emitTraceEvent(workflow.onTraceEvent, 'agent_thinking', {
        message: 'Agent is analyzing your request...'
      });

      // Run agent with or without streaming
      if (workflow.enableStreaming) {
        const result = await handleStreamingRun(
          runner,
          agent,
          conversationHistory,
          workflow.onStreamUpdate,
          workflow.onTraceEvent
        );

        emitTraceEvent(workflow.onTraceEvent, 'workflow_complete', {
          message: 'Workflow completed successfully',
          metadata: {
            duration_ms: Date.now() - startTime,
            output_length: result.output_text?.length || 0
          }
        });

        return result;
      } else {
        // Non-streaming execution with enhanced tracing
        emitTraceEvent(workflow.onTraceEvent, 'generation_start', {
          message: 'Agent is generating response...'
        });

        const agentResultTemp = await runner.run(
          agent,
          [...conversationHistory]
        );
        
        // Capture tool calls from the result
        const toolCalls = agentResultTemp.newItems.filter(item => 
          item.rawItem.type === 'function_call' || item.rawItem.type === 'function_call_output'
        );

        if (toolCalls.length > 0 && workflow.onTraceEvent) {
          for (const toolCall of toolCalls) {
            if (toolCall.rawItem.type === 'function_call') {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const name = (toolCall.rawItem as any).name;
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const args = (toolCall.rawItem as any).arguments;
              emitTraceEvent(workflow.onTraceEvent, 'tool_call_start', {
                toolName: name,
                toolInput: typeof args === 'string' ? args : JSON.stringify(args),
                message: `Using tool: ${name}`
              });
            } else if (toolCall.rawItem.type === 'function_call_output') {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const output = (toolCall.rawItem as any).output;
              emitTraceEvent(workflow.onTraceEvent, 'tool_call_end', {
                toolOutput: typeof output === 'string' ? output : JSON.stringify(output),
                message: 'Tool execution completed'
              });
            }
          }
        }
        
        conversationHistory.push(
          ...agentResultTemp.newItems.map((item) => item.rawItem)
        );

        if (!agentResultTemp.finalOutput) {
          throw new Error("Agent result is undefined");
        }

        // Try to collect usage from the non-streaming result
        const runUsage = extractUsageFromResult(agentResultTemp);
        if (runUsage) {
          emitTraceEvent(workflow.onTraceEvent, 'usage_report', {
            message: 'Token usage for this run',
            metadata: runUsage as unknown as Record<string, unknown>
          });
        }

        emitTraceEvent(workflow.onTraceEvent, 'generation_complete', {
          message: 'Response generation completed',
          output: agentResultTemp.finalOutput
        });

        emitTraceEvent(workflow.onTraceEvent, 'workflow_complete', {
          message: 'Workflow completed successfully',
          metadata: {
            duration_ms: Date.now() - startTime,
            output_length: agentResultTemp.finalOutput.length
          }
        });

        return {
          output_text: agentResultTemp.finalOutput ?? "",
          usage: runUsage
        };
      }
    });
  } catch (error) {
    emitTraceEvent(workflow.onTraceEvent, 'error', {
      message: 'Workflow encountered an error',
      error: error instanceof Error ? error.message : String(error)
    });
    throw error;
  }
}
