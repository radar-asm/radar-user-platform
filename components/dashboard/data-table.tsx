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
  getGroupedRowModel,
  getExpandedRowModel,
  useReactTable,
  type ColumnDef,
  type Row,
  type GroupingState,
} from "@tanstack/react-table";
import { ArrowRight, Search, X, ChevronDown, ChevronRight, Layers, List } from "lucide-react";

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
import { TooltipContent, TooltipProvider, TooltipTrigger, Tooltip } from "../ui/tooltip";
import { HTTP_STATUS_DICTIONARY } from '@/lib/utils';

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

const getHttpIntel = (item: HostAsset) => {
  const intel = Array.isArray(item.http_intel) ? item.http_intel[0] : item.http_intel;
  return intel || null;
};

const getStatusText = (status?: number | null) => {
  if (!status) return { label: "No Response", info: "No HTTP response detected." };
  return HTTP_STATUS_DICTIONARY[status] || { label: "Unknown", info: `Status code ${status}` };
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
      // SI LA FILA ES UN NODO GRUPO (IP PADRE)
      if (row.getIsGrouped()) {
        return (
          <div className="flex items-center gap-2">
            <button
              onClick={row.getToggleExpandedHandler()}
              className="flex items-center gap-2 font-mono text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              {row.getIsExpanded() ? (
                <ChevronDown className="h-4 w-4 text-amber-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-amber-400" />
              )}
              <span>IP: {row.groupingValue ? String(row.groupingValue) : "Unassigned / No IP"}</span>
            </button>
            <Badge className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              {row.subRows.length} subdomains
            </Badge>
          </div>
        );
      }

      // SI ES UNA FILA HOJA O SUB-FILA
      const httpIntel = getHttpIntel(row.original);
      const statusCode = httpIntel?.status;
      const statusText = getStatusText(statusCode);

      return (
        <div className={`flex flex-col gap-1 ${row.depth > 0 ? "pl-6" : "pl-0"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <TableCellViewer item={row.original} />
            {statusCode ? (
              <TooltipProvider delayDuration={100}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-help font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200">
                      {statusCode}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="bg-zinc-950 border-zinc-800 text-zinc-300 text-xs max-w-[220px] p-2 flex flex-col">
                    <p className="font-semibold text-amber-400 mb-0.5">{statusCode} — {statusText.label}</p>
                    <p className="text-[11px] text-zinc-400 leading-tight">{statusText.info}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : null}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "ip",
    header: "IP Address",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;

      const provider = getCloudProvider(row.original);
      return (
        <div className="flex flex-col gap-1 text-xs">
          <span className="font-mono text-xs text-zinc-300">{row.original.ip || "—"}</span>
          {provider ? (
            <Badge className="text-[10px] uppercase px-1.5 py-0.5 border border-sky-500/20 bg-sky-500/10 text-sky-300 w-fit">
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
      if (row.getIsGrouped()) return null;

      const badges = getWebTechBadges(row.original);
      if (!badges.length) return <span className="text-zinc-500 text-xs">Unknown stack</span>;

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
              <TooltipProvider delayDuration={100} key={cveUrl}>
                <Badge
                  key={tech}
                  className="text-[10px] px-1.5 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-amber-400 transition-colors "
                >
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={cveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowRight size={10} />{tech}
                      </a>
                    </TooltipTrigger>
                    <TooltipContent className="bg-zinc-950 border-zinc-800 text-zinc-300 text-xs max-w-[220px] p-2 flex flex-col">
                      Click for CVE Information
                    </TooltipContent>
                  </Tooltip>
                </Badge>
              </TooltipProvider>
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
      if (row.getIsGrouped()) return null;

      const ports = row.original.open_ports || [];
      if (ports.length === 0) return <span className="text-zinc-600 text-xs">—</span>;
      return (
        <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
          {ports.slice(0, 4).map((p) => (
          
            <Badge key={p.port} className="font-mono text-[10px] border border-zinc-800 bg-zinc-900 text-zinc-300 px-1.5 py-0.5 rounded">
              {p.port}
            </Badge>
             
          ))}
         {ports.length>4&&  <Badge className="font-mono text-[10px] border border-zinc-800 bg-black border-yellow-500  text-zinc-300 px-1.5 py-0.5 rounded">
            From  {ports.length}
            </Badge>}
        </div>
      );
    },
  },
  {
    accessorKey: "priority",
    header: "Risk Priority",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;

      const priority = Number(row.original.priority);
      const label = priority >= 2 ? "HIGH" : priority === 1 ? "MED" : "LOW";
      const colorClass = priority >= 2 ? "text-red-400" : priority === 1 ? "text-amber-300" : "text-zinc-500";
      return <span className={`font-mono font-bold text-xs ${colorClass}`}>{label}</span>;
    },
  },
];

function InfoRow({ row }: { row: Row<HostAsset> }) {
  const isGroup = row.getIsGrouped();

  return (
    <TableRow
      className={`border-zinc-800/60 transition-colors ${isGroup
        ? "bg-zinc-900/80 hover:bg-zinc-900 font-semibold"
        : row.depth > 0
          ? "bg-zinc-950/60 hover:bg-zinc-900/30"
          : "hover:bg-zinc-900/40"
        }`}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="py-2.5 px-4">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

export function DataTable({ data: initialData, loading }: { data: HostAsset[], loading: boolean }) {
  const [data, setData] = React.useState(() => initialData);

  // Estados para Filtros
  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("ALL");
  const [selectedPort, setSelectedPort] = React.useState<string>("ALL");
  const [selectedTech, setSelectedTech] = React.useState<string>("ALL");
  const [selectedAsn, setSelectedAsn] = React.useState<string>("ALL");
  console.log(data)
  // Estado de Agrupamiento por IP
  const [grouping, setGrouping] = React.useState<GroupingState>([]);

  const sortableId = React.useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  React.useEffect(() => {
    setData(initialData);
  }, [initialData]);

  // DERIVAR OPCIONES DINÁMICAS BASADAS EN LOS DATOS RECIENTES
  const dynamicFilterOptions = React.useMemo(() => {
    const statuses = new Set<number>();
    const ports = new Set<number>();
    const techs = new Set<string>();
    const asns = new Set<string>();

    data.forEach((item) => {
      const status = getHttpIntel(item)?.status;
      if (status) statuses.add(status);

      item.open_ports?.forEach((p) => {
        if (p.port) ports.add(p.port);
      });

      const badges = getWebTechBadges(item);
      badges.forEach((b) => techs.add(b));

      if (item.asn?.trim()) asns.add(item.asn.trim());
    });

    return {
      statuses: Array.from(statuses).sort((a, b) => a - b),
      ports: Array.from(ports).sort((a, b) => a - b),
      techs: Array.from(techs).sort(),
      asns: Array.from(asns).sort((a, b) => a.localeCompare(b)),
    };
  }, [data]);

  // FILTRADO DINÁMICO EN TIEMPO REAL
  const filteredData = React.useMemo(() => {
    return data.filter((item) => {

      const normalizedQuery = searchTerm.trim().toLowerCase();
      if (
        normalizedQuery &&
        !item.host.toLowerCase().includes(normalizedQuery) &&
        !item.ip?.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }

      if (selectedStatus !== "ALL") {
        const itemStatus = getHttpIntel(item)?.status;
        if (String(itemStatus) !== selectedStatus) return false;
      }

      if (selectedPort !== "ALL") {
        const hasPort = item.open_ports?.some(
          (p) => String(p.port) === selectedPort
        );
        if (!hasPort) return false;
      }

      if (selectedTech !== "ALL") {
        const badges = getWebTechBadges(item);
        if (!badges.includes(selectedTech)) return false;
      }

      if (selectedAsn !== "ALL" && item.asn?.trim() !== selectedAsn) {
        return false;
      }

      return true;
    });
  }, [data, searchTerm, selectedStatus, selectedPort, selectedTech, selectedAsn]);

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => filteredData?.map(({ host }) => host) || [],
    [filteredData],
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      grouping,
    },
    onGroupingChange: setGrouping,
    autoResetExpanded: false,
    autoResetPageIndex: false,
    getGroupedRowModel: getGroupedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.host,
  });

  const toggleIpGrouping = () => {
    setGrouping((prev) => (prev.includes("ip") ? [] : ["ip"]));
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedStatus("ALL");
    setSelectedPort("ALL");
    setSelectedTech("ALL");
    setSelectedAsn("ALL");
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    selectedStatus !== "ALL" ||
    selectedPort !== "ALL" ||
    selectedTech !== "ALL" ||
    selectedAsn !== "ALL";

  return (
    <div className="w-full flex flex-col gap-4">
      {/* BARRA SUPERIOR: BÚSQUEDA + FILTROS + GROUPING TOGGLE + COUNTER */}
      <div className="flex flex-wrap items-center gap-2 py-2">
        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 h-4 w-4" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search URL / host / IP..."
            className="pl-9 h-9 text-xs bg-zinc-950 border border-zinc-800 text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-zinc-700"
          />
        </div>

        {/* Dropdown Status */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md focus:outline-none focus:border-zinc-700 cursor-pointer"
        >
          <option value="ALL">Status: All</option>
          {dynamicFilterOptions.statuses.map((code) => (
            <option key={code} value={code}>
              HTTP {code}
            </option>
          ))}
        </select>

        {/* Dropdown Ports */}
        <select
          value={selectedPort}
          onChange={(e) => setSelectedPort(e.target.value)}
          className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md focus:outline-none focus:border-zinc-700 cursor-pointer"
        >
          <option value="ALL">Ports: All</option>
          {dynamicFilterOptions.ports.map((port) => (
            <option key={port} value={port}>
              Port {port}
            </option>
          ))}
        </select>

        {/* Dropdown Web Tech */}
        <select
          value={selectedTech}
          onChange={(e) => setSelectedTech(e.target.value)}
          className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md focus:outline-none focus:border-zinc-700 max-w-[140px] truncate cursor-pointer"
        >
          <option value="ALL">Tech: All</option>
          {dynamicFilterOptions.techs.map((tech) => (
            <option key={tech} value={tech}>
              {tech}
            </option>
          ))}
        </select>

        {/* Dropdown ASN */}
        <select
          value={selectedAsn}
          onChange={(e) => setSelectedAsn(e.target.value)}
          className="h-9 px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md focus:outline-none focus:border-zinc-700 max-w-[180px] truncate cursor-pointer"
        >
          <option value="ALL">ASN: All</option>
          {dynamicFilterOptions.asns.map((asn) => (
            <option key={asn} value={asn}>
              {asn}
            </option>
          ))}
        </select>

        {/* Toggle View: Flat View vs Grouped By IP */}
        <button
          onClick={toggleIpGrouping}
          className={`h-9 px-2.5 text-xs flex items-center gap-1.5 border rounded-md transition-colors cursor-pointer ${grouping.includes("ip")
            ? "bg-amber-500/10 border-amber-500/30 text-amber-400 font-medium"
            : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
        >
          {grouping.includes("ip") ? <Layers className="h-3.5 w-3.5" /> : <List className="h-3.5 w-3.5" />}
          {grouping.includes("ip") ? "Grouped by IP" : "Flat View"}
        </button>

        {/* Reset Button */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="h-9 px-2 text-xs flex items-center gap-1 text-zinc-400 hover:text-zinc-200 border border-dashed border-zinc-800 hover:border-zinc-700 rounded-md transition-colors cursor-pointer"
          >
            <X className="h-3 w-3" />
            Reset
          </button>
        )}

        {/* Items Counter */}
        <div className="text-xs text-zinc-500 font-mono ml-auto">
          Showing {filteredData.length} of {data.length} targets
        </div>
      </div>

      {loading && (
        <div className="relative h-[2px] w-full bg-zinc-800 overflow-hidden rounded">
          <div className="h-full bg-[#deff9a] animate-[scan_1.5s_ease-in-out_infinite]" />
        </div>
      )}

      {/* TABLA PRINCIPAL */}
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
                          header.getContext()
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
                    No active targets match the applied criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>
    </div>
  );
}
