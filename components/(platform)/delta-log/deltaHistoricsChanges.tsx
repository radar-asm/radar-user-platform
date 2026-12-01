import type { DeltaDetailItem } from '@/lib/delta/contracts';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface HostChange { oldValue: string | null; newValue: string | null }
interface GroupedHost {
    host: string;
    changeType: DeltaDetailItem['changeType'];
    createdAt: string;
    changes: Record<string, HostChange>;
}

function groupHostChanges(data: DeltaDetailItem[]): GroupedHost[] {
    return Object.values(
        data.reduce<Record<string, GroupedHost>>((acc, current) => {
            let entry = acc[current.host];
            if (!entry) {
                entry = {
                    host: current.host,
                    changeType: current.changeType,
                    createdAt: current.createdAt,
                    changes: {},
                };
                acc[current.host] = entry;
            }

            entry.changes[current.field ?? "Unknown field"] = {
                oldValue: current.oldValue,
                newValue: current.newValue,
            };
            return acc;
        }, {})
    );
}

function HostChangesTable({ changes }: { changes: Record<string, HostChange> }) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-white overflow-hidden shadow-2xs">
            <Table>
                <TableHeader>
                    <TableRow className="border-slate-200 bg-slate-50/80 hover:bg-transparent">
                        <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-4">Field</TableHead>
                        <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-4">Previous value</TableHead>
                        <TableHead className="h-9 text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-4">Current value</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                    {Object.entries(changes).map(([field, values]) => (
                        <TableRow key={field} className="border-slate-100 hover:bg-slate-50/50">
                            <TableCell className="font-sans text-xs font-medium text-slate-600 px-4 py-2.5">{field}</TableCell>
                            <TableCell className="max-w-64 break-all font-mono text-xs text-rose-600 bg-rose-50/30 px-4 py-2.5">
                                {values.oldValue ?? '—'}
                            </TableCell>
                            <TableCell className="max-w-64 break-all font-mono text-xs text-emerald-700 bg-emerald-50/30 px-4 py-2.5">
                                {values.newValue ?? '—'}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

function GroupedHostEntry({ item }: { item: GroupedHost }) {
    if (item.changeType === 1) {
        return (
            <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 border border-slate-200/80 bg-slate-50/50 rounded-xl">
                <span className="size-2 shrink-0 rounded-full bg-emerald-500" />
                <span className="truncate font-sans text-xs font-semibold text-slate-800">{item.host}</span>
                <Badge className="ml-auto shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold font-sans px-2 py-0.5 rounded-lg shadow-2xs">
                    New Asset
                </Badge>
            </div>
        );
    }

    const style = item.changeType === 2 ? 'bg-rose-500' : 'bg-amber-500';
    return (
        <AccordionItem value={item.host} className="border border-slate-200/80 rounded-xl px-3 bg-slate-50/50 data-[state=open]:bg-white transition-colors">
            <AccordionTrigger className="py-3 hover:no-underline cursor-pointer">
                <span className="flex min-w-0 flex-1 items-center gap-3">
                    <span className={`size-2 shrink-0 rounded-full ${style}`} />
                    <span className="truncate font-sans text-xs font-semibold text-slate-800">{item.host}</span>
                    <span className="ml-auto shrink-0 text-[11px] text-slate-400 font-medium pr-2">
                        {Object.keys(item.changes).length} fields changed
                    </span>
                </span>
            </AccordionTrigger>
            <AccordionContent className="pb-3 pt-1">
                <HostChangesTable changes={item.changes} />
            </AccordionContent>
        </AccordionItem>
    );
}

export function DeltaDetails({ data }: { data: DeltaDetailItem[] }) {
    const groupedHosts = groupHostChanges(data);

    return (
        <Card className="mb-6 border border-slate-200/80 bg-white text-slate-700 rounded-2xl shadow-sm font-sans">
            <CardHeader className="flex flex-row items-center justify-between gap-4 pt-5 px-6">
                <div>
                    <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700 font-sans">
                        Hosts Detected Changes ({groupedHosts.length})
                    </CardTitle>
                    <CardDescription className="mt-1 text-xs text-slate-500 font-sans">
                        Expand a host to inspect the previous and current values.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="px-6 pb-6 pt-2">
                <Accordion type="multiple" className="max-h-[400px] overflow-y-auto pr-2 space-y-2">
                    {groupedHosts.map((item) => (
                        <GroupedHostEntry key={item.host} item={item} />
                    ))}
                </Accordion>
            </CardContent>
        </Card>
    );
}