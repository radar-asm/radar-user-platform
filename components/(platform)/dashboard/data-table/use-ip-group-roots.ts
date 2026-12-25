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

  const loadPage = React.useCallback(
    async (page: number, append: boolean) => {
      const requestId = ++requestIdRef.current;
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
        setGroups((current) => {
          if (!append) return result.ips;
          const knownIps = new Set(current.map((group) => group.ip));
          return [
            ...current,
            ...result.ips.filter((group) => !knownIps.has(group.ip)),
          ];
        });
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
    },
    [excludeFilters, includeFilters, scanId],
  );

  const loadAll = React.useCallback(async () => {
    if (!pagination?.hasNext || loadingMore) return;

    const requestId = ++requestIdRef.current;
    setLoadingMore(true);
    setError(null);

    let currentGroups = groups;
    let currentPagination = pagination;

    try {
      while (currentPagination.hasNext) {
        const result = await readIpGroups(
          scanId,
          currentPagination.page + 1,
          includeFilters,
          excludeFilters,
        );
        if (requestId !== requestIdRef.current) return;

        const knownIps = new Set(currentGroups.map((group) => group.ip));
        currentGroups = [
          ...currentGroups,
          ...result.ips.filter((group) => !knownIps.has(group.ip)),
        ];
        currentPagination = result.pagination;
        setGroups(currentGroups);
        setPagination(currentPagination);
      }
    } catch (cause) {
      if (requestId !== requestIdRef.current) return;
      setError(
        cause instanceof Error ? cause.message : "Unable to load all IP groups.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoadingMore(false);
      }
    }
  }, [
    excludeFilters,
    groups,
    includeFilters,
    loadingMore,
    pagination,
    scanId,
  ]);

  React.useEffect(() => {
    void loadPage(1, false);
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
