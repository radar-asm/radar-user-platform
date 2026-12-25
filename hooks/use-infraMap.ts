"use client";

import type { InfrastructureMapResponse } from "@/components/(platform)/dashboard/infrastructure-map/infrastructure-map-contracts";
import { useCallback, useRef, useState } from "react";

type IpItem = InfrastructureMapResponse["ipInventory"]["items"][number];

interface InventoryPageResponse {
  ipInventory: {
    items: IpItem[];
    pagination: {
      page: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
      hasNext: boolean;
    };
  };
}

interface FetchAllState {
  status: "idle" | "loading" | "done" | "error" | "aborted";
  loaded: number;
  total: number;
  error: string | null;
}

const MAX_PAGES = 100;
const CONCURRENCY = 3;

export function useFetchAllInventory(
  fetcher: (
    page: number,
    signal: AbortSignal,
  ) => Promise<InventoryPageResponse>,
) {
  const [items, setItems] = useState<IpItem[]>([]);
  const [state, setState] = useState<FetchAllState>({
    status: "idle",
    loaded: 0,
    total: 0,
    error: null,
  });

  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const fetchAll = useCallback(
    async (initial?: InfrastructureMapResponse["ipInventory"]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const byIp = new Map<string, IpItem>();
      for (const row of initial?.items ?? []) {
        byIp.set(row.ip, row);
      }

      const firstPage =
        initial?.pagination.page === 1
          ? initial
          : (await fetcher(1, controller.signal)).ipInventory;

      if (controller.signal.aborted) return;

      for (const row of firstPage.items) {
        byIp.set(row.ip, row);
      }

      const totalItems = firstPage.pagination.totalItems;
      const totalPages = Math.min(firstPage.pagination.totalPages, MAX_PAGES);

      setItems(Array.from(byIp.values()));
      setState({
        status: totalPages > 1 ? "loading" : "done",
        loaded: byIp.size,
        total: totalItems,
        error: null,
      });

      try {
        for (let start = 2; start <= totalPages; start += CONCURRENCY) {
          if (controller.signal.aborted) {
            setState((s) => ({ ...s, status: "aborted" }));
            return;
          }

          const batchPages: number[] = [];
          for (let p = start; p < start + CONCURRENCY && p <= totalPages; p++) {
            batchPages.push(p);
          }

          const responses = await Promise.all(
            batchPages.map((p) => fetcher(p, controller.signal)),
          );

          for (const res of responses) {
            for (const row of res.ipInventory.items) {
              byIp.set(row.ip, row);
            }
          }

          setItems(Array.from(byIp.values()));
          setState({
            status: "loading",
            loaded: byIp.size,
            total: totalItems,
            error: null,
          });
        }

        setState({
          status: "done",
          loaded: byIp.size,
          total: totalItems,
          error: null,
        });
      } catch (err) {
        if (controller.signal.aborted) {
          setState((s) => ({ ...s, status: "aborted" }));
          return;
        }
        setState({
          status: "error",
          loaded: byIp.size,
          total: totalItems,
          error:
            err instanceof Error ? err.message : "Failed to fetch inventory",
        });
      }
    },
    [fetcher],
  );

  return { items, state, fetchAll, cancel };
}
