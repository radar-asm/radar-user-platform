"use client";
import * as React from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type Row,
} from "@tanstack/react-table";
import { ShieldCheck, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HostAsset } from "./utils";
import TableCellViewer from "../drawer/drawer";

const cloudProviders = [
  "cloudflare",
  "akamai",
  "fastly",
  "aws",
  "amazon",
  "google",
  "gcp",
  "azure",
  "microsoft",
  "digitalocean",
  "linode",
  "ovh",
  "hetzner",
];

const statusLabels: Record<number, string> = {
  100: "Continue",
  101: "Switching Protocols",
  102: "Processing",
  200: "OK",
  201: "Created",
  202: "Accepted",
  204: "No Content",
  301: "Moved Permanently",
  302: "Found",
  303: "See Other",
  304: "Not Modified",
  307: "Temporary Redirect",
  308: "Permanent Redirect",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  408: "Request Timeout",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

const getHttpIntel = (item: HostAsset) => {
  const intel = Array.isArray(item.http_intel) ? item.http_intel[0] : item.http_intel;
  return intel || null;
};

const getStatusText = (status?: number | null) => {
  if (!status) return "No Response";
  return statusLabels[status] || "Unknown";
};

const getCloudProvider = (item: HostAsset) => {
  const intel = getHttpIntel(item);
  const haystack = [item.webserver, intel?.server, intel?.poweredBy]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  for (const provider of cloudProviders) {
    if (haystack.includes(provider)) {
      return provider.charAt(0).toUpperCase() + provider.slice(1);
    }
  }

  return null;
};

const getWebTechBadges = (item: HostAsset) => {
  const intel = getHttpIntel(item);
  const items = new Set<string>();

  if (item.webserver) items.add(item.webserver);
  if (intel?.server) items.add(intel.server);
  if (intel?.poweredBy) items.add(intel.poweredBy);

  return Array.from(items).filter(Boolean);
};

const columns: ColumnDef<HostAsset>[] = [
  {
    accessorKey: "host",
    header: "Asset Target",
    cell: ({ row }) => {
      const httpIntel = getHttpIntel(row.original);
      const statusCode = httpIntel?.status;
      const statusText = getStatusText(statusCode);
      const statusColor = statusCode && statusCode < 400 ? "text-emerald-300 border-emerald-500/20 bg-emerald-500/10" : "text-amber-300 border-amber-500/20 bg-amber-500/10";

      return (
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <TableCellViewer item={row.original} />
            <Badge className={`text-[10px] uppercase px-1.5 py-0.5 border ${statusCode ? statusColor : "text-zinc-400 border-zinc-700 bg-zinc-900/60"}`}>
              {statusCode ? `${statusCode} ${statusText}` : "No HTTP"}
            </Badge>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "ip",
    header: "IP Address",
    cell: ({ row }) => {
      const provider = getCloudProvider(row.original);
      return (
        <div className="flex flex-col gap-1 text-xs">
          <span className="font-mono text-xs text-zinc-300">{row.original.ip || "—"}</span>
          {provider ? (
            <Badge className="text-[10px] uppercase px-1.5 py-0.5 border border-sky-500/20 bg-sky-500/10 text-sky-300">
              {provider}
            </Badge>
          ) : null}
        </div>
      );
    },
  },
  {
    accessorKey: "webserver",
    header: "Web Tech / Stack",
    cell: ({ row }) => {
      const badges = getWebTechBadges(row.original);
      if (!badges.length) {
        return <span className="text-zinc-500 text-xs">Unknown stack</span>;
      }
      return (
        <div className="flex flex-wrap gap-1 max-w-[220px]">
          {badges.map((tech) => (
            <Badge key={tech} className="text-[10px] px-1.5 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-300">
              {tech}
            </Badge>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: "open_ports",
    header: "Open Ports",
    cell: ({ row }) => {
      const ports = row.original.open_ports || [];
      if (ports.length === 0)
        return <span className="text-zinc-600 text-xs">—</span>;
      const display = ports.slice(0, 4);
      const remaining = ports.length - display.length;
      return (
        <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
          {display.map((p) => (
            <Badge key={p.port} className="font-mono text-[10px] border border-zinc-800 bg-zinc-900 text-zinc-300 px-1.5 py-0.5 rounded">
              {p.port}
            </Badge>
          ))}
          {remaining > 0 && (
            <Badge className="text-[10px] border border-zinc-700 bg-zinc-900 text-zinc-500 px-1.5 py-0.5 rounded">
              +{remaining}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "priority",
    header: "Risk Priority",
    cell: ({ row }) => {
      const priority = Number(row.original.priority);
      const label = priority >= 2 ? "HIGH" : priority === 1 ? "MED" : "LOW";
      const colorClass = priority >= 2 ? "text-red-400" : priority === 1 ? "text-amber-300" : "text-zinc-500";
      return (
        <span className={`font-mono font-bold text-xs ${colorClass}`}>{label}</span>
      );
    },
  },
];













function InfoRow({ row }: { row: Row<HostAsset> }) {

  return (
    <TableRow className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-50 border-zinc-800/60 hover:bg-zinc-900/40 transition-colors">
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="py-3 px-4">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

// 3. COMPONENTE PRINCIPAL DATA TABLE
export function DataTable({ data: initialData, loading }: { data: HostAsset[]; loading: boolean }) {
  const [data, setData] = React.useState(() => initialData);

  const sortableId = React.useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  // Sincronizar el estado interno de la tabla si el SSE actualiza el padre
  React.useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data?.map(({ host }) => host) || [],
    [data],
  );
  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.host,
    getCoreRowModel: getCoreRowModel(),
  });


  return (
    <div className="w-full flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-md">
        <DndContext
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          sensors={sensors}
          id={sortableId}
        >
          <Table>
            <TableHeader className="bg-zinc-900/40 border-zinc-800">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-zinc-800 hover:bg-transparent"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="text-zinc-400 font-medium h-10 px-4"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="border-zinc-800">
              {table?.getRowModel().rows?.length ? (
                <SortableContext
                  items={dataIds}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map((row) => (
                    <InfoRow key={row.id} row={row} />
                  ))}
                </SortableContext>
              ) : (
                loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-zinc-500"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <svg
                          className="animate-spin h-5 w-5 text-zinc-500"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        <span className="text-zinc-500">Loading...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-zinc-500"
                    >
                      No active targets in execution trace.
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>
    </div>
  );
}

