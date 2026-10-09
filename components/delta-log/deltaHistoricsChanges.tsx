import React from 'react';
// import { useState } from 'react';
import { DeltaDetailItem } from '@/app/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
// import { Input } from '../ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';

type HostChange = { oldValue: string | null; newValue: string | null };
type GroupedHost = {
    host: string;
    changeType: DeltaDetailItem['changeType'];
    createdAt: string;
    changes: Record<string, HostChange>;
};


// el eliminado tambien deberia aparecer como el agregado
export function DeltaDetails({ data }: { data: DeltaDetailItem[] }) {
    // const [filter, setFilter] = useState('');

    const groupedHosts = Object.values(
        data.reduce<Record<string, GroupedHost>>((acc, curr) => {
            const { host, changeType, field, oldValue, newValue, createdAt } = curr;

            if (!acc[host]) {
                acc[host] = {
                    host,
                    changeType, // Asumiendo que el tipo de cambio general es uniforme por scan
                    createdAt,
                    changes: {}
                };
            }

            // Unificamos las propiedades que cambiaron en un solo objeto de atributos
            acc[host].changes[field ?? "Unknown field"] = { oldValue, newValue };

            return acc;
        }, {})
    );

    // const filteredHosts = groupedHosts.filter((item) =>
    //     item.host.toLowerCase().includes(filter.trim().toLowerCase())
    // );

    return (
        <Card className="mb-6 border-zinc-800 bg-zinc-950 text-zinc-300">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                    <CardTitle className="text-sm font-semibold text-zinc-100">
                        Hosts Detected Changes ({groupedHosts.length})
                    </CardTitle>
                    <CardDescription className="mt-1 text-xs text-zinc-500">
                        Expand a host to inspect the previous and current values.
                    </CardDescription>
                </div>
                {/* <Input
                    type="search"
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    placeholder="Filter hosts..."
                    aria-label="Filter changed hosts"
                    className="h-8 max-w-56 border-zinc-800 bg-zinc-900 text-xs"
                /> */}
            </CardHeader>
            <CardContent>
                {/* {filteredHosts.length > 0 ? ( */}
                <Accordion type="multiple" className="max-h-[400px] overflow-y-auto pr-2">
                    {groupedHosts.map((item) => {
                        const style = item.changeType === 2 ? 'bg-red-500' : 'bg-amber-500';

                        return (
                            <React.Fragment key={item.host}>
                                {item.changeType !== 1 ? (
                                    <AccordionItem value={item.host}>
                                        <AccordionTrigger className="px-2 hover:bg-zinc-900/40 hover:no-underline">
                                            <span className="flex min-w-0 flex-1 items-center gap-3">
                                                <span className={`size-2 shrink-0 rounded-full ${style}`} />
                                                <span className="truncate font-mono text-xs text-zinc-100">{item.host}</span>

                                                <span className="ml-auto shrink-0 text-[11px] text-zinc-500">
                                                    {Object.keys(item.changes).length} fields changed
                                                </span>
                                            </span>
                                        </AccordionTrigger>
                                        <AccordionContent className="px-2">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="border-zinc-800 hover:bg-transparent">
                                                        <TableHead className="h-8 text-[10px] uppercase text-zinc-500">Field</TableHead>
                                                        <TableHead className="h-8 text-[10px] uppercase text-zinc-500">Previous value</TableHead>
                                                        <TableHead className="h-8 text-[10px] uppercase text-zinc-500">Current value</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {Object.entries(item.changes).map(([field, values]) => (
                                                        <TableRow key={field} className="border-zinc-800/70">
                                                            <TableCell className="font-mono text-xs text-zinc-400">{field}</TableCell>
                                                            <TableCell className="max-w-64 break-all font-mono text-xs text-red-300/80">
                                                                {values.oldValue ?? '—'}
                                                            </TableCell>
                                                            <TableCell className="max-w-64 break-all font-mono text-xs text-emerald-300">
                                                                {values.newValue ?? '—'}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </AccordionContent>
                                    </AccordionItem>
                                ) : (
                                    <span className="flex min-w-0 flex-1 items-center gap-3 px-2 py-3 border-y border-zinc-900/90">
                                        <span className="size-2 shrink-0 rounded-full bg-green-500" />
                                        <span className="truncate font-mono text-xs text-zinc-100 " >{item.host}</span>
                                        <Badge className="ml-auto shrink-0 bg-green-500 text-[11px] text-black">
                                            New
                                        </Badge>
                                    </span>
                                )}
                            </React.Fragment>
                        );
                    })}
                </Accordion>
                {/* ) : (
                    <p className="py-8 text-center text-sm text-zinc-500">
                        {groupedHosts.length === 0 ? 'No host changes for this scan.' : 'No hosts match your filter.'}
                    </p> */}
                {/* )} */}
            </CardContent>
        </Card>
    );
}
