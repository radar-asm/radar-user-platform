import { DeltaDetailItem } from '@/app/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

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