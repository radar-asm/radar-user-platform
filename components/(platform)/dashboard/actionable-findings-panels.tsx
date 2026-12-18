import { Badge } from "@/components/ui/badge";
import dynamic from "next/dynamic";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";
import {
  formatDeltaValue,
  getActionableChangeKey,
  getActionablePortKey,
} from "./actionable-findings-formatters";
import {
  CollectionPager,
  EmptyFindingsState,
  FindingsPanel,
} from "./actionable-findings-ui";
import type { ActionableFindingsCollection } from "./actionable-findings-api";

const ActionableTargetDrawer = dynamic(
  () => import("../drawer/drawer").then((module) => module.default),
  {
    ssr: false,
    loading: () => (
      <span className="text-xs text-blue-600">Loading target details...</span>
    ),
  },
);

type PageChangeHandler = (
  collection: ActionableFindingsCollection,
  page: number,
) => void;

function ActionableSubdomainRow({
  subdomain,
}: {
  subdomain: ActionableFindingsResponse["exposedSubdomains"][number];
}) {
  return (
    <div className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <ActionableTargetDrawer
          item={{
            id: subdomain.subdomainId,
            host: subdomain.hostname,
            webserver: null,
            vulnerabilities: [],
          }}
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
  onPageChange: PageChangeHandler;
}) {
  return (
    <FindingsPanel
      title="High-exposure subdomains"
      count={data.summary.exposedSubdomainsTotal}
    >
      {data.exposedSubdomains.length === 0 ? (
        <EmptyFindingsState label="No high-priority subdomains in the latest completed scan." />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.exposedSubdomains.map((subdomain) => (
            <ActionableSubdomainRow
              key={subdomain.subdomainId}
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
  onPageChange: PageChangeHandler;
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

function VulnerabilityRow({
  vulnerability,
}: {
  vulnerability: ActionableFindingsResponse["cves"][number];
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="font-mono text-xs font-semibold text-slate-800">
          {vulnerability.cveId}
        </p>
        <p className="text-[11px] text-slate-400">
          {String(vulnerability.affectedSubdomains)} affected subdomains
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {vulnerability.score !== null ? (
          <span className="font-mono text-xs text-slate-600">
            {vulnerability.score.toFixed(1)}
          </span>
        ) : null}
        <Badge
          variant="outline"
          className="border-slate-200 bg-slate-50 text-slate-700"
        >
          {vulnerability.severity}
        </Badge>
      </div>
    </div>
  );
}

export function VulnerabilitiesPanel({
  data,
}: {
  data: ActionableFindingsResponse;
}) {
  return (
    <FindingsPanel
      title="Vulnerabilities"
      count={data.summary.uniqueCvesTotal}
    >
      {data.cves.length === 0 ? (
        <EmptyFindingsState label="No CVEs identified in the latest completed scan." />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.cves.map((vulnerability) => (
            <VulnerabilityRow
              key={vulnerability.cveId}
              vulnerability={vulnerability}
            />
          ))}
        </div>
      )}
    </FindingsPanel>
  );
}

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
  onPageChange: PageChangeHandler;
}) {
  return (
    <FindingsPanel title="IP distribution" count={data.summary.totalIps}>
      {data.ipDistribution.length === 0 ? (
        <EmptyFindingsState label="No IP addresses available in the latest completed scan." />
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

function RelevantChangeRow({
  change,
}: {
  change: ActionableFindingsResponse["changes"][number];
}) {
  const changeLabel =
    change.changeType === 1
      ? "New subdomain"
      : change.changeType === 2
        ? "Removed subdomain"
        : change.field ?? "Changed";

  return (
    <div className="grid gap-2 py-3 first:pt-0 last:pb-0 md:grid-cols-[minmax(140px,0.7fr)_minmax(0,1.3fr)]">
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-slate-800">
          {change.hostname}
        </p>
        <p className="text-[11px] text-slate-400">{changeLabel}</p>
      </div>
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        <div className="min-w-0">
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">
            Previous
          </span>
          <p className="break-words text-xs text-slate-600">
            {formatDeltaValue(change.previousValue)}
          </p>
        </div>
        <div className="min-w-0">
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">
            New
          </span>
          <p className="break-words text-xs text-slate-700">
            {formatDeltaValue(change.newValue)}
          </p>
        </div>
      </div>
    </div>
  );
}

export function RelevantChangesPanel({
  data,
  onPageChange,
}: {
  data: ActionableFindingsResponse;
  onPageChange: PageChangeHandler;
}) {
  return (
    <FindingsPanel
      title="Relevant changes"
      count={data.summary.relevantChangesTotal}
    >
      {data.changes.length === 0 ? (
        <EmptyFindingsState label="No relevant changes recorded for the latest completed scan." />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.changes.map((change, index) => (
            <RelevantChangeRow
              key={getActionableChangeKey(
                change.hostname,
                change.field,
                change.changeType,
                index,
              )}
              change={change}
            />
          ))}
        </div>
      )}
      <CollectionPager
        collection="changes"
        pagination={data.changesPagination}
        onPageChange={onPageChange}
      />
    </FindingsPanel>
  );
}
