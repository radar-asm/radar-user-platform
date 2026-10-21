import { Search, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Skeleton } from './skeleton';
import { Input } from './input';
import { Table, TableBody, TableCell, TableRow } from './table';

export function DeltaLogSkeleton() {
    return (
        <div>
            <Card className="w-full border-zinc-800 bg-zinc-950">
                <CardHeader className="gap-1">
                    <CardTitle className="text-sm font-semibold text-zinc-100">
                        Changes by Scan
                    </CardTitle>
                    <CardDescription className="text-xs text-zinc-500">
                        Select a scan to view its changed hosts.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="h-[280px] w-full" role="img" aria-label="Chart of discovered, modified, and removed hosts by scan">
                        <Skeleton className='flex h-full w-full flex-col m-auto text-center justify-center' >
                            loading...
                        </Skeleton>
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-zinc-800 pt-3 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-2"><span className="size-2 rounded-none bg-green-500" />Discovered</span>
                        <span className="inline-flex items-center gap-2"><span className="size-2 rounded-none bg-amber-500" />Modified</span>
                        <span className="inline-flex items-center gap-2"><span className="size-2 rounded-none bg-red-500" />Removed</span>
                    </div>
                </CardContent>
            </Card>

            <Card className="mb-6 border-zinc-800 bg-zinc-950 text-zinc-300">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-sm font-semibold text-zinc-100">
                            Hosts Detected Changes
                        </CardTitle>
                        <CardDescription className="mt-1 text-xs text-zinc-500">
                            Expand a host to inspect the previous and current values.
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <Skeleton className='flex h-10 w-full flex-col mb-4' />
                    <Skeleton className='flex h-10 w-full flex-col mb-4' />
                    <Skeleton className='flex h-10 w-full flex-col mb-4' />
                    <Skeleton className='flex h-10 w-full flex-col mb-4' />
                    <Skeleton className='flex h-10 w-full flex-col mb-4' />

                </CardContent>
            </Card>
            <div className="flex flex-wrap items-center gap-2 py-2">
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 h-4 w-4" />
                    <Input
                        disabled
                        placeholder="Search URL / host / IP..."
                        className="pl-9 h-9 text-xs bg-zinc-950 border border-zinc-800 text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-zinc-700"
                    />
                </div>
                <select
                    className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 cursor-pointer"
                >
                    <option value="ALL">Status: All</option>
                    <option >
                        loading ..
                    </option>
                </select>
                <select
                    disabled
                    className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 cursor-pointer"
                >
                    <option value="ALL">Ports: All</option>
                    <option >
                        All
                    </option>
                </select>
                <select
                    disabled
                    className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 max-w-[140px] truncate cursor-pointer"
                >
                    <option value="ALL">Tech: All</option>
                    loading...
                </select>
                <select
                    disabled
                    className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 max-w-[180px] truncate cursor-pointer"
                >
                    <option value="ALL">ASN: All</option>
                    <option >
                        loading..
                    </option>
                </select>
                <button
                    disabled
                    className="h-9 px-2.5 text-xs flex items-center gap-1.5 border rounded-none  cursor-pointer bg-zinc-950 border-zinc-800 text-zinc-400"
                >
                    "Flat View"
                </button>
                <button
                    disabled
                    className="h-9 px-2 text-xs flex items-center gap-1 text-zinc-400  border border-dashed border-zinc-800 rounded-none  cursor-pointer"
                >
                    Reset
                </button>
                <div className="text-xs text-zinc-500 font-mono ml-auto">
                    Showing .. of .. targets
                </div>
            </div>
            <Table className="w-full ">
                <TableBody className="border-zinc-800">
                    <TableRow>
                        <TableCell className="py-2.5 px-4">
                            <div className="h-4 w-32 bg-zinc-800 rounded animate-pulse" />
                        </TableCell>
                        <TableCell className="py-2.5 px-4">
                            <div className="h-4 w-22 bg-zinc-800 rounded animate-pulse" />
                        </TableCell>
                        <TableCell className="py-2.5 px-4">
                            <div className="h-4 w-40 bg-zinc-800 rounded animate-pulse" />
                        </TableCell>
                        <TableCell className="py-2.5 px-4">
                            <div className="h-4 w-30 bg-zinc-800 rounded animate-pulse" />
                        </TableCell>
                        <TableCell className="py-2.5 px-4">
                            <div className="h-4 w-10 bg-zinc-800 rounded animate-pulse" />
                        </TableCell>
                    </TableRow>
                </TableBody></Table>
        </div>)
}