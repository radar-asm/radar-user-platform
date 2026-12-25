"use client";

import type { HostDetailPayload } from "@/app/types";
import { parseHostDetailResponse } from "@/components/(platform)/drawer/contracts";
import * as React from "react";

const detailCache = new Map<number | bigint, HostDetailPayload>();
const detailPromises = new Map<
  number | bigint,
  Promise<HostDetailPayload | null>
>();

async function fetchHostDetail(
  assetId: number | bigint,
): Promise<HostDetailPayload | null> {
  const cachedDetail = detailCache.get(assetId);
  if (cachedDetail) return cachedDetail;

  const pendingRequest = detailPromises.get(assetId);
  if (pendingRequest) return pendingRequest;

  const searchParams = new URLSearchParams({ scanId: String(assetId) });
  const request = fetch(`/api/scanById?${searchParams.toString()}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `Host detail request failed with status ${String(response.status)}`,
        );
      }

      const body: unknown = await response.json();
      const detail = parseHostDetailResponse(body);
      if (detail) detailCache.set(assetId, detail);
      return detail;
    })
    .finally(() => {
      detailPromises.delete(assetId);
    });

  detailPromises.set(assetId, request);
  return request;
}

async function fetchHostDetailWithRetry(
  assetId: number | bigint,
): Promise<HostDetailPayload | null> {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const detail = await fetchHostDetail(assetId);
    if (detail) return detail;
    if (attempt < 5) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  return null;
}

export function useHostDetail(assetId: number | bigint) {
  const [payload, setPayload] = React.useState<HostDetailPayload | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const loadDetails = React.useCallback(() => {
    setError("");
    const cachedDetail = detailCache.get(assetId);
    if (cachedDetail) {
      setPayload(cachedDetail);
      return;
    }

    setLoading(true);
    void fetchHostDetailWithRetry(assetId)
      .then((detail) => {
        if (detail) {
          setPayload(detail);
        } else {
          setError("Please try again shortly.");
        }
      })
      .catch((reason: unknown) => {
        console.error("Unable to load target details:", reason);
        setError("Unable to load target details");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [assetId]);

  const prefetchDetails = React.useCallback(() => {
    if (detailCache.has(assetId)) return;

    void fetchHostDetail(assetId).catch((reason: unknown) => {
      console.error("Unable to prefetch target details:", reason);
    });
  }, [assetId]);

  return { payload, loading, error, loadDetails, prefetchDetails };
}
