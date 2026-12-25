import { getActionablePortKey } from "./actionable-findings-formatters";
import {
  CollectionPager,
  EmptyFindingsState,
  FindingsPanel,
  type ActionableFindingsPageChange,
} from "./actionable-findings-ui";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";

function ExposedServiceRow({
  port,
}: {
  port: ActionableFindingsResponse["exposedPorts"][number];
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="font-mono text-xs font-medium text-slate-800">
          {String(port.port)}
          {port.service ? ` · ${port.service}` : ""}
        </p>
        <p className="text-[11px] text-slate-400">
          Protocol: {port.protocol === null ? "unknown" : String(port.protocol)}
        </p>
      </div>
      <span className="shrink-0 text-xs text-slate-600">
        {String(port.affectedSubdomains)} hosts
      </span>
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
            <ExposedServiceRow key={getActionablePortKey(port)} port={port} />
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
