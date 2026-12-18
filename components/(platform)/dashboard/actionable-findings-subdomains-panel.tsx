import { Badge } from "@/components/ui/badge";
import dynamic from "next/dynamic";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";
import { getActionablePortKey } from "./actionable-findings-formatters";
import { HostAssetSchema } from "./utils";
import {
  CollectionPager,
  EmptyFindingsState,
  FindingsPanel,
  type ActionableFindingsPageChange,
} from "./actionable-findings-ui";

const ActionableTargetDrawer = dynamic(
  () => import("../drawer/drawer").then((module) => module.default),
  {
    ssr: false,
    loading: () => (
      <span className="text-xs text-blue-600">Loading target details...</span>
    ),
  },
);

function ActionableSubdomainRow({
  subdomain,
  scanId,
}: {
  subdomain: ActionableFindingsResponse["exposedSubdomains"][number];
  scanId: number | null;
}) {
  const drawerItem = HostAssetSchema.parse({
    id: subdomain.subdomainId,
    scanId: scanId ?? 0,
    host: subdomain.hostname,
    status: "DONE",
    webserver: null,
    vulnerabilities: [],
  });

  return (
    <div className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <ActionableTargetDrawer
          item={drawerItem}
        />
        <Badge
          variant="outline"
          className="shrink-0 border-rose-200 bg-rose-50 text-rose-700"
        >
          HIGH
        </Badge>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {subdomain.ports.length === 0 ? (
          <span className="text-[11px] text-slate-400">
            No sensitive ports detected
          </span>
        ) : (
          subdomain.ports.map((port) => (
            <Badge
              key={getActionablePortKey(port)}
              variant="outline"
              className="border-slate-200 bg-slate-50 font-mono text-[10px] text-slate-700"
            >
              {String(port.port)}
              {port.service ? ` · ${port.service}` : ""}
            </Badge>
          ))
        )}
      </div>
    </div>
  );
}

export function HighExposureSubdomainsPanel({
  data,
  onPageChange,
}: {
  data: ActionableFindingsResponse;
  onPageChange: ActionableFindingsPageChange;
}) {
  return (
    <FindingsPanel
      title="High-exposure subdomains"
      count={data.summary.exposedSubdomainsTotal}
    >
      {data.exposedSubdomains.length === 0 ? (
        <EmptyFindingsState
          label="No high-priority subdomains in the latest completed scan."
        />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.exposedSubdomains.map((subdomain) => (
            <ActionableSubdomainRow
              key={subdomain.subdomainId}
              scanId={data.scanId}
              subdomain={subdomain}
            />
          ))}
        </div>
      )}
      <CollectionPager
        collection="subdomains"
        pagination={data.exposedSubdomainsPagination}
        onPageChange={onPageChange}
      />
    </FindingsPanel>
  );
}
