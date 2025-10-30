import { Documento, MensagemChat, ResultadoJurisprudencia } from "@/lib/types";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const documentosMock: Documento[] = [
  { id: "1", titulo: "Petição - Processo 123/25", tipo: "Petição", criadoEm: new Date().toISOString() },
  { id: "2", titulo: "Contestação - Processo 456/25", tipo: "Contestação", criadoEm: new Date().toISOString() },
];

export const chatMock: MensagemChat[] = [
  {
    id: "m1",
    autor: "assistente",
    texto: "Olá! Como posso ajudar?",
    criadoEm: new Date().toISOString(),
    tipo: "info",
  },
];

export const resultadosMock: ResultadoJurisprudencia[] = [
  {
    id: "r1",
    tribunal: "STJ",
    data: new Date().toISOString(),
    ramo: "Civil",
    sumario: "Sumário exemplo de acórdão relevante.",
    link: "https://www.dgsi.pt/",
  },
];

export async function fetchDocumentos(): Promise<Documento[]> {
  await delay(300);
  return documentosMock;
}

export async function fetchDocumento(id: string): Promise<Documento | undefined> {
  await delay(200);
  return documentosMock.find((d) => d.id === id);
}

export async function fetchChat(): Promise<MensagemChat[]> {
  await delay(200);
  return chatMock;
}

export async function fetchResultados(): Promise<ResultadoJurisprudencia[]> {
  await delay(300);
  return resultadosMock;
}


