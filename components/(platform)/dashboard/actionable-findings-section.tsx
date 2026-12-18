"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ActionableFindingsResponseSchema } from "./actionableFindingsContracts";
import type { ActionableFindingsResponse } from "./actionableFindingsContracts";
import dynamic from "next/dynamic";
import { memo, useEffect, useState, type ReactNode } from "react";

const ActionableTargetDrawer = dynamic(
  () => import("../drawer/drawer").then((module) => module.default),
  {
    ssr: false,
    loading: () => (
      <span className="text-xs text-blue-600">Loading target details...</span>
    ),
  },
);

type Collection = "subdomains" | "ports" | "ips" | "changes";
type PageState = Record<Collection, number>;

const INITIAL_PAGES: PageState = {
  subdomains: 1,
  ports: 1,
  ips: 1,
  changes: 1,
};

function formatDeltaValue(value: string | null): string {
  if (value === null || value.trim() === "") return "—";

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item: unknown) => {
          if (typeof item === "object" && item !== null && "port" in item) {
            const port = item.port;
            const service = "service" in item ? item.service : null;
            return typeof port === "number"
              ? `${String(port)}${typeof service === "string" ? ` · ${service}` : ""}`
              : "Detected item";
          }
          if (typeof item === "object" && item !== null && "cveId" in item) {
            const cveId = typeof item.cveId === "string" ? item.cveId : "Changed CVE";
            const severity =
              "severity" in item && typeof item.severity === "string"
                ? ` (${item.severity})`
                : "";
            return `${cveId}${severity}`;
          }
          if (typeof item === "object" && item !== null && "name" in item) {
            const name = item.name;
            const version = "version" in item ? item.version : null;
            return typeof name === "string"
              ? `${name}${typeof version === "string" ? ` ${version}` : ""}`
              : "Changed technology";
          }
          if (typeof item === "string") return item;
          return "Changed item";
        })
        .slice(0, 4)
        .join(", ") + (parsed.length > 4 ? ` +${String(parsed.length - 4)} more` : "");
    }
  } catch {
    return value.length > 90 ? `${value.slice(0, 87)}...` : value;
  }

  return value.length > 90 ? `${value.slice(0, 87)}...` : value;
}

function CollectionPager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-end gap-2 pt-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-xs text-slate-500">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

function ActionableFindingsSkeleton() {
  return (
    <section className="space-y-3" aria-label="Loading actionable findings">
      <div className="grid gap-3 md:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="border border-slate-200 bg-white p-4 space-y-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-14" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="border border-slate-200 bg-white p-4 space-y-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

function FindingsPanel({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {title}
        </h3>
        {count !== undefined ? (
          <span className="font-mono text-xs text-slate-500">{count}</span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <p className="py-5 text-center text-xs text-slate-400">{label}</p>
  );
}

function ActionableFindingsContent({
  data,
  onPageChange,
}: {
  data: ActionableFindingsResponse;
  onPageChange: (collection: Collection, page: number) => void;
}) {
  return (
    <section className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          ["High-exposure subdomains", data.summary.exposedSubdomainsTotal],
          ["Relevant services", data.summary.exposedServicesTotal],
          ["Unique CVEs", data.summary.uniqueCvesTotal],
          ["IPs", data.summary.totalIps],
          ["Relevant changes", data.summary.relevantChangesTotal],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              {String(label)}
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-900">
              {String(value)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <FindingsPanel
          title="High-exposure subdomains"
          count={data.summary.exposedSubdomainsTotal}
        >
          {data.exposedSubdomains.length === 0 ? (
            <EmptyState
              label="No high-priority subdomains in the latest completed scan."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.exposedSubdomains.map((subdomain) => (
                <div
                  key={subdomain.subdomainId}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
                >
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
                        No non-web ports detected
                      </span>
                    ) : (
                      subdomain.ports.map((port) => (
                        <Badge
                          key={`${port.port}-${port.protocol ?? "unknown"}-${port.service ?? "unknown"}`}
                          variant="outline"
                          className="border-slate-200 bg-slate-50 font-mono text-[10px] text-slate-700"
                        >
                          {port.port}{port.service ? ` · ${port.service}` : ""}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <CollectionPager
            page={data.exposedSubdomainsPagination.page}
            totalPages={data.exposedSubdomainsPagination.totalPages}
            onChange={(page) => onPageChange("subdomains", page)}
          />
        </FindingsPanel>

        <FindingsPanel
          title="Exposed services"
          count={data.summary.exposedServicesTotal}
        >
          {data.exposedPorts.length === 0 ? (
            <EmptyState label="No relevant non-web services detected." />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.exposedPorts.map((port) => (
                <div
                  key={`${port.port}-${port.protocol ?? "unknown"}-${port.service ?? "unknown"}`}
                  className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium text-slate-800">
                      {port.port}{port.service ? ` · ${port.service}` : ""}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Protocol: {port.protocol ?? "unknown"}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-600">
                    {port.affectedSubdomains} hosts
                  </span>
                </div>
              ))}
            </div>
          )}
          <CollectionPager
            page={data.exposedPortsPagination.page}
            totalPages={data.exposedPortsPagination.totalPages}
            onChange={(page) => onPageChange("ports", page)}
          />
        </FindingsPanel>

        <FindingsPanel title="Vulnerabilities" count={data.summary.uniqueCvesTotal}>
          {data.cves.length === 0 ? (
            <EmptyState label="No CVEs identified in the latest completed scan." />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.cves.map((cve) => (
                <div
                  key={cve.cveId}
                  className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-slate-800">
                      {cve.cveId}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {cve.affectedSubdomains} affected subdomains
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {cve.score !== null ? (
                      <span className="font-mono text-xs text-slate-600">
                        {cve.score.toFixed(1)}
                      </span>
                    ) : null}
                    <Badge
                      variant="outline"
                      className="border-slate-200 bg-slate-50 text-slate-700"
                    >
                      {cve.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </FindingsPanel>

        <FindingsPanel title="IP distribution" count={data.summary.totalIps}>
          {data.ipDistribution.length === 0 ? (
            <EmptyState label="No IP addresses available in the latest completed scan." />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.ipDistribution.map((entry) => (
                <div key={entry.ip} className="py-3 first:pt-0 last:pb-0">
                  <p className="font-mono text-xs font-semibold text-slate-800">
                    {entry.ip}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span>{entry.subdomainsTotal} subdomains</span>
                    <span>{entry.subdomainsWithFindings} with findings</span>
                    <span className="text-emerald-700">+{entry.delta.added}</span>
                    <span className="text-rose-700">-{entry.delta.removed}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <CollectionPager
            page={data.ipDistributionPagination.page}
            totalPages={data.ipDistributionPagination.totalPages}
            onChange={(page) => onPageChange("ips", page)}
          />
        </FindingsPanel>

        <div className="xl:col-span-2">
          <FindingsPanel
            title="Relevant changes"
            count={data.summary.relevantChangesTotal}
          >
            {data.changes.length === 0 ? (
              <EmptyState
                label="No relevant changes recorded for the latest completed scan."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {data.changes.map((change, index) => (
                  <div
                    key={`${change.hostname}-${change.field ?? change.changeType}-${index}`}
                    className="grid gap-2 py-3 first:pt-0 last:pb-0 md:grid-cols-[minmax(140px,0.7fr)_minmax(0,1.3fr)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {change.hostname}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {change.changeType === 1
                          ? "New subdomain"
                          : change.changeType === 2
                            ? "Removed subdomain"
                            : change.field ?? "Changed"}
                      </p>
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
                ))}
              </div>
            )}
            <CollectionPager
              page={data.changesPagination.page}
              totalPages={data.changesPagination.totalPages}
              onChange={(page) => onPageChange("changes", page)}
            />
          </FindingsPanel>
        </div>
      </div>
    </section>
  );
}

export const ActionableFindingsSection = memo(function ActionableFindingsSection({
  organizationId,
  scanActive,
}: {
  organizationId?: number | undefined;
  scanActive: boolean;
}) {
  const [data, setData] = useState<ActionableFindingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pages, setPages] = useState<PageState>(INITIAL_PAGES);
  const { subdomains, ports, ips, changes } = pages;

  useEffect(() => {
    if (scanActive) {
      setData(null);
      setLoading(false);
      setError(null);
      setPages(INITIAL_PAGES);
      return;
    }
    if (!organizationId) {
      setData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const searchParams = new URLSearchParams({
      orgId: String(organizationId),
      subdomainsPage: String(subdomains),
      portsPage: String(ports),
      ipsPage: String(ips),
      changesPage: String(changes),
      pageSize: "10",
    });

    setLoading(true);
    setError(null);
    void fetch(`/api/organization/actionable-findings?${searchParams.toString()}`, {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (response) => {
        const body: unknown = await response.json();
        if (!response.ok) {
          throw new Error("Unable to load actionable findings.");
        }
        const parsed = ActionableFindingsResponseSchema.safeParse(body);
        if (!parsed.success) {
          throw new Error("The actionable findings response is invalid.");
        }
        return parsed.data;
      })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          console.error("[Actionable Findings] Request failed:", reason);
          setError(
            reason instanceof Error
              ? reason.message
              : "Unable to load actionable findings.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [changes, ips, organizationId, ports, scanActive, subdomains]);

  function changePage(collection: Collection, page: number) {
    setPages((current) => ({ ...current, [collection]: page }));
  }

  if (scanActive || loading) return <ActionableFindingsSkeleton />;
  if (error) {
    return (
      <section className="border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Actionable findings
        </h3>
        <p role="alert" className="mt-2 text-xs text-rose-600">{error}</p>
      </section>
    );
  }
  if (!data) return null;

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Actionable findings
        </h2>
        <p className="text-xs text-slate-400">
          Prioritized exposure and relevant changes from the latest completed scan.
        </p>
      </div>
      <ActionableFindingsContent data={data} onPageChange={changePage} />
    </section>
  );
});
