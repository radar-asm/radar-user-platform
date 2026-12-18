"use client";

import type {
  HostDetailPayload,
  TargetData,
  VulnerabilityRecord,
} from "@/app/types";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { useHostDetail } from "./useHostDetail";
import { DrawerDetailCard } from "./drawer-detail-card";
import { LoadingSpinner } from "./drawer-detail-ui";

function getMissingSecurityHeaders(target: TargetData | undefined): string[] {
  if (!target) return [];

  const missingHeaders: string[] = [];
  if (!target.csp) missingHeaders.push("CSP");
  if (!target.xfo) missingHeaders.push("X-Frame-Options");
  if (!target.nosniff) missingHeaders.push("X-Content-Type-Options");
  return missingHeaders;
}

function DrawerContentBody({
  loading,
  error,
  payload,
  item,
  missingHeaders,
  affectedLabel,
}: {
  loading: boolean;
  error: string;
  payload: HostDetailPayload | null;
  item: ActionableHostDetailItem;
  missingHeaders: string[];
  affectedLabel: string;
}) {
  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <div className="flex justify-center items-center h-full w-full text-rose-600 font-sans text-xs">
        {error}
      </div>
    );
  }
  if (!payload) return null;

  return (
    <DrawerDetailCard
      payload={payload}
      missingHeaders={missingHeaders}
      vulnerabilities={payload.target.vulnerabilities ?? item.vulnerabilities}
      affectedLabel={affectedLabel}
    />
  );
}

export interface ActionableHostDetailItem {
  id: number | bigint;
  host: string;
  webserver: string | null | undefined;
  vulnerabilities: VulnerabilityRecord[];
}

export default function TableCellViewer({ item }: { item: ActionableHostDetailItem }) {
  const isMobile = useIsMobile();
  const { payload, loading, error, loadDetails, prefetchDetails } =
    useHostDetail(item.id);
  const target = payload?.target;
  const missingHeaders = getMissingSecurityHeaders(target);
  const assetWebserver = item.webserver ?? "";
  const serviceLabel =
    assetWebserver.length > 0 ? assetWebserver : "detected service";

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild className="text-xs">
        <Button
          onClick={loadDetails}
          onMouseEnter={prefetchDetails}
          disabled={loading}
          variant="link"
          className="p-0 h-auto text-left font-mono text-blue-600 hover:text-blue-700 transition-colors md:max-w-[200px] max-w-40 truncate font-semibold"
        >
          {item.host}
        </Button>
      </DrawerTrigger>
      <DrawerContent className="bg-white border-l border-slate-200 text-[#1a1f26] md:max-w-xl ml-auto h-full flex flex-col font-sans p-0 shadow-2xl">
        {target ? null : (
          <DrawerTitle className="sr-only">Inspect {item.host}</DrawerTitle>
        )}
        <DrawerContentBody
          loading={loading}
          error={error}
          payload={payload}
          item={item}
          missingHeaders={missingHeaders}
          affectedLabel={`${item.host} · ${serviceLabel}`}
        />
      </DrawerContent>
    </Drawer>
  );
}
