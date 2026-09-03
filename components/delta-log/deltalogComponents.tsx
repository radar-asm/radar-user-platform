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
  const formatter = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit", year: "2-digit" });
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("targetId") ? parseInt(searchParams.get("targetId") as string) : null;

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
            <Card
              className={`bg-zinc-900 rounded-xl border border-zinc-800 w-full cursor-pointer hover:bg-zinc-800 transition-colors ${selectedId === e.id ? 'bg-green-500/10 border-green-500/30' : ''
                }`}
              key={e.id || index}
              onClick={() => handleSelectTarget(e.id)}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-green-400">Scan: {e.id}</span>
                <span className="text-xs text-zinc-400">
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
                  <div className="w-full h-2 rounded-full bg-zinc-700" />
                )}

                {/* Textos compactos informativos */}
                <div className="text-[10px] text-zinc-400 flex flex-wrap gap-2">
                  {e.added > 0 && <span>🟢 {e.added}/added</span>}
                  {e.mutated > 0 && <span>🟡 {e.mutated}/mutated</span>}
                  {e.removed > 0 && <span>🔴 {e.removed}/removed</span>}
                  {total === 0 && <span className="text-zinc-600">No Changes</span>}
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
          HOSTS DETECTED CHANGES:
        </CardTitle>
      </CardHeader>
      <CardContent className="">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto">
          {data.map((item: DeltaDetailItem, index: number) => (
            <div key={index} className="flex items-center justify-between p-2.5 rounded bg-zinc-900/40 border border-zinc-800/50 gap-2 text-xs font-mono">
              <div className="flex items-center gap-2 truncate">
                {/* Badge pequeño */}
                {item.changeType === 1 && <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" title="Nuevo" />}
                {item.changeType === 2 && <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" title="Eliminado" />}
                {item.changeType === 3 && <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" title="Mutación" />}

                <span className="text-zinc-200 truncate">{item.host}</span>
              </div>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider ">
                {item.changeType === 1 ? 'Discovered' : item.changeType === 2 ? 'Offline' : 'Modified'}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
