import { notFound } from "next/navigation";
import { fetchDocumento } from "@/lib/mock";
import { Button } from "@/components/ui/button";

type Props = { params: { id: string } };

export default async function DocumentoDetalhePage({ params }: Props) {
  const doc = await fetchDocumento(params.id);
  if (!doc) return notFound();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{doc.titulo}</h1>
        <div className="flex gap-2">
          <Button variant="outline">Copiar</Button>
          <Button variant="outline">Exportar (PDF/A)</Button>
        </div>
      </div>
      <div className="min-h-80 rounded-md border p-4 text-sm">
        {doc.conteudo ?? "Conteúdo do documento (mock)."}
      </div>
    </div>
  );
}


