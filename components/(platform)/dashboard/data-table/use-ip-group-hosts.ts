"use client";

import type { ScanPagination } from "@/app/types";
import type { FilterSelections } from "@/components/(platform)/dashboard/data-table/data-table-filter-model";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import { readIpHosts, type ChildPageState } from "./ip-grouped-data-api";
import * as React from "react";

interface UseIpGroupHostsOptions {
  scanId: number | string;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
}

interface ChildLoaderOptions extends UseIpGroupHostsOptions {
  setHostsByIp: React.Dispatch<React.SetStateAction<Record<string, HostAsset[]>>>;
  setChildPages: React.Dispatch<React.SetStateAction<Record<string, ChildPageState>>>;
  setLoadingIps: React.Dispatch<React.SetStateAction<Set<string>>>;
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
  return [...current, ...incoming.filter((host) => !knownHosts.has(host.host))];
}

async function fetchChildPage(
  options: ChildLoaderOptions & {
    ip: string;
    page: number;
    generation: number;
    generationRef: React.RefObject<number>;
    loadingIpsRef: React.RefObject<Set<string>>;
  },
) {
  const {
    scanId,
    ip,
    page,
    includeFilters,
    excludeFilters,
    generation,
    generationRef,
    loadingIpsRef,
    setHostsByIp,
    setChildPages,
    setLoadingIps,
  } = options;
  if (loadingIpsRef.current.has(ip)) return;
  loadingIpsRef.current.add(ip);
  setLoadingIps((current) => new Set(current).add(ip));
  setChildPages((current) => ({
    ...current,
    [ip]: { pagination: current[ip]?.pagination ?? emptyPagination, error: null },
  }));

  try {
    const result = await readIpHosts(scanId, ip, page, includeFilters, excludeFilters);
    if (generation !== generationRef.current) return;
    setHostsByIp((current) => ({
      ...current,
      [ip]: mergeHosts(current[ip] ?? [], result.hosts, page),
    }));
    const pagination = result.pagination;
    if (pagination) {
      setChildPages((current) => ({
        ...current,
        [ip]: { pagination, error: null },
      }));
    }
  } catch (cause) {
    if (generation !== generationRef.current) return;
    setChildPages((current) => ({
      ...current,
      [ip]: {
        pagination: current[ip]?.pagination ?? emptyPagination,
        error: cause instanceof Error ? cause.message : "Unable to load subdomains.",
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
}

function useChildPageLoader(options: ChildLoaderOptions) {
  const { scanId, includeFilters, excludeFilters } = options;
  const { setHostsByIp, setChildPages, setLoadingIps } = options;
  const generationRef = React.useRef(0);
  const loadingIpsRef = React.useRef(new Set<string>());
  const filterKey = JSON.stringify([includeFilters, excludeFilters]);

  React.useEffect(() => {
    generationRef.current += 1;
    loadingIpsRef.current.clear();
    setHostsByIp({});
    setChildPages({});
    setLoadingIps(new Set());
  }, [filterKey, setChildPages, setHostsByIp, setLoadingIps]);

  return React.useCallback(
    (ip: string, page: number) => {
      void fetchChildPage({
        scanId,
        includeFilters,
        excludeFilters,
        setHostsByIp,
        setChildPages,
        setLoadingIps,
        ip,
        page,
        generation: generationRef.current,
        generationRef,
        loadingIpsRef,
      });
    },
    [excludeFilters, includeFilters, scanId, setChildPages, setHostsByIp, setLoadingIps],
  );
}

export function useIpGroupHosts(options: UseIpGroupHostsOptions) {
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
  const loadChildren = useChildPageLoader({
    ...options,
    setHostsByIp,
    setChildPages,
    setLoadingIps,
  });

  React.useEffect(() => {
    setExpandedIps(new Set());
  }, [options.includeFilters, options.excludeFilters]);

  const toggleIp = React.useCallback(
    (ip: string) => {
      const isExpanded = expandedIps.has(ip);
      setExpandedIps((current) => {
        const next = new Set(current);
        if (next.has(ip)) next.delete(ip);
        else next.add(ip);
        return next;
      });
      if (!isExpanded && !hostsByIp[ip] && !loadingIps.has(ip)) {
        loadChildren(ip, 1);
      }
    },
    [expandedIps, hostsByIp, loadingIps, loadChildren],
  );

  return { expandedIps, hostsByIp, childPages, loadingIps, loadChildren, toggleIp };
}
