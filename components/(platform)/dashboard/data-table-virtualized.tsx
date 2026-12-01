"use client";

import type { ScanPagination } from "@/app/types";
import type { UniqueIdentifier } from "@dnd-kit/core";
import {
  getCoreRowModel,
  getExpandedRowModel,
  getGroupedRowModel,
  useReactTable,
  type ColumnDef,
  type GroupingState,
  type Table as TanstackTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { HostAsset } from "./utils";
import { VirtualizedTable } from "./data-table-renderer";
import * as React from "react";

type PageDirection = "previous" | "next";

interface VirtualizedTablesProps {
  data: HostAsset[];
  loading: boolean;
  dataIds: UniqueIdentifier[];
  columns: ColumnDef<HostAsset>[];
  grouping: GroupingState;
  setGrouping: React.Dispatch<React.SetStateAction<GroupingState>>;
  pageInfo: ScanPagination | undefined;
  pageLoading: boolean;
  pageError: string | null;
  canLoadPrevious: boolean;
  canLoadNext: boolean;
  firstLoadedPage: number;
  lastLoadedPage: number;
  onPageChange: (page: number, direction: PageDirection) => void;
}

function useDashboardAssetTable(
  data: HostAsset[],
  columns: ColumnDef<HostAsset>[],
  grouping: GroupingState,
  setGrouping: React.Dispatch<React.SetStateAction<GroupingState>>,
): TanstackTable<HostAsset> {
  // TanStack exposes mutable APIs that React Compiler must not memoize.
  // eslint-disable-next-line react-hooks/incompatible-library
  return useReactTable({
    data,
    columns,
    state: { grouping },
    onGroupingChange: setGrouping,
    autoResetExpanded: false,
    autoResetPageIndex: false,
    getGroupedRowModel: getGroupedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.host,
  });
}

function useVirtualizedRows(
  table: TanstackTable<HostAsset>,
  scrollElement: React.RefObject<HTMLDivElement | null>,
  pendingScrollHeight: React.RefObject<number | null>,
) {
  const rows = table.getRowModel().rows;
  // TanStack exposes mutable APIs that React Compiler must not memoize.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollElement.current,
    getItemKey: (index) => rows[index]?.id ?? index,
    estimateSize: () => 76,
    overscan: 5,
  });
  const virtualRows = virtualizer.getVirtualItems();
  const topPadding = virtualRows[0]?.start ?? 0;
  const lastRow = virtualRows[virtualRows.length - 1];
  const bottomPadding = lastRow ? virtualizer.getTotalSize() - lastRow.end : 0;

  React.useLayoutEffect(() => {
    const element = scrollElement.current;
    if (element && pendingScrollHeight.current !== null) {
      element.scrollTop += element.scrollHeight - pendingScrollHeight.current;
      pendingScrollHeight.current = null;
    }
  }, [pendingScrollHeight, rows.length, scrollElement]);

  return {
    rows,
    virtualRows,
    topPadding,
    bottomPadding,
    measureElement: virtualizer.measureElement,
  };
}

interface VirtualizedScrollOptions {
  element: HTMLDivElement;
  pageLoading: boolean;
  pageInfo: ScanPagination | undefined;
  canLoadPrevious: boolean;
  canLoadNext: boolean;
  firstLoadedPage: number;
  lastLoadedPage: number;
  pendingScrollHeight: React.RefObject<number | null>;
  onPageChange: VirtualizedTablesProps["onPageChange"];
}

function handleVirtualizedScroll({
  element,
  pageLoading,
  pageInfo,
  canLoadPrevious,
  canLoadNext,
  firstLoadedPage,
  lastLoadedPage,
  pendingScrollHeight,
  onPageChange,
}: VirtualizedScrollOptions) {
  if (pageLoading || !pageInfo) return;

  if (canLoadPrevious && element.scrollTop <= 120) {
    pendingScrollHeight.current = element.scrollHeight;
    onPageChange(firstLoadedPage - 1, "previous");
    return;
  }

  if (
    canLoadNext &&
    element.scrollHeight - element.scrollTop - element.clientHeight <= 160
  ) {
    onPageChange(lastLoadedPage + 1, "next");
  }
}

export function VirtualizedTables(props: VirtualizedTablesProps) {
  const table = useDashboardAssetTable(
    props.data,
    props.columns,
    props.grouping,
    props.setGrouping,
  );
  const scrollElement = React.useRef<HTMLDivElement>(null);
  const pendingScrollHeight = React.useRef<number | null>(null);
  const virtualRowsState = useVirtualizedRows(
    table,
    scrollElement,
    pendingScrollHeight,
  );
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    handleVirtualizedScroll({
      element: event.currentTarget,
      pageLoading: props.pageLoading,
      pageInfo: props.pageInfo,
      canLoadPrevious: props.canLoadPrevious,
      canLoadNext: props.canLoadNext,
      firstLoadedPage: props.firstLoadedPage,
      lastLoadedPage: props.lastLoadedPage,
      pendingScrollHeight,
      onPageChange: props.onPageChange,
    });
  };

  return (
    <VirtualizedTable
      headerGroups={table.getHeaderGroups()}
      scrollElement={scrollElement}
      onScroll={handleScroll}
      rows={virtualRowsState.rows}
      virtualRows={virtualRowsState.virtualRows}
      columns={props.columns}
      dataIds={props.dataIds}
      loading={props.loading}
      topPadding={virtualRowsState.topPadding}
      bottomPadding={virtualRowsState.bottomPadding}
      measureElement={virtualRowsState.measureElement}
      pageError={props.pageError}
      pageLoading={props.pageLoading}
    />
  );
}
