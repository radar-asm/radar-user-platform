"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";


export interface History {
  id: number,
  createdAt: string,
  added: number,
  mutated: number,
  removed: number
}
export interface DeltaPageProps {
  history: History[]; // <--- Un array de hitos
}
export default function TopDeltaDashboardComponent({ history }: DeltaPageProps) {
  const formatter = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit" });
  // Adentro de tu componente:
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSelectTarget = (id: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("targetId", id.toString());
    router.push(`?${params.toString()}`, { scroll: false });
  };

  if (!history || history.length === 0) {
    return (
      <Card className="bg-zinc-950 border-zinc-800 w-full">
        <CardContent className="p-6 text-center text-xs text-zinc-500">
          ⚪ No historical delta data available.
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className="bg-zinc-950 border-zinc-800 w-full">
      <CardHeader>
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Hosts Behaviour Through Scans:
        </CardTitle>
      </CardHeader>

      {/* GRIDS RESPONSIVOS: 1 col en móvil, 2 en tablets, 3 en pantallas medianas, 4 en desktop */}
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {history?.map((e, index) => {
          const total = e.added + e.removed + e.mutated;
          const pctAdded = total > 0 ? (e.added / total) * 100 : 0;
          const pctRemoved = total > 0 ? (e.removed / total) * 100 : 0;
          const pctMutated = total > 0 ? (e.mutated / total) * 100 : 0;

          return (
            /* Quitamos el 'min-w-[200px]' rígido y dejamos 'w-full' para que el grid controle el ancho */
            <Card className="bg-zinc-900 rounded-xl border border-zinc-800 w-full cursor-pointer hover:bg-zinc-800" key={e.id || index} onClick={() => handleSelectTarget(e.id)}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-zinc-400">Scan #{e.id}</span>
                <span className="text-xs text-zinc-500">
                  {e.createdAt && formatter.format(new Date(e.createdAt))}
                </span>
              </CardHeader>

              <CardContent className="space-y-3">
                {/* LA BARRA VISUAL EXTRA RÁPIDA */}
                {total > 0 ? (
                  <div className="w-full h-2 rounded-full overflow-hidden flex bg-zinc-800">
                    <div style={{ width: `${pctAdded}%` }} className="bg-green-500 h-full" />
                    <div style={{ width: `${pctMutated}%` }} className="bg-amber-500 h-full" />
                    <div style={{ width: `${pctRemoved}%` }} className="bg-red-500 h-full" />
                  </div>
                ) : (
                  <div className="w-full h-2 rounded-full bg-zinc-800" />
                )}

                {/* Textos compactos informativos */}
                <div className="text-[10px] text-zinc-400 flex flex-wrap gap-2">
                  {e.added > 0 && <span>🟢 {e.added}/added</span>}
                  {e.mutated > 0 && <span>🟡 {e.mutated}/mutated</span>}
                  {e.removed > 0 && <span>🔴 {e.removed}/removed</span>}
                  {total === 0 && <span className="text-zinc-600">Stable</span>}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </CardContent>
    </Card>
  )
}

interface DeltaDetailItem {
  host: string;
  changeType: number;
  field: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}


export function DeltaDetails({ data }: { data: DeltaDetailItem[] }) {

  if (!data || data.length === 0) {

    return (
      <Card className="bg-zinc-950 border-zinc-800 mb-6">
        <CardContent className="p-6 text-center text-xs text-zinc-500">
          ⚪ No changes detected in this scan.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-zinc-950 border-zinc-800 mb-6">
      <CardHeader>
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Changes Detected in this Scan ({data.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.map((item: DeltaDetailItem, index: number) => (
          <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/60 gap-2">

            {/* Lado Izquierdo: Tipo de cambio + Host */}
            <div className="flex items-center gap-3">
              {item.changeType === 1 && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/20">🟢 NUEVO</span>}
              {item.changeType === 2 && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20">🔴 ELIMINADO</span>}
              {item.changeType === 3 && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">🟡 MUTACIÓN</span>}

              <span className="text-xs font-mono text-zinc-200">{item.host}</span>
            </div>

            {/* Lado Derecho: La explicación del cambio basada en los campos */}
            <div className="text-xs text-zinc-400 font-mono bg-zinc-950 px-3 py-1.5 rounded border border-zinc-900 min-w-[200px] text-right">
              {item.changeType === 3 ? (
                <>
                  <span className="text-zinc-500 mr-2">{item.field}:</span>
                  <span className="text-red-400 line-through mr-2">{item.oldValue}</span>
                  <span className="text-zinc-500 mr-2">──►</span>
                  <span className="text-green-400 font-bold">{item.newValue}</span>
                </>
              ) : item.changeType === 1 ? (
                <span className="text-green-500/80 text-[11px]">New Subdomain Discovered</span>
              ) : (
                <span className="text-red-500/80 text-[11px]">Offline</span>
              )}
            </div>

          </div>
        ))}
      </CardContent>
    </Card>
  );
}
