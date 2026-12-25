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
  const filterKey = JSON.stringify([includeFilters, excludeFilters]);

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

  React.useEffect(() => {
    requestIdRef.current += 1;
    setGroups([]);
    setPagination(null);
    void loadPage(1, false);
  }, [filterKey, loadPage]);

  return { groups, pagination, loading, loadingMore, error, loadPage };
}
