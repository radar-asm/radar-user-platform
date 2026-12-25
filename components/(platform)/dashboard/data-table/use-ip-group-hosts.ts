"use client";

import type { ScanPagination } from "@/app/types";
import type { FilterSelections } from "@/components/(platform)/dashboard/data-table/data-table-filter-model";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import { readIpHosts } from "./ip-grouped-data-api";
import * as React from "react";
import type { ChildPageState } from "./ip-grouped-data-api";

interface UseIpGroupHostsOptions {
  scanId: number | string;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
}

const emptyPagination: ScanPagination = {
  page: 1,
  limit: 50,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrevious: false,
};

function mergeHosts(
  current: HostAsset[],
  incoming: HostAsset[],
  page: number,
): HostAsset[] {
  if (page === 1) return incoming;
  const knownHosts = new Set(current.map((host) => host.host));
  return [
    ...current,
    ...incoming.filter((host) => !knownHosts.has(host.host)),
  ];
}

export function useIpGroupHosts({
  scanId,
  includeFilters,
  excludeFilters,
}: UseIpGroupHostsOptions) {
  const [expandedIps, setExpandedIps] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [hostsByIp, setHostsByIp] = React.useState<Record<string, HostAsset[]>>(
    {},
  );
  const [childPages, setChildPages] = React.useState<
    Record<string, ChildPageState>
  >({});
  const [loadingIps, setLoadingIps] = React.useState<Set<string>>(
    () => new Set(),
  );
  const loadingIpsRef = React.useRef(new Set<string>());
  const generationRef = React.useRef(0);
  const filterKey = JSON.stringify([includeFilters, excludeFilters]);

  React.useEffect(() => {
    generationRef.current += 1;
    loadingIpsRef.current.clear();
    setExpandedIps(new Set());
    setHostsByIp({});
    setChildPages({});
    setLoadingIps(new Set());
  }, [filterKey]);

  const loadChildren = React.useCallback(
    async (ip: string, page: number) => {
      if (loadingIpsRef.current.has(ip)) return;
      const generation = generationRef.current;
      loadingIpsRef.current.add(ip);
      setLoadingIps((current) => new Set(current).add(ip));
      setChildPages((current) => ({
        ...current,
        [ip]: { pagination: current[ip]?.pagination ?? emptyPagination, error: null },
      }));

      try {
        const result = await readIpHosts(
          scanId,
          ip,
          page,
          includeFilters,
          excludeFilters,
        );
        if (generation !== generationRef.current) return;
        setHostsByIp((current) => ({
          ...current,
          [ip]: mergeHosts(current[ip] ?? [], result.hosts, page),
        }));
        if (result.pagination) {
          setChildPages((current) => ({
            ...current,
            [ip]: { pagination: result.pagination, error: null },
          }));
        }
      } catch (cause) {
        if (generation !== generationRef.current) return;
        setChildPages((current) => ({
          ...current,
          [ip]: {
            pagination: current[ip]?.pagination ?? emptyPagination,
            error:
              cause instanceof Error
                ? cause.message
                : "Unable to load subdomains.",
          },
        }));
      } finally {
        if (generation === generationRef.current) {
          loadingIpsRef.current.delete(ip);
          setLoadingIps((current) => {
            const next = new Set(current);
            next.delete(ip);
            return next;
          });
        }
      }
    },
    [excludeFilters, includeFilters, scanId],
  );

  const toggleIp = React.useCallback(
    (ip: string) => {
      const isExpanded = expandedIps.has(ip);
      setExpandedIps((current) => {
        const next = new Set(current);
        if (next.has(ip)) next.delete(ip);
        else next.add(ip);
        return next;
      });
      if (!isExpanded && !hostsByIp[ip] && !loadingIpsRef.current.has(ip)) {
        void loadChildren(ip, 1);
      }
    },
    [expandedIps, hostsByIp, loadChildren],
  );

  return { expandedIps, hostsByIp, childPages, loadingIps, loadChildren, toggleIp };
}
