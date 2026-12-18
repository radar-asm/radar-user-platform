import type { ActionableFindingsResponse } from "./actionableFindingsContracts";
import {
  CollectionPager,
  EmptyFindingsState,
  FindingsPanel,
  type ActionableFindingsPageChange,
} from "./actionable-findings-ui";

function IpDistributionRow({
  entry,
}: {
  entry: ActionableFindingsResponse["ipDistribution"][number];
}) {
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <p className="font-mono text-xs font-semibold text-slate-800">
        {entry.ip}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
        <span>{String(entry.subdomainsTotal)} subdomains</span>
        <span>{String(entry.subdomainsWithFindings)} with findings</span>
        <span className="text-emerald-700">+{String(entry.delta.added)}</span>
        <span className="text-rose-700">-{String(entry.delta.removed)}</span>
      </div>
    </div>
  );
}

export function IpDistributionPanel({
  data,
  onPageChange,
}: {
  data: ActionableFindingsResponse;
  onPageChange: ActionableFindingsPageChange;
}) {
  return (
    <FindingsPanel title="IP distribution" count={data.summary.totalIps}>
      {data.ipDistribution.length === 0 ? (
        <EmptyFindingsState
          label="No IP addresses available in the latest completed scan."
        />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.ipDistribution.map((entry) => (
            <IpDistributionRow key={entry.ip} entry={entry} />
          ))}
        </div>
      )}
      <CollectionPager
        collection="ips"
        pagination={data.ipDistributionPagination}
        onPageChange={onPageChange}
      />
    </FindingsPanel>
  );
}
