export type Documento = {
  id: string;
  titulo: string;
  tipo: "Petição" | "Contestação" | "Recurso" | "Outro";
  criadoEm: string; // ISO date
  conteudo?: string;
};

export type MensagemChat = {
  id: string;
  autor: "utilizador" | "assistente";
  texto: string;
  criadoEm: string; // ISO date
  /** Tipo de mensagem para UI (balões/badges) */
  tipo?: "analysis" | "websearch" | "info";
  /** Metadados opcionais (ex.: fontes de websearch) */
  metadata?: {
    sources?: Array<{
      title?: string;
      url?: string;
      snippet?: string;
    }>;
    /** Qualquer outro metadado específico do motor */
    [key: string]: unknown;
  };
};

export type ResultadoJurisprudencia = {
  id: string;
  tribunal: string;
  data: string;
  ramo: string;
  sumario: string;
  link: string;
};


