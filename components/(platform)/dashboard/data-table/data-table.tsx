"use client";

import type { ScanFilterOptions, ScanPagination } from "@/app/types";
import type { GroupingState } from "@tanstack/react-table";
import * as React from "react";
import { TopActionBar, useDataTableFilters } from "./data-table-filters";

import { getColumns } from "./data-table-columns";
import { matchesScanFilters } from "./data-table-filter-model";

import {
  useScanPageData,
  useSettledPageFilters,
} from "@/hooks/useScanPageData";
import type { HostAsset } from "../utils";
import { VirtualizedTables } from "./data-table-virtualized";
import { IpGroupedDataTable } from "./ip-grouped-data-table";

interface DataTableProps {
  data: HostAsset[];
  loading: boolean;
  scanId?: number | string | undefined;
  pagination?: ScanPagination | undefined;
  filterOptions?: ScanFilterOptions | undefined;
  filtersLoading?: boolean | undefined;
  groupingSource?: "api" | "memory" | undefined;
}

interface UseDataTableDataOptions {
  data: HostAsset[];
  filters: ReturnType<typeof useDataTableFilters>;
  initialPagination?: ScanPagination | undefined;
  scanId?: number | string | undefined;
}

interface DataTableContentProps extends DataTableProps {
  columns: ReturnType<typeof getColumns>;
  filters: ReturnType<typeof useDataTableFilters>;
  grouping: GroupingState;
  setGrouping: React.Dispatch<React.SetStateAction<GroupingState>>;
  toggleIpGrouping: () => void;
}

function getTableIdentity(
  scanId: number | string | undefined,
  pagination: ScanPagination | undefined,
): string {
  return [String(scanId ?? ""), JSON.stringify(pagination ?? null)].join(":");
}

function getVisibleData(
  data: HostAsset[],
  pageData: HostAsset[] | null,
  pagination: ScanPagination | undefined,
  includeFilters: ReturnType<typeof useDataTableFilters>["includeFilters"],
  excludeFilters: ReturnType<typeof useDataTableFilters>["excludeFilters"],
): HostAsset[] {
  if (!pagination) return data;

  const hostsByName = new Map(
    (pageData ?? []).map((host) => [host.host, host]),
  );
  data.forEach((host) => {
    if (!matchesScanFilters(host, includeFilters, excludeFilters)) {
      hostsByName.delete(host.host);
      return;
    }

    const persistedHost = hostsByName.get(host.host);
    hostsByName.set(
      host.host,
      persistedHost ? { ...persistedHost, ...host } : host,
    );
  });

  return Array.from(hostsByName.values());
}

function useDataTableData({
  data,
  filters,
  initialPagination,
  scanId,
}: UseDataTableDataOptions) {
  const pageState = useScanPageData({
    data,
    excludeFilters: filters.excludeFilters,
    includeFilters: filters.includeFilters,
    initialPagination,
    scanId,
  });
  const filterKey = JSON.stringify([
    filters.includeFilters,
    filters.excludeFilters,
  ]);
  useSettledPageFilters(
    filterKey,
    Boolean(scanId && initialPagination && pageState.pageInfo),
    pageState.pageLoading,
    pageState.loadPage,
  );
  const visibleData = React.useMemo(
    () =>
      getVisibleData(
        data,
        pageState.pageData,
        initialPagination,
        filters.includeFilters,
        filters.excludeFilters,
      ),
    [
      data,
      filters.excludeFilters,
      filters.includeFilters,
      initialPagination,
      pageState.pageData,
    ],
  );
  const filteredData = React.useMemo(
    () =>
      initialPagination
        ? visibleData
        : visibleData.filter((host) =>
            matchesScanFilters(
              host,
              filters.includeFilters,
              filters.excludeFilters,
            ),
          ),
    [
      filters.excludeFilters,
      filters.includeFilters,
      initialPagination,
      visibleData,
    ],
  );

  return { ...pageState, visibleData, filteredData };
}

function shouldUseApiGrouping(
  grouping: GroupingState,
  useApiGrouping: boolean,
  scanId: number | string | undefined,
): scanId is number | string {
  return (
    grouping.includes("ip") &&
    useApiGrouping &&
    scanId !== undefined &&
    scanId !== 0 &&
    scanId !== ""
  );
}

interface DataTableViewProps {
  scanId?: number | string | undefined;
  columns: ReturnType<typeof getColumns>;
  dataState: ReturnType<typeof useDataTableData>;
  filterOptions?: ScanFilterOptions | undefined;
  filters: ReturnType<typeof useDataTableFilters>;
  filtersLoading: boolean;
  grouping: GroupingState;
  loading: boolean;
  setGrouping: React.Dispatch<React.SetStateAction<GroupingState>>;
  toggleIpGrouping: () => void;
  useApiGrouping: boolean;
}

function DataTableView({
  scanId,
  columns,
  dataState,
  filterOptions,
  filters,
  filtersLoading,
  grouping,
  loading,
  setGrouping,
  toggleIpGrouping,
  useApiGrouping,
}: DataTableViewProps) {
  const dataIds = React.useMemo(
    () => dataState.filteredData.map((item) => item.host),
    [dataState.filteredData],
  );

  return (
    <div className="w-full flex flex-col gap-4 font-sans">
      <TopActionBar
        filterOptions={filterOptions}
        includeFilters={filters.includeFilters}
        excludeFilters={filters.excludeFilters}
        toggleFilterValue={filters.toggleFilterValue}
        filtersDisabled={filtersLoading || loading || !filterOptions}
        toggleIpGrouping={toggleIpGrouping}
        grouping={grouping}
        hasActiveFilters={filters.hasActiveFilters}
        clearAllFilters={filters.clearAllFilters}
        filteredCount={dataState.filteredData.length}
        dataCount={dataState.visibleData.length}
        totalCount={dataState.pageInfo?.total ?? dataState.visibleData.length}
        pageInfo={dataState.pageInfo}
        loading={loading}
        showLoadingIndicator={dataState.filteredData.length === 0}
        showResultsCount={!grouping.includes("ip")}
      />
      {shouldUseApiGrouping(grouping, useApiGrouping, scanId) ? (
        <IpGroupedDataTable
          scanId={scanId}
          includeFilters={filters.includeFilters}
          excludeFilters={filters.excludeFilters}
        />
      ) : (
        <VirtualizedTables
          data={dataState.filteredData}
          loading={loading}
          dataIds={dataIds}
          columns={columns}
          grouping={grouping}
          setGrouping={setGrouping}
          pageInfo={dataState.pageInfo}
          pageLoading={dataState.pageLoading}
          pageError={dataState.pageError}
          canLoadPrevious={dataState.firstLoadedPage > 1}
          canLoadNext={
            dataState.pageInfo !== undefined &&
            dataState.lastLoadedPage < dataState.pageInfo.totalPages
          }
          firstLoadedPage={dataState.firstLoadedPage}
          lastLoadedPage={dataState.lastLoadedPage}
          onPageChange={dataState.loadPage}
        />
      )}
    </div>
  );
}

function DataTableContent({
  data,
  loading,
  scanId,
  pagination: initialPagination,
  filterOptions,
  filtersLoading = false,
  columns,
  filters,
  grouping,
  setGrouping,
  toggleIpGrouping,
  groupingSource,
}: DataTableContentProps) {
  const dataState = useDataTableData({
    data,
    filters,
    initialPagination: grouping.includes("ip") ? undefined : initialPagination,
    scanId,
  });

  return (
    <DataTableView
      scanId={scanId}
      columns={columns}
      dataState={dataState}
      filterOptions={filterOptions}
      filters={filters}
      filtersLoading={filtersLoading}
      grouping={grouping}
      loading={loading}
      setGrouping={setGrouping}
      toggleIpGrouping={toggleIpGrouping}
      useApiGrouping={groupingSource !== "memory"}
    />
  );
}

export function DataTable({
  data,
  loading,
  scanId,
  pagination,
  filterOptions,
  filtersLoading = false,
  groupingSource = "api",
}: DataTableProps) {
  const filters = useDataTableFilters();
  const columns = React.useMemo(() => getColumns(loading), [loading]);
  const [grouping, setGrouping] = React.useState<GroupingState>([]);
  const toggleIpGrouping = React.useCallback(() => {
    setGrouping((previousGrouping) =>
      previousGrouping.includes("ip") ? [] : ["ip"],
    );
  }, []);

  return (
    <DataTableContent
      key={getTableIdentity(scanId, pagination)}
      data={data}
      loading={loading}
      scanId={scanId}
      pagination={pagination}
      filterOptions={filterOptions}
      filtersLoading={filtersLoading}
      groupingSource={groupingSource}
      columns={columns}
      filters={filters}
      grouping={grouping}
      setGrouping={setGrouping}
      toggleIpGrouping={toggleIpGrouping}
    />
  );
}
