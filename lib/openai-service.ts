/**
 * OpenAI Service
 * Centralized service for all AI operations
 */

export type OpenAIModel = 
  | "gpt-4o"
  | "gpt-4o-mini"
  | "gpt-4-turbo"
  | "gpt-4"
  | "gpt-3.5-turbo"
  | "gpt-4o-2024-08-06"
  | "o1-preview"
  | "o1-mini";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
  name?: string;
};

export type ChatCompletionOptions = {
  model?: OpenAIModel;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  stop?: string[];
  stream?: boolean;
};

export type ChatCompletionResponse = {
  message: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model?: string;
  finishReason?: string;
};

export type DocumentGenerationOptions = {
  type: string;
  area?: string;
  court?: string;
  parties?: string;
  request?: string;
  facts: string;
  language?: "pt" | "en";
};

export type LegalSearchOptions = {
  query: string;
  jurisdiction?: string;
  area?: string;
  limit?: number;
};

export class OpenAIService {
  private apiKey: string;
  private baseURL: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY || "";
    this.baseURL = "https://api.openai.com/v1";
  }

  /**
   * Make a direct API call to OpenAI
   */
  private async makeAPICall(endpoint: string, payload: Record<string, unknown>) {
    if (!this.apiKey) {
      throw new Error("OpenAI API key is not configured");
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || `OpenAI API error: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("OpenAI API call failed:", error);
      throw error;
    }
  }

  /**
   * Create a chat completion
   */
  async createChatCompletion(
    messages: ChatMessage[],
    options: ChatCompletionOptions = {}
  ): Promise<ChatCompletionResponse> {
    const {
      model = "gpt-4o-mini",
      temperature = 0.7,
      maxTokens = 2000,
      topP = 1,
      frequencyPenalty = 0,
      presencePenalty = 0,
      stop,
      stream = false,
    } = options;

    const payload = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      top_p: topP,
      frequency_penalty: frequencyPenalty,
      presence_penalty: presencePenalty,
      stop,
      stream,
    };

    const data = await this.makeAPICall("/chat/completions", payload);

    return {
      message: data.choices[0]?.message?.content || "",
      usage: data.usage,
      model: data.model,
      finishReason: data.choices[0]?.finish_reason,
    };
  }

  /**
   * Generate a legal document
   */
  async generateLegalDocument(
    options: DocumentGenerationOptions
  ): Promise<ChatCompletionResponse> {
    const {
      type,
      area,
      court,
      parties,
      request,
      facts,
      language = "pt",
    } = options;

    const systemPrompt = language === "pt"
      ? `Você é um especialista em direito português e redação de peças processuais. 
Sua função é gerar documentos jurídicos profissionais, precisos e conforme a prática forense portuguesa.`
      : `You are an expert in legal document drafting. 
Your role is to generate professional legal documents that are precise and compliant with legal practice.`;

    const documentPrompt = language === "pt"
      ? `Gere uma peça processual em português de Portugal com a seguinte especificação:

Tipo de Documento: ${type}
Área do Direito: ${area || "Não especificada"}
Tribunal: ${court || "Não especificado"}
Partes Envolvidas: ${parties || "Não especificadas"}
Pedido: ${request || "Não especificado"}

Factos e Fundamentos:
${facts}

Instruções:
1. Estruture o documento conforme a prática processual portuguesa
2. Utilize terminologia jurídica adequada e precisão técnica
3. Inclua todos os elementos formais necessários (cabeçalho, qualificação das partes, etc.)
4. Apresente os factos de forma clara e sequencial
5. Desenvolva os fundamentos jurídicos com referências aos artigos relevantes
6. Inclua o pedido específico quando aplicável
7. Use linguagem formal e apropriada ao tribunal português
8. Siga a estrutura típica de uma peça processual portuguesa

Gere o documento completo, profissional e pronto para uso.`
      : `Generate a legal document with the following specifications:

Document Type: ${type}
Area of Law: ${area || "Not specified"}
Court: ${court || "Not specified"}
Parties: ${parties || "Not specified"}
Request: ${request || "Not specified"}

Facts and Legal Basis:
${facts}

Generate a complete, professional document ready for use.`;

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: documentPrompt },
    ];

    return this.createChatCompletion(messages, {
      model: "gpt-4o-mini",
      temperature: 0.5,
      maxTokens: 4000,
    });
  }

  /**
   * Get legal chat assistance
   */
  async getLegalChat(
    userMessages: Array<{ role: "user" | "assistant"; content: string }>,
    language: "pt" | "en" = "pt"
  ): Promise<ChatCompletionResponse> {
    const systemPrompt = language === "pt"
      ? `Você é um assistente jurídico especializado no ordenamento jurídico português. 
          
Sua função é:
- Responder dúvidas sobre legislação, jurisprudência e prática processual portuguesa
- Citar artigos de lei específicos quando relevante
- Fornecer informações precisas sobre prazos processuais, formalidades e requisitos legais
- Explicar conceitos jurídicos de forma clara e acessível

Importante:
- Sempre cite fontes quando possível (Códigos, DLs, Portarias)
- Seja preciso com a terminologia jurídica portuguesa
- Indique quando informações precisam de verificação em legislação atual
- Sugira consulta a jurisprudência relevante quando apropriado

Mantenha um tom profissional e respeitoso, adequado à prática forense portuguesa.`
      : `You are a legal assistant specializing in legal systems. 

Your role is to:
- Answer questions about legislation, jurisprudence, and procedural practice
- Cite specific legal articles when relevant
- Provide accurate information about procedural deadlines, formalities, and legal requirements
- Explain legal concepts clearly and accessibly

Important:
- Always cite sources when possible
- Be precise with legal terminology
- Indicate when information needs verification in current legislation
- Suggest consultation of relevant jurisprudence when appropriate

Maintain a professional and respectful tone appropriate to legal practice.`;

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...userMessages.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
    ];

    return this.createChatCompletion(messages, {
      temperature: 0.3,
      maxTokens: 2000,
    });
  }

  /**
   * Search legal information
   */
  async searchLegalInfo(
    query: string,
    options: LegalSearchOptions = {}
  ): Promise<ChatCompletionResponse> {
    const { jurisdiction = "Portugal", area, limit = 5 } = options;

    const limitSection = limit ? `\nLimite de resultados desejado: ${limit}` : "";

    const searchPrompt = `Como especialista jurídico, analise e forneça informações relevantes sobre:

Consulta: ${query}
Jurisdição: ${jurisdiction}
${area ? `Área do Direito: ${area}` : ""}
${limitSection}

Forneça:
1. Explicação concisa e precisa
2. Artigos de lei relevantes quando aplicável
3. Considerações práticas importantes
4. Sugestões de consulta adicional quando apropriado

Mantenha a resposta estruturada e profissional.`;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `Você é um pesquisador jurídico especializado. Fornece informações precisas, citadas e relevantes sobre questões jurídicas.`,
      },
      { role: "user", content: searchPrompt },
    ];

    return this.createChatCompletion(messages, {
      temperature: 0.2,
      maxTokens: 1500,
    });
  }

  /**
   * Summarize legal text
   */
  async summarizeText(
    text: string,
    language: "pt" | "en" = "pt"
  ): Promise<ChatCompletionResponse> {
    const summaryPrompt = language === "pt"
      ? `Resuma o seguinte texto jurídico de forma clara e estruturada:

${text}

Forneça:
- Um resumo executivo de 2-3 parágrafos
- Pontos-chave principais
- Conclusões importantes`
      : `Summarize the following legal text in a clear and structured manner:

${text}

Provide:
- An executive summary of 2-3 paragraphs
- Main key points
- Important conclusions`;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: "You are an expert at summarizing legal documents clearly and concisely.",
      },
      { role: "user", content: summaryPrompt },
    ];

    return this.createChatCompletion(messages, {
      temperature: 0.3,
      maxTokens: 1000,
    });
  }

  /**
   * Extract information from text
   */
  async extractInfo(
    text: string,
    fields: string[],
    language: "pt" | "en" = "pt"
  ): Promise<ChatCompletionResponse> {
    const extractionPrompt = language === "pt"
      ? `Extraia as seguintes informações do texto abaixo:

Campos a extrair: ${fields.join(", ")}

Texto:
${text}

Forneça a informação em formato estruturado (JSON).`
      : `Extract the following information from the text below:

Fields to extract: ${fields.join(", ")}

Text:
${text}

Provide the information in structured format (JSON).`;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: language === "pt"
          ? "Você é especialista em extrair informações estruturadas de textos jurídicos."
          : "You are an expert at extracting structured information from legal texts.",
      },
      { role: "user", content: extractionPrompt },
    ];

    return this.createChatCompletion(messages, {
      temperature: 0.1,
      maxTokens: 1500,
    });
  }

  /**
   * Translate legal text
   */
  async translateLegalText(
    text: string,
    from: "pt" | "en",
    to: "pt" | "en"
  ): Promise<ChatCompletionResponse> {
    const translationPrompt = `Translate the following legal text from ${from.toUpperCase()} to ${to.toUpperCase()}, maintaining legal accuracy and terminology:

${text}

Important: Preserve legal terminology and ensure the translation is accurate for the target legal system.`;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: "You are a legal translator specializing in precise legal terminology and accurate translations.",
      },
      { role: "user", content: translationPrompt },
    ];

    return this.createChatCompletion(messages, {
      temperature: 0.2,
      maxTokens: 2000,
    });
  }

  /**
   * Check legal compliance
   */
  async checkCompliance(
    document: string,
    requirements: string,
    language: "pt" | "en" = "pt"
  ): Promise<ChatCompletionResponse> {
    const compliancePrompt = language === "pt"
      ? `Analise o seguinte documento em relação aos requisitos fornecidos:

REQUISITOS:
${requirements}

DOCUMENTO:
${document}

Forneça:
1. Análise de conformidade
2. Pontos não conformes, se houver
3. Sugestões de melhoria
4. Avaliação geral (Conforme / Parcialmente Conforme / Não Conforme)`
      : `Analyze the following document in relation to the provided requirements:

REQUIREMENTS:
${requirements}

DOCUMENT:
${document}

Provide:
1. Compliance analysis
2. Non-compliant points, if any
3. Improvement suggestions
4. Overall assessment (Compliant / Partially Compliant / Non-Compliant)`;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: language === "pt"
          ? "Você é um auditor jurídico especializado em verificação de conformidade legal."
          : "You are a legal auditor specialized in legal compliance verification.",
      },
      { role: "user", content: compliancePrompt },
    ];

    return this.createChatCompletion(messages, {
      temperature: 0.1,
      maxTokens: 2000,
    });
  }
}

// Export singleton instance for server-side use
export const openaiService = new OpenAIService();

// Export for custom instantiation
export default OpenAIService;
