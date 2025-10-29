/**
 * Client-side OpenAI Service
 * Wrapper for the OpenAI service that makes calls through API routes
 */

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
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

export class OpenAIClient {
  private baseURL: string;

  constructor(baseURL: string = "/api/openai") {
    this.baseURL = baseURL;
  }

  /**
   * Make an API call to the OpenAI endpoint
   */
  private async makeAPICall(
    endpoint: string,
    payload: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("OpenAI Client API call failed:", error);
      throw error;
    }
  }

  /**
   * Create a chat completion
   */
  async createChatCompletion(
    messages: ChatMessage[],
    options: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
    } = {}
  ) {
    return this.makeAPICall("/completion", {
      messages,
      ...options,
    });
  }

  /**
   * Generate a legal document
   */
  async generateLegalDocument(options: DocumentGenerationOptions) {
    return this.makeAPICall("/generate-document", options);
  }

  /**
   * Get legal chat assistance
   */
  async getLegalChat(
    userMessages: Array<{ role: "user" | "assistant"; content: string }>,
    language: "pt" | "en" = "pt"
  ) {
    return this.makeAPICall("/legal-chat", {
      messages: userMessages,
      language,
    });
  }

  /**
   * Search legal information
   */
  async searchLegalInfo(
    query: string,
    options: Omit<LegalSearchOptions, "query"> = {}
  ) {
    return this.makeAPICall("/search", {
      query,
      ...options,
    });
  }

  /**
   * Summarize text
   */
  async summarizeText(text: string, language: "pt" | "en" = "pt") {
    return this.makeAPICall("/summarize", {
      text,
      language,
    });
  }

  /**
   * Extract information from text
   */
  async extractInfo(text: string, fields: string[], language: "pt" | "en" = "pt") {
    return this.makeAPICall("/extract", {
      text,
      fields,
      language,
    });
  }

  /**
   * Translate legal text
   */
  async translateLegalText(
    text: string,
    from: "pt" | "en",
    to: "pt" | "en"
  ) {
    return this.makeAPICall("/translate", {
      text,
      from,
      to,
    });
  }

  /**
   * Check legal compliance
   */
  async checkCompliance(
    document: string,
    requirements: string,
    language: "pt" | "en" = "pt"
  ) {
    return this.makeAPICall("/compliance", {
      document,
      requirements,
      language,
    });
  }
}

// Export singleton instance
export const openaiClient = new OpenAIClient();

export default OpenAIClient;
