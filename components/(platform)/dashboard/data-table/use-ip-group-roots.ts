"use client";

import type { ScanPagination } from "@/app/types";
import type { FilterSelections } from "@/components/(platform)/dashboard/data-table/data-table-filter-model";
import { readIpGroups, type IpGroup } from "./ip-grouped-data-api";
import * as React from "react";

interface UseIpGroupRootsOptions {
  scanId: number | string;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
}

interface RootState {
  groups: IpGroup[];
  pagination: ScanPagination | null;
}

interface RootSetters {
  setGroups: React.Dispatch<React.SetStateAction<IpGroup[]>>;
  setPagination: React.Dispatch<React.SetStateAction<ScanPagination | null>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setLoadingMore: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

interface RootRequest extends UseIpGroupRootsOptions {
  requestId: number;
  requestIdRef: React.RefObject<number>;
}

function appendUniqueIps(current: IpGroup[], incoming: IpGroup[]): IpGroup[] {
  const knownIps = new Set(current.map((group) => group.ip));
  return [
    ...current,
    ...incoming.filter((group) => !knownIps.has(group.ip)),
  ];
}

async function fetchIpGroupPage(
  request: RootRequest & RootSetters & { page: number; append: boolean },
) {
  const {
    scanId,
    includeFilters,
    excludeFilters,
    requestId,
    requestIdRef,
    page,
    append,
    setGroups,
    setPagination,
    setLoading,
    setLoadingMore,
    setError,
  } = request;

  if (append) setLoadingMore(true);
  else setLoading(true);
  setError(null);

  try {
    const result = await readIpGroups(
      scanId,
      page,
      includeFilters,
      excludeFilters,
    );
    if (requestId !== requestIdRef.current) return;

    setGroups((current) =>
      append ? appendUniqueIps(current, result.ips) : result.ips,
    );
    setPagination(result.pagination);
  } catch (cause) {
    if (requestId !== requestIdRef.current) return;
    setError(
      cause instanceof Error ? cause.message : "Unable to load IP groups.",
    );
  } finally {
    if (requestId === requestIdRef.current) {
      setLoading(false);
      setLoadingMore(false);
    }
  }
}

async function fetchAllIpGroupPages(
  request: RootRequest &
    RootSetters &
    RootState & { pagination: ScanPagination },
) {
  const {
    scanId,
    includeFilters,
    excludeFilters,
    requestId,
    requestIdRef,
    setGroups,
    setPagination,
    setLoadingMore,
    setError,
  } = request;
  let currentGroups = request.groups;
  let currentPagination = request.pagination;

  setLoadingMore(true);
  setError(null);

  try {
    while (currentPagination.hasNext) {
      const result = await readIpGroups(
        scanId,
        currentPagination.page + 1,
        includeFilters,
        excludeFilters,
      );
      if (requestId !== requestIdRef.current) return;

      currentGroups = appendUniqueIps(currentGroups, result.ips);
      currentPagination = result.pagination;
      setGroups(currentGroups);
      setPagination(currentPagination);
    }
  } catch (cause) {
    if (requestId !== requestIdRef.current) return;
    setError(
      cause instanceof Error
        ? cause.message
        : "Unable to load all IP groups.",
    );
  } finally {
    if (requestId === requestIdRef.current) setLoadingMore(false);
  }
}

export function useIpGroupRoots({
  scanId,
  includeFilters,
  excludeFilters,
}: UseIpGroupRootsOptions) {
  const [groups, setGroups] = React.useState<IpGroup[]>([]);
  const [pagination, setPagination] = React.useState<ScanPagination | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const requestIdRef = React.useRef(0);
  const setters = React.useMemo(
    () => ({ setGroups, setPagination, setLoading, setLoadingMore, setError }),
    [setGroups, setPagination, setLoading, setLoadingMore, setError],
  );

  const loadPage = React.useCallback(
    (page: number, append: boolean) => {
      const requestId = ++requestIdRef.current;
      void fetchIpGroupPage({
        scanId,
        includeFilters,
        excludeFilters,
        requestId,
        requestIdRef,
        page,
        append,
        ...setters,
      });
    },
    [excludeFilters, includeFilters, scanId, setters],
  );

  const loadAll = React.useCallback(() => {
    if (!pagination?.hasNext || loadingMore) return;
    const requestId = ++requestIdRef.current;
    void fetchAllIpGroupPages({
      scanId,
      includeFilters,
      excludeFilters,
      requestId,
      requestIdRef,
      groups,
      pagination,
      ...setters,
    });
  }, [
    excludeFilters,
    groups,
    includeFilters,
    loadingMore,
    pagination,
    scanId,
    setters,
  ]);

  React.useEffect(() => {
    void Promise.resolve().then(() => { loadPage(1, false); });
    return () => {
      requestIdRef.current += 1;
    };
  }, [loadPage]);

  return {
    groups,
    pagination,
    loading,
    loadingMore,
    error,
    loadPage,
    loadAll,
  };
}
