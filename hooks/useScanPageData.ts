"use client";

import type { ScanPagination } from "@/app/types";

import { parseScanResponse } from "../components/(platform)/dashboard/scannerContracts";

import {
  appendScanFilters,
  type FilterSelections,
} from "@/components/(platform)/dashboard/data-table/data-table-filter-model";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import * as React from "react";

export type PageDirection = "previous" | "next" | "replace";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

interface UseScanPageDataOptions {
  data: HostAsset[];
  excludeFilters: FilterSelections;
  includeFilters: FilterSelections;
  initialPagination?: ScanPagination | undefined;
  scanId?: number | string | undefined;
}

interface ScanPage {
  hosts: HostAsset[];
  pagination?: ScanPagination | undefined;
}

interface UseScanPageDataResult {
  pageData: HostAsset[] | null;
  pageInfo: ScanPagination | undefined;
  pageLoading: boolean;
  pageError: string | null;
  firstLoadedPage: number;
  lastLoadedPage: number;
  loadPage: (page: number, direction: PageDirection) => void;
}

interface PageLoadHandlerOptions extends UseScanPageDataOptions {
  pageInfo: ScanPagination | undefined;
  setPageData: React.Dispatch<React.SetStateAction<HostAsset[] | null>>;
  setPageInfo: React.Dispatch<React.SetStateAction<ScanPagination | undefined>>;
  setPageLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setPageError: React.Dispatch<React.SetStateAction<string | null>>;
  setFirstLoadedPage: React.Dispatch<React.SetStateAction<number>>;
  setLastLoadedPage: React.Dispatch<React.SetStateAction<number>>;
  pageLoadingRef: React.RefObject<boolean>;
  pageRequestIdRef: React.RefObject<number>;
}

function getResponseErrorMessage(value: unknown): string | undefined {
  if (!isRecord(value)) return undefined;

  const message = value["message"];
  if (typeof message === "string" && message.length > 0) return message;

  const error = value["error"];
  return typeof error === "string" && error.length > 0 ? error : undefined;
}

async function fetchScanPage(
  scanId: number | string,
  page: number,
  pageInfo: ScanPagination,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
): Promise<ScanPage> {
  const params = new URLSearchParams({
    scanId: String(scanId),
    page: String(page),
    limit: String(pageInfo.limit),
  });
  appendScanFilters(params, includeFilters, excludeFilters);

  const response = await fetch(`/api/scan?${params.toString()}`);
  const responseBody: unknown = await response.json();
  if (!response.ok) {
    throw new Error(
      getResponseErrorMessage(responseBody) ?? "Unable to load this page.",
    );
  }

  const parsed = parseScanResponse(responseBody);
  return {
    hosts: parsed.hosts,
    ...(parsed.pagination ? { pagination: parsed.pagination } : {}),
  };
}

function mergePageHosts(
  currentPageData: HostAsset[] | null,
  initialData: HostAsset[],
  pageHosts: HostAsset[],
  direction: PageDirection,
): HostAsset[] {
  if (direction === "replace") return pageHosts;

  const existingData = currentPageData ?? initialData;
  const existingHosts = new Set(existingData.map((host) => host.host));
  const newHosts = pageHosts.filter((host) => !existingHosts.has(host.host));

  return direction === "previous"
    ? [...newHosts, ...existingData]
    : [...existingData, ...newHosts];
}

function updateLoadedPage(
  direction: PageDirection,
  page: number,
  setFirstLoadedPage: React.Dispatch<React.SetStateAction<number>>,
  setLastLoadedPage: React.Dispatch<React.SetStateAction<number>>,
) {
  if (direction === "replace") {
    setFirstLoadedPage(page);
    setLastLoadedPage(page);
  } else if (direction === "previous") {
    setFirstLoadedPage(page);
  } else {
    setLastLoadedPage(page);
  }
}

function getUpdatedPageInfo(
  responsePagination: ScanPagination | undefined,
  pageInfo: ScanPagination,
  page: number,
): ScanPagination {
  return (
    responsePagination ?? {
      ...pageInfo,
      page,
      hasPrevious: page > 1,
      hasNext: page < pageInfo.totalPages,
    }
  );
}

function runPageRequest(
  options: PageLoadHandlerOptions & {
    page: number;
    direction: PageDirection;
    pageInfo: ScanPagination;
    scanId: number | string;
  },
) {
  const {
    data,
    excludeFilters,
    includeFilters,
    scanId,
    page,
    pageInfo,
    direction,
    pageLoadingRef,
    pageRequestIdRef,
    setPageData,
    setPageInfo,
    setPageLoading,
    setPageError,
    setFirstLoadedPage,
    setLastLoadedPage,
  } = options;
  const requestId = pageRequestIdRef.current + 1;
  pageRequestIdRef.current = requestId;
  pageLoadingRef.current = true;
  setPageLoading(true);
  setPageError(null);

  void fetchScanPage(scanId, page, pageInfo, includeFilters, excludeFilters)
    .then((responsePage) => {
      if (requestId !== pageRequestIdRef.current) return;
      setPageData((currentData) =>
        mergePageHosts(currentData, data, responsePage.hosts, direction),
      );
      setPageInfo(getUpdatedPageInfo(responsePage.pagination, pageInfo, page));
      updateLoadedPage(direction, page, setFirstLoadedPage, setLastLoadedPage);
    })
    .catch((error: unknown) => {
      if (requestId !== pageRequestIdRef.current) return;
      setPageError(
        error instanceof Error ? error.message : "Unable to load this page.",
      );
    })
    .finally(() => {
      if (requestId !== pageRequestIdRef.current) return;
      pageLoadingRef.current = false;
      setPageLoading(false);
    });
}

function usePageLoadHandler(options: PageLoadHandlerOptions) {
  const {
    data,
    excludeFilters,
    includeFilters,
    pageInfo,
    scanId,
    pageLoadingRef,
    pageRequestIdRef,
    setPageData,
    setPageInfo,
    setPageLoading,
    setPageError,
    setFirstLoadedPage,
    setLastLoadedPage,
  } = options;

  return React.useCallback(
    (page: number, direction: PageDirection) => {
      if (
        !scanId ||
        !pageInfo ||
        !canLoadPage(page, pageInfo, pageLoadingRef)
      ) {
        return;
      }

      runPageRequest({
        data,
        excludeFilters,
        includeFilters,
        pageInfo,
        scanId,
        setPageData,
        setPageInfo,
        setPageLoading,
        setPageError,
        setFirstLoadedPage,
        setLastLoadedPage,
        pageLoadingRef,
        pageRequestIdRef,
        page,
        direction,
      });
    },
    [
      data,
      excludeFilters,
      includeFilters,
      pageInfo,
      pageLoadingRef,
      pageRequestIdRef,
      scanId,
      setPageData,
      setPageInfo,
      setPageLoading,
      setPageError,
      setFirstLoadedPage,
      setLastLoadedPage,
    ],
  );
}

function canLoadPage(
  page: number,
  pageInfo: ScanPagination,
  pageLoadingRef: React.RefObject<boolean>,
): boolean {
  return !pageLoadingRef.current && page >= 1 && page <= pageInfo.totalPages;
}

export function useScanPageData(
  options: UseScanPageDataOptions,
): UseScanPageDataResult {
  const [pageData, setPageData] = React.useState<HostAsset[] | null>(null);
  const [pageInfo, setPageInfo] = React.useState(options.initialPagination);
  const [pageLoading, setPageLoading] = React.useState(false);
  const [pageError, setPageError] = React.useState<string | null>(null);
  const [firstLoadedPage, setFirstLoadedPage] = React.useState(
    options.initialPagination?.page ?? 1,
  );
  const [lastLoadedPage, setLastLoadedPage] = React.useState(
    options.initialPagination?.page ?? 1,
  );
  const pageLoadingRef = React.useRef(false);
  const pageRequestIdRef = React.useRef(0);

  React.useEffect(
    () => () => {
      pageRequestIdRef.current += 1;
      pageLoadingRef.current = false;
    },
    [],
  );

  const loadPage = usePageLoadHandler({
    ...options,
    pageInfo,
    setPageData,
    setPageInfo,
    setPageLoading,
    setPageError,
    setFirstLoadedPage,
    setLastLoadedPage,
    pageLoadingRef,
    pageRequestIdRef,
  });

  return {
    pageData,
    pageInfo,
    pageLoading,
    pageError,
    firstLoadedPage,
    lastLoadedPage,
    loadPage,
  };
}

export function useSettledPageFilters(
  filterKey: string,
  enabled: boolean,
  pageLoading: boolean,
  loadPage: (page: number, direction: PageDirection) => void,
) {
  const [settledFilterKey, setSettledFilterKey] = React.useState(filterKey);
  const previousFilterKey = React.useRef(settledFilterKey);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledFilterKey(filterKey);
    }, 350);
    return () => {
      window.clearTimeout(timer);
    };
  }, [filterKey]);

  React.useEffect(() => {
    if (
      previousFilterKey.current === settledFilterKey ||
      !enabled ||
      pageLoading
    ) {
      return;
    }
    previousFilterKey.current = settledFilterKey;
    loadPage(1, "replace");
  }, [enabled, loadPage, pageLoading, settledFilterKey]);
}
