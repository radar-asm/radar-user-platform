import { useMemo } from "react";
import { getActionablePortKey } from "./actionable-findings-formatters";
import { CollectionPager, EmptyFindingsState, FindingsPanel, type ActionableFindingsPageChange } from "./actionable-findings-ui";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";

type ExposedPort = ActionableFindingsResponse["exposedPorts"][number];

function getPortBarClass(port: number): string {
  if (port === 3306 || port === 5432 || port === 21) return "bg-rose-500";
  if (port === 9100 || port === 8080) return "bg-amber-500";
  return "bg-sky-600";
}

function ExposedServiceBarRow({
  port,
  maxHosts,
}: {
  port: ExposedPort;
  maxHosts: number;
}) {
  const widthPct = Math.max(4, Math.round((port.affectedSubdomains / maxHosts) * 100));
  const protocolLabel = port.protocol === null ? "unknown" : String(port.protocol);

  return (
    <div className="space-y-1 py-2 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0 truncate">
          <span className="font-mono text-xs font-medium text-slate-900">
            {String(port.port)}
          </span>
          {port.service ? (
            <span className="ml-1.5 text-xs text-slate-600">{port.service}</span>
          ) : null}
          <span className="ml-1.5 text-[11px] text-slate-400">
            · proto {protocolLabel}
          </span>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-slate-700">
          {String(port.affectedSubdomains)} hosts
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${getPortBarClass(port.port)}`}
          style={{ width: `${String(widthPct)}%` }}
        />
      </div>
    </div>
  );
}

export function ExposedServicesPanel({
  data,
  onPageChange,
}: {
  data: ActionableFindingsResponse;
  onPageChange: ActionableFindingsPageChange;
}) {
  const maxHosts = useMemo(
    () => Math.max(1, ...data.exposedPorts.map((p) => p.affectedSubdomains)),
    [data.exposedPorts],
  );
  return (
    <FindingsPanel
      title="Exposed services"
      count={data.summary.exposedServicesTotal}
    >
      {data.exposedPorts.length === 0 ? (
        <EmptyFindingsState label="No sensitive services detected." />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.exposedPorts.map((port) => (
            <ExposedServiceBarRow
              key={getActionablePortKey(port)}
              port={port}
              maxHosts={maxHosts}
            />
          ))}
        </div>
      )}
      <CollectionPager
        collection="ports"
        pagination={data.exposedPortsPagination}
        onPageChange={onPageChange}
      />
    </FindingsPanel>
  );
}