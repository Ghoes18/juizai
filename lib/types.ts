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
};

export type ResultadoJurisprudencia = {
  id: string;
  tribunal: string;
  data: string;
  ramo: string;
  sumario: string;
  link: string;
};


