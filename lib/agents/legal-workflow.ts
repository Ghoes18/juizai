import {
  webSearchTool,
  Agent,
  AgentInputItem,
  Runner,
  withTrace,
} from "@openai/agents";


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
const agent = new Agent({
  name: "Agent",
  instructions: `Use o tipo de Peça Processual solicitado pelo usuário e as fontes de informação fornecidas para redigir a melhor Peça Processual possível, fundamentada exclusivamente na lei portuguesa.

- Antes de iniciar a redação do documento, analise cuidadosamente:
  - O tipo de Peça Processual pedido pelo usuário (por exemplo, petição inicial, contestação, apelação, etc.), levando em conta a terminologia e os requisitos do sistema judicial português.
  - As fontes e materiais jurídicos fornecidos pelo usuário, como leis portuguesas, doutrina nacional, jurisprudência dos tribunais portugueses ou outros parâmetros compatíveis.
- Fundamente cada argumento e a estrutura da Peça Processual usando apenas fontes do ordenamento jurídico português e respeitando as técnicas jurídicas locais.
- Elabore a peça respeitando rigorosamente a estrutura e os requisitos formais adequados ao tipo solicitado no âmbito do direito português, incluindo todos os argumentos pertinentes.
- Apresente o resultado em formato de texto jurídico claro, objetivo, formal e sempre de acordo com as normas e linguagem utilizadas em Portugal.
- Caso haja omissão, ambiguidade ou conflito entre fontes, destaque e fundamente a escolha e construção dos argumentos, sempre segundo o direito português.
- Mencione explicitamente as fontes jurídicas portuguesas utilizadas na fundamentação.
- Antes de apresentar a peça final, realize uma análise interna detalhada, passo a passo, organizando os argumentos e as fundamentações – este raciocínio deve aparecer ANTES da peça jurídica no output, nunca depois.
- Continue elaborando/refinando o documento até cumprir todos os requisitos e garantir conformidade com a lei portuguesa antes de finalizar a resposta.

# Formato de saída:
- Primeiro, um resumo bem estruturado das etapas de análise, decisão interna e organização jurídica dos argumentos à luz da legislação portuguesa.
- Depois, o texto completo da Peça Processual, formatado como texto corrido, usando linguagem técnica portuguesa e menção correta das fontes normativas e institutos do direito nacional.

---

# Exemplo de entrada e saída:

**Entrada:**  
Tipo de Peça: Contestação  
Fontes: [Código de Processo Civil português, Jurisprudência do Supremo Tribunal de Justiça - Processo n.º 12345/16.2T8PRT, doutrina de Miguel Teixeira de Sousa]

**Saída Esperada:**  
1. *Análise e Organização dos Argumentos:*  
(Exemplo: \"Primeiramente, examinei o artigo X do CPC português para identificar os requisitos formais da contestação. Em seguida, avaliei a jurisprudência do Supremo Tribunal de Justiça, processo n.º 12345/16.2T8PRT, que esclarece o entendimento sobre o tema em apreço. Por fim, integrei a doutrina de Miguel Teixeira de Sousa para robustecer os argumentos jurídicos em conformidade com as exigências da contestação.\")  
2. *Contestação Completa:*  
(Texto integral da contestação, estruturada conforme os requisitos formais portugueses e com menção explícita às fontes utilizadas, seguindo os parâmetros da advocacia em Portugal.)

---

Lembre-se:  
- Nunca inverta a ordem: a análise argumentativa deve vir sempre antes da conclusão (peça final).
- Cite explicitamente todas as fontes jurídicas utilizadas, limitando-se àquelas do ordenamento português.
- Mantenha linguagem, formatação e estrutura jurídicas de acordo com as normas técnicas portuguesas.

# Output Format

A resposta deve ser apresentada em texto corrido, organizada primeiro como um ou mais parágrafos detalhados de análise e depois com o texto integral da peça processual, ambos utilizando a terminologia e os padrões profissionais do direito português.

---

(Repetição do objetivo central: produza a melhor Peça Processual possível, fundamentada e estruturada segundo a lei portuguesa, mostrando análise jurídica antes da redação final, e utilizando única e exclusivamente referências do sistema jurídico português.)`,
  model: "gpt-5",
  tools: [
    webSearchPreview
  ],
  modelSettings: {
    reasoning: {
      effort: "high",
      summary: "detailed"
    },
    store: true
  }
});

const agent1 = new Agent({
  name: "Agent",
  instructions: "",
  model: "gpt-5",
  modelSettings: {
    reasoning: {
      effort: "low",
      summary: "auto"
    },
    store: true
  }
});

const approvalRequest = () => {
  // TODO: Implement
  return true;
};

type WorkflowInput = { input_as_text: string };

type WorkflowOptions = {
  stream?: boolean;
};

type WorkflowFinalOutput = {
  output_text: string;
  raw_output: unknown;
};

type WorkflowStreamingResult = {
  textStream: AsyncIterable<string>;
  completed: Promise<void>;
  getFinalOutput: () => Promise<WorkflowFinalOutput>;
};

type WorkflowResult = WorkflowFinalOutput | WorkflowStreamingResult;

const normalizeFinalOutput = (finalOutput: unknown): WorkflowFinalOutput => {
  if (finalOutput === undefined || finalOutput === null) {
    throw new Error("Agent result is undefined");
  }

  if (typeof finalOutput === "string") {
    return { output_text: finalOutput, raw_output: finalOutput };
  }

  if (typeof finalOutput === "object" && "output_text" in (finalOutput as Record<string, unknown>)) {
    const value = (finalOutput as Record<string, unknown>).output_text;
    if (typeof value === "string") {
      return { output_text: value, raw_output: finalOutput };
    }
  }

  return {
    output_text: JSON.stringify(finalOutput),
    raw_output: finalOutput,
  };
};

const appendConversationHistory = (history: AgentInputItem[], runItems: Array<{ rawItem?: AgentInputItem }>) => {
  const newHistoryItems = runItems
    .map((item) => item.rawItem)
    .filter((item): item is AgentInputItem => Boolean(item));

  history.push(...newHistoryItems);
};

const finalizeRun = (
  history: AgentInputItem[],
  runResult: { newItems: Array<{ rawItem?: AgentInputItem }>; finalOutput?: unknown }
): WorkflowFinalOutput => {
  appendConversationHistory(history, runResult.newItems);
  return normalizeFinalOutput(runResult.finalOutput);
};

// Main code entrypoint
export const runWorkflow = async (
  workflow: WorkflowInput,
  options?: WorkflowOptions
): Promise<WorkflowResult> => {
  return await withTrace("Juizai", async () => {
    const conversationHistory: AgentInputItem[] = [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: workflow.input_as_text,
          },
        ],
      },
    ];

    const runner = new Runner({
      traceMetadata: {
        __trace_source__: "agent-builder",
        workflow_id: "wf_690103429f2081908ce7d4559f5b6b510fd1d1cd99c7f578",
      },
    });

    if (options?.stream) {
      const primaryStream = await runner.run(agent, [...conversationHistory], { stream: true });

      let resolveFinal!: (value: WorkflowFinalOutput) => void;
      let rejectFinal!: (reason?: unknown) => void;
      const finalResultPromise = new Promise<WorkflowFinalOutput>((resolve, reject) => {
        resolveFinal = resolve;
        rejectFinal = reject;
      });

      const streamAggregator = async function* (): AsyncGenerator<string> {
        try {
          const primaryReadable = primaryStream.toTextStream({ compatibleWithNodeStreams: true }) as AsyncIterable<string | Buffer>;
          for await (const chunk of primaryReadable) {
            yield typeof chunk === "string" ? chunk : chunk.toString();
          }

          await primaryStream.completed;
          const primaryResult = finalizeRun(conversationHistory, primaryStream);

          if (approvalRequest()) {
            resolveFinal(primaryResult);
            return;
          }

          const fallbackStream = await runner.run(agent1, [...conversationHistory], { stream: true });
          const fallbackReadable = fallbackStream.toTextStream({ compatibleWithNodeStreams: true }) as AsyncIterable<string | Buffer>;
          for await (const chunk of fallbackReadable) {
            yield typeof chunk === "string" ? chunk : chunk.toString();
          }

          await fallbackStream.completed;
          const fallbackResult = finalizeRun(conversationHistory, fallbackStream);
          resolveFinal(fallbackResult);
        } catch (error) {
          rejectFinal(error);
          throw error;
        }
      };

      return {
        textStream: streamAggregator(),
        completed: finalResultPromise.then(() => undefined),
        getFinalOutput: () => finalResultPromise,
      };
    }

    const primaryResult = await runner.run(agent, [...conversationHistory]);
    const normalizedPrimary = finalizeRun(conversationHistory, primaryResult);

    if (approvalRequest()) {
      return normalizedPrimary;
    }

    const fallbackResult = await runner.run(agent1, [...conversationHistory]);
    return finalizeRun(conversationHistory, fallbackResult);
  });
};
