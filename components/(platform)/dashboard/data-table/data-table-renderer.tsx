"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { UniqueIdentifier } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  flexRender,
  type ColumnDef,
  type HeaderGroup,
  type Row,
} from "@tanstack/react-table";
import type { VirtualItem } from "@tanstack/react-virtual";
import * as React from "react";
import type { HostAsset } from "../utils";

interface VirtualizedTableBodyProps {
  rows: Row<HostAsset>[];
  virtualRows: VirtualItem[];
  columns: ColumnDef<HostAsset>[];
  dataIds: UniqueIdentifier[];
  loading: boolean;
  topPadding: number;
  bottomPadding: number;
  measureElement: (element: HTMLTableRowElement | null) => void;
}

interface VirtualizedTableProps extends VirtualizedTableBodyProps {
  headerGroups: HeaderGroup<HostAsset>[];
  scrollElement: React.RefObject<HTMLDivElement | null>;
  onScroll: React.UIEventHandler<HTMLDivElement>;
  pageError: string | null;
  pageLoading: boolean;
}

function LoadingTableRow({ columnCount }: { columnCount: number }) {
  return (
    <TableRow>
      <TableCell colSpan={columnCount} className="py-4 px-4">
        <div className="flex gap-6 items-center">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-24" />
        </div>
      </TableCell>
    </TableRow>
  );
}

function EmptyTableRow({ columnCount }: { columnCount: number }) {
  return (
    <TableRow>
      <TableCell
        colSpan={columnCount}
        className="h-24 text-center text-slate-400 text-xs"
      >
        No targets to show yet. Run a scan or adjust the filters.
      </TableCell>
    </TableRow>
  );
}

function VirtualizedTableHeader({
  headerGroups,
}: {
  headerGroups: HeaderGroup<HostAsset>[];
}) {
  return (
    <TableHeader className="sticky top-0 z-10 bg-slate-50/90 backdrop-blur-sm border-b border-slate-200/80">
      {headerGroups.map((headerGroup) => (
        <TableRow
          key={headerGroup.id}
          className="border-slate-200/80 hover:bg-transparent"
        >
          {headerGroup.headers.map((header) => (
            <TableHead
              key={header.id}
              className="text-slate-500 font-semibold uppercase text-[11px] tracking-wider h-11 px-4"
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
  );
}

function VirtualizedTableBody({
  rows,
  virtualRows,
  columns,
  dataIds,
  loading,
  topPadding,
  bottomPadding,
  measureElement,
}: VirtualizedTableBodyProps) {
  return (
    <TableBody className="divide-y divide-slate-100">
      {loading && rows.length === 0 ? (
        <LoadingTableRow columnCount={columns.length} />
      ) : null}
      {rows.length > 0 ? (
        <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
          <TableRow aria-hidden="true">
            <TableCell
              colSpan={columns.length}
              style={{ height: topPadding, padding: 0 }}
            />
          </TableRow>
          {virtualRows.map((virtualRow) => {
            const row = rows[virtualRow.index];
            if (!row) return null;

            return (
              <TableRow
                key={row.id}
                ref={measureElement}
                data-index={virtualRow.index}
                className="hover:bg-slate-50/80 transition-colors border-b border-slate-100"
                data-streaming={loading}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="py-3 px-4 text-slate-700 text-xs"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
          {bottomPadding > 0 ? (
            <TableRow aria-hidden="true">
              <TableCell
                colSpan={columns.length}
                style={{ height: bottomPadding, padding: 0 }}
              />
            </TableRow>
          ) : null}
        </SortableContext>
      ) : !loading ? (
        <EmptyTableRow columnCount={columns.length} />
      ) : null}
    </TableBody>
  );
}

export function PageStatus({
  pageError,
  pageLoading,
}: {
  pageError: string | null;
  pageLoading: boolean;
}) {
  return (
    <>
      {pageError ? (
        <p role="alert" className="mt-2 text-xs text-rose-600">
          {pageError}
        </p>
      ) : null}
      {pageLoading ? (
        <p role="status" className="mt-2 text-center text-xs text-slate-400">
          Loading more targets...
        </p>
      ) : null}
    </>
  );
}

export function VirtualizedTable({
  headerGroups,
  scrollElement,
  onScroll,
  rows,
  virtualRows,
  columns,
  dataIds,
  loading,
  topPadding,
  bottomPadding,
  measureElement,
  pageError,
  pageLoading,
}: VirtualizedTableProps) {
  return (
    <div>
      <div
        ref={scrollElement}
        onScroll={onScroll}
        className="h-[min(70vh,640px)] min-h-[300px] overflow-auto border border-slate-200/80 rounded-2xl bg-white shadow-sm"
      >
        <table className="w-full caption-bottom text-sm border-collapse">
          <VirtualizedTableHeader headerGroups={headerGroups} />
          <VirtualizedTableBody
            rows={rows}
            virtualRows={virtualRows}
            columns={columns}
            dataIds={dataIds}
            loading={loading}
            topPadding={topPadding}
            bottomPadding={bottomPadding}
            measureElement={measureElement}
          />
        </table>
      </div>
      <PageStatus pageError={pageError} pageLoading={pageLoading} />
    </div>
  );
}
