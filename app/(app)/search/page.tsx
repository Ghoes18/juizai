import { fetchResultados } from "@/lib/mock";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  ExternalLink, 
  Calendar,
  Scale,
  FileText,
  Sparkles
} from "lucide-react";

export default async function SearchPage() {
  const resultados = await fetchResultados();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Pesquisa Jurisprudencial</h1>
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" />
            IA Integrada
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Pesquise em milhares de acórdãos e decisões dos tribunais portugueses
        </p>
      </div>

      {/* Search Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Critérios de Pesquisa
          </CardTitle>
          <CardDescription>
            Use filtros para refinar os resultados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Palavras-chave, artigos..." 
                  className="pl-10"
                />
              </div>
              <div className="relative">
                <Scale className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Tribunal (ex: STJ, TRL...)" 
                  className="pl-10"
                />
              </div>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Ramo do Direito" 
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="gap-2">
                <Search className="h-4 w-4" />
                Pesquisar
              </Button>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filtros Avançados
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results Stats */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Foram encontrados <span className="font-semibold text-foreground">{resultados.length} resultados</span>
        </p>
        <Button variant="outline" size="sm">
          Ordenar por relevância
        </Button>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {resultados.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="mb-4 h-16 w-16 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold">Nenhum resultado encontrado</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Tente ajustar os seus critérios de pesquisa
              </p>
            </CardContent>
          </Card>
        ) : (
          resultados.map((resultado) => (
            <Card key={resultado.id} className="transition-all hover:shadow-md">
              <CardContent className="p-6">
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">{resultado.tribunal}</Badge>
                        <Badge variant="secondary">{resultado.ramo}</Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {new Date(resultado.data).toLocaleDateString("pt-PT")}
                        </div>
                      </div>
                    </div>
                    <a
                      href={resultado.link}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0"
                    >
                      <Button variant="ghost" size="sm" className="gap-2">
                        Abrir
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>

                  {/* Summary */}
                  <div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {resultado.sumario}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}


