import { Search } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";
import { Input } from "./input";
import { Skeleton } from "./skeleton";
import { Table, TableBody, TableCell, TableRow } from "./table";

function DeltaLogChartSkeleton() {
  return (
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
        <div
          className="h-[280px] w-full"
          role="img"
          aria-label="Chart of discovered, modified, and removed hosts by scan"
        >
          <Skeleton className="m-auto flex h-full w-full flex-col justify-center text-center">
            loading...
          </Skeleton>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-zinc-800 pt-3 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-none bg-green-500" />
            Discovered
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-none bg-amber-500" />
            Modified
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-none bg-red-500" />
            Removed
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function DeltaLogHostsSkeleton() {
  return (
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
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="mb-4 flex h-10 w-full flex-col" />
        ))}
      </CardContent>
    </Card>
  );
}

function DeltaLogFiltersSkeleton() {
  return (
    <div className="flex flex-wrap items-center gap-2 py-2">
      <div className="relative w-full sm:w-64">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
        <Input
          disabled
          placeholder="Search URL / host / IP..."
          className="h-9 border border-zinc-800 bg-zinc-950 pl-9 text-xs text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-zinc-700"
        />
      </div>
      <select className="h-9 cursor-pointer rounded-none border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-300 focus:border-zinc-700 focus:outline-none">
        <option value="ALL">Status: All</option>
        <option>loading ..</option>
      </select>
      <select
        disabled
        className="h-9 cursor-pointer rounded-none border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-300 focus:border-zinc-700 focus:outline-none"
      >
        <option value="ALL">Ports: All</option>
        <option>All</option>
      </select>
      <select
        disabled
        className="h-9 max-w-[140px] cursor-pointer truncate rounded-none border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-300 focus:border-zinc-700 focus:outline-none"
      >
        <option value="ALL">Tech: All</option>
        loading...
      </select>
      <select
        disabled
        className="h-9 max-w-[180px] cursor-pointer truncate rounded-none border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-300 focus:border-zinc-700 focus:outline-none"
      >
        <option value="ALL">ASN: All</option>
        <option>loading..</option>
      </select>
      <button
        disabled
        className="flex h-9 cursor-pointer items-center gap-1.5 rounded-none border border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-400"
      >
        Flat View
      </button>
      <button
        disabled
        className="flex h-9 cursor-pointer items-center gap-1 border border-dashed border-zinc-800 px-2 text-xs text-zinc-400"
      >
        Reset
      </button>
      <div className="ml-auto font-mono text-xs text-zinc-500">
        Showing .. of .. targets
      </div>
    </div>
  );
}

function DeltaLogTableSkeleton() {
  return (
    <Table className="w-full">
      <TableBody className="border-zinc-800">
        <TableRow>
          <TableCell className="px-4 py-2.5">
            <div className="h-4 w-32 animate-pulse rounded bg-zinc-800" />
          </TableCell>
          <TableCell className="px-4 py-2.5">
            <div className="h-4 w-22 animate-pulse rounded bg-zinc-800" />
          </TableCell>
          <TableCell className="px-4 py-2.5">
            <div className="h-4 w-40 animate-pulse rounded bg-zinc-800" />
          </TableCell>
          <TableCell className="px-4 py-2.5">
            <div className="h-4 w-30 animate-pulse rounded bg-zinc-800" />
          </TableCell>
          <TableCell className="px-4 py-2.5">
            <div className="h-4 w-10 animate-pulse rounded bg-zinc-800" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export function DeltaLogSkeleton() {
  return (
    <div>
      <DeltaLogChartSkeleton />
      <DeltaLogHostsSkeleton />
      <DeltaLogFiltersSkeleton />
      <DeltaLogTableSkeleton />
    </div>
  );
}
