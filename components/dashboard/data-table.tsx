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



const columns: ColumnDef<HostAsset>[] = [
  {
    accessorKey: "host",
    header: "Asset Target",
    cell: ({ row }) => <TableCellViewer item={row.original} />,
  },
  {
    accessorKey: "ip",
    header: "IP Address",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-zinc-300">
        {row.original.ip || "—"}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Stage Status",
    cell: ({ row }) => {
      const status = row.original.status;
      if (status === "success" || status === "completed") {
        return (
          <Badge
            variant="outline"
            className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5"
          >
            <ShieldCheck className="size-3" /> Completed
          </Badge>
        );
      }
      if (status === "process" || status === "processing") {
        return (
          <Badge
            variant="outline"
            className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5"
          >
            <RefreshCw className="size-3 animate-spin" /> Scanning
          </Badge>
        );
      }
      return (
        <Badge
          variant="outline"
          className="gap-1 border-zinc-700 bg-zinc-900 text-zinc-400 px-2 py-0.5"
        >
          Idle
        </Badge>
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
      return (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {ports.map((p) => (
            <span
              key={p.port}
              className="font-mono text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded"
            >
              {p.port}/{p.service}
            </span>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: "priority",
    header: "Risk Priority",
    cell: ({ row }) => {
      const priority = Number(row.original.priority);
      const isCritical = priority === 3;
      const isHigh = priority === 2;
      const isLow = priority < 2;
      return (
        <span
          className={`font-mono font-bold text-xs ${isCritical || isHigh ? "text-red-400" : "text-zinc-500"}`}
        >
          {isCritical && "CRITICAL"}
          {isHigh && "HIGH"}
          {isLow && "LOW"}
        </span>
      );
    },
  },
];













function InfoRow({ row }: { row: Row<HostAsset> }) {
  console.log("Rendering row for host:", row);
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

