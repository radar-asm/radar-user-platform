"use client";
import * as React from "react";
import {
  type UniqueIdentifier,
} from "@dnd-kit/core";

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
import { Search, X, ChevronDown, Layers, List } from "lucide-react";
import dynamic from "next/dynamic";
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
import { getCloudProvider, getHttpIntel, getWebTechBadges } from '@/helpers/badgeInfo';
import { Skeleton } from '../ui/skeleton';

const TableCellViewer = dynamic(() => import("../drawer/drawer"), {
  ssr: false,
  loading: () => <span className="font-mono text-xs text-sky-400">Loading...</span>,
});


const getColumns = (loading: boolean): ColumnDef<HostAsset>[] => [
  {
    accessorKey: "host",
    header: "Asset Target",
    cell: ({ row }) => {
      // SI LA FILA ES UN NODO GRUPO (IP PADRE)
      if (row.getIsGrouped()) {
        return (
          <div className="flex items-center gap-2 max-w-[500px] truncate">
            <button
              onClick={row.getToggleExpandedHandler()}
              className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer truncate"            >
              {row.getIsExpanded() ? (
                <span className="h-4 w-4 text-amber-400" />
              ) : (
                <span className="h-4 w-4 text-amber-400" />
              )}
              <span className="truncate">IP: {row.groupingValue ? String(row.groupingValue) : "Unassigned / No IP"}</span>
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

      return (
        <div className={`flex flex-col gap-1 ${row.depth > 0 ? "pl-6" : "pl-0"}`}>
          <div className="flex flex-row w-full items-center gap-2">
            <TableCellViewer item={row.original} />
            {statusCode &&
              <span className=" font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-800 bg-zinc-900 text-zinc-400 ">
                {statusCode}
              </span>
            }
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

      if (loading && !row.original.ip?.trim()) {
        return <Skeleton className="w-24" />;
      }

      const provider = getCloudProvider(row.original);
      return (
        <div className="flex flex-col gap-1 text-xs">
          <span className="font-mono text-xs text-zinc-300">{row.original.ip || "—"}</span>
          {provider && (
            <Badge className="text-[10px] uppercase px-1.5 py-0.5 border border-sky-500/20 bg-sky-500/10 text-sky-300 w-fit">
              {provider}
            </Badge>
          )}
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
      if (!badges.length) {
        return loading
          ? <Skeleton className="w-28" />
          : <span className="text-zinc-500 text-xs">Unknown stack</span>;
      }

      return <TechBadgesComponent badges={badges} />
    },
  },
  {
    accessorKey: "open_ports",
    header: "Open Ports",
    cell: ({ row }) => {
      if (row.getIsGrouped()) return null;
      const ports = row.original.open_ports || [];
      if (ports.length === 0) {
        return loading
          ? <>
            <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
            <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
            <span className="animate-pulse rounded-none bg-muted w-20 px-4 mx-1"></span>
          </>
          : <span className="text-zinc-600 text-xs ">—</span>;
      }
      return (
        <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
          {ports.slice(0, 4).map((p) => (

            <Badge key={p.port} className="font-mono text-[10px] border border-zinc-800 bg-zinc-900 text-zinc-300 px-1.5 py-0.5 rounded">
              {p.port}
            </Badge>

          ))}
          {ports.length > 4 && <Badge className="font-mono text-[10px] border border-zinc-800 bg-black border-yellow-500  text-zinc-300 px-1.5 py-0.5 rounded">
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

      if (loading && row.original.priority == null) {
        return <Skeleton className="w-10" />;
      }

      const priority = Number(row.original.priority);
      const label = priority >= 2 ? "HIGH" : priority === 1 ? "MED" : "LOW";
      const colorClass = priority >= 2 ? "text-red-400" : priority === 1 ? "text-amber-300" : "text-zinc-500";
      return <span className={`font-mono font-bold text-xs ${colorClass}`}>{label}</span>;
    },
  },
];

const TechBadgesComponent = React.memo(function TechBadgesComponent({ badges }: { badges: string[] }) {
  return (
    <div className="flex flex-wrap gap-1 max-w-[220px]">
      {badges.map((tech) => {
        const cleaned = tech
          .replace(/[\/\(\)]/g, ' ')
          .replace(/\b(CentOS|Ubuntu|Debian|RedHat|Linux)\b/gi, '')
          .replace(/\s+/g, ' ')
          .trim();
        const cveUrl = `https://nvd.nist.gov/vuln/search?keyword=${encodeURIComponent(cleaned)}&resultType=records`;
        return (
          <Badge
            key={tech}
            className="text-[10px] px-1.5 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-300 "
          >
            <a
              href={cveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 cursor-pointer"
            >
              {tech}
            </a>
          </Badge>
        );
      })}
    </div>
  );
});

const InfoRow = React.memo(function InfoRow({ row, loading }: { row: Row<HostAsset>; loading: boolean }) {
  return (
    <TableRow
      className="font-semibold"
      data-streaming={loading}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="py-2.5 px-4">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
});

export function DataTable({ data, loading }: { data: HostAsset[], loading: boolean }) {
  const columns = React.useMemo(() => getColumns(loading), [loading]);

  // Estados para Filtros
  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("ALL");
  const [selectedPort, setSelectedPort] = React.useState<string>("ALL");
  const [selectedTech, setSelectedTech] = React.useState<string>("ALL");
  const [selectedAsn, setSelectedAsn] = React.useState<string>("ALL");

  // Estado de Agrupamiento por IP
  const [grouping, setGrouping] = React.useState<GroupingState>([]);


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
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 h-4 w-4" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search URL / host / IP..."
            className="pl-9 h-9 text-xs bg-zinc-950 border border-zinc-800 text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-zinc-700"
          />
        </div>

        {/* Contenedor de filtros: Grid de 3 columnas en celular, Flex horizontal en PC */}
        <div className="grid grid-cols-3 gap-2 w-full md:flex md:flex-wrap md:items-center md:w-auto md:gap-2 flex-1">
          {/* Dropdown Status */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-9 w-full md:w-auto md:text-sm text-[0.7em] px-2 text-xs bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 cursor-pointer truncate"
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
            className="h-9 w-full md:w-auto px-2 text-xs md:text-sm text-[0.7em] bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 cursor-pointer truncate"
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
            className="h-9 w-full md:w-auto px-2 text-xs md:text-sm text-[0.7em] bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 truncate cursor-pointer"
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
            className="h-9 w-full md:w-auto px-2 text-xs md:text-sm text-[0.7em] bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-none focus:outline-none focus:border-zinc-700 truncate cursor-pointer"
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
            className={`h-9 w-full md:w-auto px-2.5 text-xs flex items-center justify-center gap-1 border rounded-none cursor-pointer truncate ${grouping.includes("ip")
              ? "bg-amber-500/10 border-amber-500/30 text-amber-400 font-medium"
              : "bg-zinc-950 border-zinc-800 text-zinc-400"
              }`}
          >
            {grouping.includes("ip") ? <Layers className="h-3.5 w-3.5 shrink-0" /> : <List className="h-3.5 w-3.5 shrink-0" />}
            <span className="truncate">{grouping.includes("ip") ? "Grouped" : "Flat View"}</span>
          </button>

          {/* Reset Button */}
          {hasActiveFilters ? (
            <button
              onClick={clearAllFilters}
              className="h-9 w-full md:w-auto px-2 text-xs flex items-center justify-center gap-1 text-zinc-400 border border-dashed border-zinc-800 rounded-none cursor-pointer"
            >
              <X className="h-3 w-3 shrink-0" />
              <span>Reset</span>
            </button>
          ) : (
            <div className="hidden md:block" /> /* Ocultar el espacio vacío en móvil para no romper la grilla de 3 */
          )}

        </div>
      </div>

      {/* Items Counter */}
      <div className="text-xs text-zinc-500 font-mono ml-auto w-full md:w-auto text-right">
        Showing {filteredData.length} of {data.length} targets
      </div>
      {loading && table.getRowModel().rows.length === 0 && (
        <div className="relative h-[2px] w-full bg-zinc-800 overflow-hidden rounded">
          <div className="h-full bg-[#deff9a] animate-[scan_1.5s_ease-in-out_infinite]" />
        </div>
      )}

      {/* TABLA PRINCIPAL */}
      <div className="overflow-hidden rounded-none">
        <Table className="w-full ">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-zinc-800 "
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
            {
              loading && (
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
              )}
            {table?.getRowModel().rows?.length ? (
              <SortableContext
                items={dataIds}
                strategy={verticalListSortingStrategy}
              >
                {table.getRowModel().rows.map((row) => (
                  <InfoRow key={row.id} row={row} loading={loading} />
                ))}
              </SortableContext>
            ) : loading ? null : (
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
      </div>
    </div>
  );
}
