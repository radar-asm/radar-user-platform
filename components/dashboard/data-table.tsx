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
import { ArrowBigDownDashIcon, ArrowRight, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import Link from 'next/link';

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
      const statusColor = statusCode && statusCode < 400 ? "text-emerald-300 border-emerald-500/20 bg-emerald-500/10" : "text-red-300 border-red-500/20 bg-red-500/10";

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
          {badges.map((tech) => {
            // Limpia "Apache/2.4.6 (CentOS)" -> "Apache 2.4.6"
            const cleaned = tech
              .replace(/[\/\(\)]/g, ' ')
              .replace(/\b(CentOS|Ubuntu|Debian|RedHat|Linux)\b/gi, '')
              .replace(/\s+/g, ' ')
              .trim();
            const cveUrl = `https://nvd.nist.gov/vuln/search?keyword=${encodeURIComponent(cleaned)}&resultType=records`;

            return (
              <Badge
                key={tech}
                className="text-[10px] px-1.5 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-amber-400 transition-colors "
              >
                <a
                  href={cveUrl}
                  target="_blank"

                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowRight size={10} />{tech}
                </a>
              </Badge>
            );
          })}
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
export function DataTable({ data: initialData, loading }: { data: HostAsset[], loading: boolean }) {
  const [data, setData] = React.useState(() => initialData);
  const [searchTerm, setSearchTerm] = React.useState("");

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

  const filteredData = React.useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    if (!normalized) return data;
    return data.filter((item) => item.host.toLowerCase().includes(normalized));
  }, [data, searchTerm]);

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => filteredData?.map(({ host }) => host) || [],
    [filteredData],
  );
  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: (row) => row.host,
    getCoreRowModel: getCoreRowModel(),
  });


  return (
    <div className="w-full flex flex-col gap-4">
      <div className="py-2">
        <div className="relative max-w-lg w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar URL / host..."
            className="pl-10  bg-zinc-950 border border-zinc-800"
          />
        </div>
      </div>
      {loading && (
        <div className="absolute top-0 left-0 right-0 h-[2px] w-full bg-zinc-800 overflow-hidden z-20">
          <div className="h-full bg-[#deff9a] animate-[scan_1.5s_ease-in-out_infinite]" />
        </div>
      )}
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
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-zinc-500 w-full"
                  >
                    No active targets in execution trace.
                  </TableCell>
                </TableRow>
              )
              }
            </TableBody>
          </Table>
        </DndContext>
      </div>
    </div>
  );
}

