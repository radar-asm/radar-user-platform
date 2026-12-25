"use client";

import { fetchInfrastructureMap } from "@/components/(platform)/dashboard/infrastructure-map/infrastructure-map-api";
import type {
  InfrastructureMapFilters,
  InfrastructureMapResponse,
} from "@/components/(platform)/dashboard/infrastructure-map/infrastructure-map-contracts";
import { useEffect, useMemo, useState } from "react";

type Resource =
  | { key: string; status: "success"; data: InfrastructureMapResponse }
  | { key: string; status: "error"; message: string };

export function useInfrastructureMap({
  organizationId,
  scanId,
  scanActive,
  filters,
  page,
}: {
  organizationId: number | undefined;
  scanId: number | null;
  scanActive: boolean;
  filters: InfrastructureMapFilters;
  page: number;
}) {
  const query = useMemo(() => {
    if (organizationId === undefined || scanActive) return null;
    const key = JSON.stringify([organizationId, scanId, filters, page]);
    return {
      organizationId,
      page,
      pageSize: 50,
      filters,
      key,
    };
  }, [organizationId, scanId, scanActive, filters, page]);
  const [resource, setResource] = useState<Resource | null>(null);

  useEffect(() => {
    if (query === null) return;
    const controller = new AbortController();
    void fetchInfrastructureMap(query, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResource({ key: query.key, status: "success", data });
        }
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          reason instanceof Error
            ? reason.message
            : "Unable to load infrastructure intelligence.";
        setResource({ key: query.key, status: "error", message });
      });
    return () => {
      controller.abort();
    };
  }, [query]);

  const current =
    query !== null && resource?.key === query.key ? resource : null;
  return {
    data: current?.status === "success" ? current.data : null,
    error: current?.status === "error" ? current.message : null,
    loading: query !== null && current === null,
  };
}
