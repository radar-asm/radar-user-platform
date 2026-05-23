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
  Plus,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Esquema adaptado estrictamente a la vista de Radar
export const schema = z.object({
  id: z.number(),
  url: z.string(),
  ipAddress: z.string(),
  status: z.enum(["Clean", "Vulnerable", "Scanning"]),
  ports: z.string(),
  vulnerabilities: z.number(),
});

type Asset = z.infer<typeof schema>;

function DragHandle({ id }: { id: number }) {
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

const columns: ColumnDef<Asset>[] = [
  {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original.id} />,
  },
  {
    accessorKey: "url",
    header: "Asset URL",
    cell: ({ row }) => <TableCellViewer item={row.original} />,
  },
  {
    accessorKey: "ipAddress",
    header: "IP Address",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-zinc-300">
        {row.original.ipAddress || "—"}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      if (status === "Clean") {
        return (
          <Badge
            variant="outline"
            className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5"
          >
            <ShieldCheck className="size-3" />
            Clean
          </Badge>
        );
      }
      if (status === "Vulnerable") {
        return (
          <Badge
            variant="outline"
            className="gap-1 border-rose-500/30 bg-rose-500/10 text-rose-400 px-2 py-0.5"
          >
            <AlertTriangle className="size-3" />
            Vulnerable
          </Badge>
        );
      }
      return (
        <Badge
          variant="outline"
          className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5"
        >
          <RefreshCw className="size-3 animate-spin" />
          Scanning
        </Badge>
      );
    },
  },
  {
    accessorKey: "ports",
    header: "Open Ports",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-zinc-400">
        {row.original.ports}
      </span>
    ),
  },
  {
    accessorKey: "vulnerabilities",
    header: "Vulns",
    cell: ({ row }) => {
      const count = row.original.vulnerabilities;
      return (
        <span
          className={`font-mono font-bold text-sm ${count > 0 ? "text-rose-500" : "text-zinc-500"}`}
        >
          {count}
        </span>
      );
    },
  },
  {
    id: "actions",
    cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="flex size-8 text-zinc-400 data-[state=open]:bg-zinc-800 hover:bg-zinc-900"
            size="icon"
          >
            <MoreVertical className="size-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-36 bg-zinc-900 border-zinc-800 text-zinc-200"
        >
          <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer">
            Force Scan
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer">
            Copy URL
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-zinc-800" />
          <DropdownMenuItem variant="destructive" className="cursor-pointer">
            Delete Target
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

function DraggableRow({ row }: { row: Row<Asset> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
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

export function DataTable({ data: initialData }: { data: Asset[] }) {
  const [data, setData] = React.useState(() => initialData);
  const sortableId = React.useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data?.map(({ id }) => id) || [],
    [data],
  );

  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.id.toString(),
    getCoreRowModel: getCoreRowModel(),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((data) => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(data, oldIndex, newIndex);
      });
    }
  }

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-md">
        <DndContext
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleDragEnd}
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
              {table.getRowModel().rows?.length ? (
                <SortableContext
                  items={dataIds}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map((row) => (
                    <DraggableRow key={row.id} row={row} />
                  ))}
                </SortableContext>
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-zinc-500"
                  >
                    No targets found.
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

function TableCellViewer({ item }: { item: Asset }) {
  const isMobile = useIsMobile();

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <Button
          variant="link"
          className="w-fit p-0 h-auto text-left font-mono text-xs text-sky-400 hover:text-sky-300 transition-colors"
        >
          {item.url}
        </Button>
      </DrawerTrigger>
      <DrawerContent className="bg-zinc-950 border-zinc-800 text-white">
        <DrawerHeader className="gap-1 border-b border-zinc-800 pb-4">
          <DrawerTitle className="text-xl font-mono text-zinc-100">
            {item.url}
          </DrawerTitle>
          <DrawerDescription className="text-zinc-400">
            Detalles del activo de red y puertos expuestos detectados por Radar.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-5 overflow-y-auto p-6 text-sm">
          <form
            className="flex flex-col gap-5"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="url" className="text-zinc-400 font-medium">
                Target URL
              </Label>
              <Input
                id="url"
                defaultValue={item.url}
                className="bg-zinc-900/50 border-zinc-800 text-white font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="ipAddress"
                  className="text-zinc-400 font-medium"
                >
                  IP Address
                </Label>
                <Input
                  id="ipAddress"
                  defaultValue={item.ipAddress}
                  className="bg-zinc-900/50 border-zinc-800 text-white font-mono"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="status" className="text-zinc-400 font-medium">
                  Scan Status
                </Label>
                <Select defaultValue={item.status}>
                  <SelectTrigger
                    id="status"
                    className="w-full bg-zinc-900/50 border-zinc-800 text-white"
                  >
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                    <SelectItem value="Clean">Clean</SelectItem>
                    <SelectItem value="Vulnerable">Vulnerable</SelectItem>
                    <SelectItem value="Scanning">Scanning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="ports" className="text-zinc-400 font-medium">
                  Open Ports
                </Label>
                <Input
                  id="ports"
                  defaultValue={item.ports}
                  className="bg-zinc-900/50 border-zinc-800 text-white font-mono"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="vulnerabilities"
                  className="text-zinc-400 font-medium"
                >
                  Critical Vulns
                </Label>
                <Input
                  id="vulnerabilities"
                  type="number"
                  defaultValue={item.vulnerabilities}
                  className="bg-zinc-900/50 border-zinc-800 text-white font-mono"
                />
              </div>
            </div>
          </form>
        </div>

        <DrawerFooter className="border-t border-zinc-800 gap-2 p-6">
          <Button className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium">
            Guardar Cambios
          </Button>
          <DrawerClose asChild>
            <Button
              variant="outline"
              className="w-full border-zinc-800 text-zinc-300 hover:bg-zinc-900"
            >
              Cerrar
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
