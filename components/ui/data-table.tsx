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
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type Row,
} from "@tanstack/react-table";
import { z } from "zod";
import {
  MoreVertical,
  GripVertical,
  ShieldCheck,
  RefreshCw,
  Terminal,
} from "lucide-react";

import { useIsMobile } from "@/hooks/use-mobile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// 1. NUEVO ESQUEMA REALISTA DE RADAR
export const schema = z.object({
  scanId: z.number(),
  target: z.string(), // Lo usamos como ID único para dnd-kit
  ip: z.string().nullable().optional(),
  status: z.string(), 
  priority: z.number().or(z.string()), // 3 = High/Critical, etc.
  total_stages_executed: z.number().optional(),
  webserver: z.string().nullable().optional(),
  open_ports: z.array(
    z.object({
      port: z.number(),
      protocol: z.number().or(z.string()),
      transport: z.number().or(z.string()),
      service: z.string(),
      version: z.string(),
    })
  ).optional().default([]),
});

type Asset = z.infer<typeof schema>;

function DragHandle({ id }: { id: string }) {
  const { attributes, listeners } = useSortable({ id });

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="size-7 cursor-grab active:cursor-grabbing text-zinc-500 hover:text-zinc-300 hover:bg-transparent"
    >
      <GripVertical className="size-4" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  );
}

// 2. COLUMNAS CON LAS ENTRAÑAS DE NMAP MAPPED
const columns: ColumnDef<Asset>[] = [
  {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original.target} />,
  },
  {
    accessorKey: "target",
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
      console.log("row.original",row.original, row)
      if (status === "success" || status === "completed") {
        console.log(status)
        return (
          <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5">
            <ShieldCheck className="size-3" /> Completed
          </Badge>
        );
      }
      if (status === "process" || status === "processing") {
          console.log(status)
        return (
          <Badge variant="outline" className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5">
            <RefreshCw className="size-3 animate-spin" /> Scanning
          </Badge>
        );
      }
      return (
        <Badge variant="outline" className="gap-1 border-zinc-700 bg-zinc-900 text-zinc-400 px-2 py-0.5">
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
      if (ports.length === 0) return <span className="text-zinc-600 text-xs">—</span>;
      return (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {ports.map((p) => (
            <span key={p.port} className="font-mono text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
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
      const isCritical = priority >= 3 || row.original.priority === "CRITICAL";
      return (
        <span className={`font-mono font-bold text-xs ${isCritical ? "text-red-400" : "text-zinc-500"}`}>
          {isCritical ? "CRITICAL (Level 3)" : `LOW (Level ${priority || 0})`}
        </span>
      );
    },
  },
  {
    id: "actions",
    cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex size-8 text-zinc-400 data-[state=open]:bg-zinc-800 hover:bg-zinc-900" size="icon">
            <MoreVertical className="size-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-36 bg-zinc-900 border-zinc-800 text-zinc-200">
          <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer">Force Scan</DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer">Copy Target</DropdownMenuItem>
          <DropdownMenuSeparator className="bg-zinc-800" />
          <DropdownMenuItem variant="destructive" className="cursor-pointer">Delete Target</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

function DraggableRow({ row }: { row: Row<Asset> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.target, // Enlazado al target estable
  });

  return (
    <TableRow
      ref={setNodeRef}
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-50 border-zinc-800/60 hover:bg-zinc-900/40 transition-colors"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="py-3 px-4">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

// 3. COMPONENTE PRINCIPAL DATA TABLE
export function DataTable({ data: initialData }: { data: Asset[] }) {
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
    () => data?.map(({ target }) => target) || [],
    [data],
  );

  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.target,
    getCoreRowModel: getCoreRowModel(),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((currentData) => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(currentData, oldIndex, newIndex);
      });
    }
  }

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-md">
        <DndContext
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          // onDragEnd={handleDragEnd}
          sensors={sensors}
          id={sortableId}
        >
          <Table>
            <TableHeader className="bg-zinc-900/40 border-zinc-800">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="border-zinc-800 hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="text-zinc-400 font-medium h-10 px-4">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="border-zinc-800">
              {table.getRowModel().rows?.length ? (
                <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
                  {table.getRowModel().rows.map((row) => (
                    <DraggableRow key={row.id} row={row} />
                  ))}
                </SortableContext>
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-zinc-500">
                    No active targets in execution trace.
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

// 4. DRAWER LATERAL: EXTRACCIÓN DETALLADA DE PUERTOS Y HUELLAS DE SERVIDOR
function TableCellViewer({ item }: { item: Asset }) {
  const isMobile = useIsMobile();
  const ports = item.open_ports || [];

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <Button variant="link" className="w-fit p-0 h-auto text-left font-mono text-xs text-sky-400 hover:text-sky-300 transition-colors">
          {item.target}
        </Button>
      </DrawerTrigger>
      <DrawerContent className="bg-zinc-950 border-zinc-800 text-white md:max-w-md ml-auto h-full">
        <DrawerHeader className="gap-1 border-b border-zinc-800 pb-4">
          <DrawerTitle className="text-xl font-mono text-zinc-100 flex items-center gap-2">
            <Terminal className="size-5 text-sky-400" /> {item.target}
          </DrawerTitle>
          <DrawerDescription className="text-zinc-400">
            Huella tecnológica profunda recolectada en vivo por el scanner.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-5 overflow-y-auto p-6 text-sm flex-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label className="text-zinc-500 text-xs uppercase tracking-wider">IPv4 Target</Label>
              <Input readOnly value={item.ip || "Scanning..."} className="bg-zinc-900/50 border-zinc-800 text-zinc-300 font-mono text-xs" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-zinc-500 text-xs uppercase tracking-wider">Scan ID Reference</Label>
              <Input readOnly value={`#${item.scanId}`} className="bg-zinc-900/50 border-zinc-800 text-zinc-300 font-mono text-xs" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-zinc-500 text-xs uppercase tracking-wider">Server Banner Fingerprint</Label>
            <Input readOnly value={item.webserver || "Unknown / Pending Discovery"} className="bg-zinc-900/50 border-zinc-800 text-emerald-400 font-mono text-xs" />
          </div>

          {/* LISTADO DINÁMICO DE PUERTOS CON BANNER DE SERVICIO */}
          <div className="flex flex-col gap-2 mt-2">
            <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">
              Detected Network Services ({ports.length})
            </Label>
            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {ports.length > 0 ? (
                ports.map((p, index) => (
                  <div key={index} className="flex flex-col gap-1 p-2.5 rounded-lg border border-zinc-800 bg-zinc-900/30 font-mono text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-[#deff9a] font-bold">PORT {p.port}</span>
                      <Badge variant="outline" className="bg-zinc-950 text-zinc-400 border-zinc-800 px-1.5 py-0">
                        {p.service}
                      </Badge>
                    </div>
                    {p.version && (
                      <div className="text-zinc-400 text-[11px] mt-1 bg-zinc-950/60 p-1.5 rounded border border-zinc-900/40 text-left overflow-x-auto whitespace-pre-wrap">
                        {p.version}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-zinc-600 font-mono text-xs border border-dashed border-zinc-800 rounded-lg">
                  No open ports mapped yet for this scope.
                </div>
              )}
            </div>
          </div>
        </div>

        <DrawerFooter className="border-t border-zinc-800 gap-2 p-6 mt-auto">
          <DrawerClose asChild>
            <Button variant="outline" className="w-full border-zinc-800 text-zinc-300 hover:bg-zinc-900 font-mono text-xs">
              DISMISS INSPECTOR
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
