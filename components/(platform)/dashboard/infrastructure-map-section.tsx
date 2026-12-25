"use client";

import { useState } from "react";
import { FilterX, LoaderCircle } from "lucide-react";
import { InfrastructureMapInventory } from "./infrastructure-map-inventory";
import { InfrastructureWorldMap } from "./infrastructure-world-map";
import { InfrastructureMapRankings } from "./infrastructure-map-rankings";
import { InfrastructureMapSummary } from "./infrastructure-map-summary";
import type {
  InfrastructureMapFilters,
  InfrastructureMapResponse,
} from "./infrastructure-map-contracts";
import { useInfrastructureMap } from "./useInfrastructureMap";

const EMPTY_FILTERS: InfrastructureMapFilters = {
  country: "",
  asn: "",
  server: "",
};

function InfrastructureMapLoading() {
  return (
    <section className="space-y-3 rounded-2xl border border-slate-800 bg-[#0b1422] p-5">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-100">
          Infrastructure intelligence
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Loading the latest completed scan.
        </p>
      </div>
      <div className="flex min-h-64 items-center justify-center gap-2 rounded-xl border border-slate-700/70 bg-[#111c2d] text-sm text-slate-400">
        <LoaderCircle className="size-4 animate-spin" />
        Loading infrastructure intelligence…
      </div>
    </section>
  );
}

function InfrastructureMapFilters({
  data,
  filters,
  onChange,
  onClear,
}: {
  data: InfrastructureMapResponse;
  filters: InfrastructureMapFilters;
  onChange: (key: keyof InfrastructureMapFilters, value: string) => void;
  onClear: () => void;
}) {
  const selectClass =
    "h-9 max-w-64 rounded-lg border border-slate-600 bg-[#17263a] px-3 text-xs text-slate-200 outline-none transition focus:border-sky-400";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Filter by ASN"
        value={filters.asn}
        onChange={(event) => {
          onChange("asn", event.target.value);
        }}
        className={selectClass}
      >
        <option value="">All ASNs</option>
        {data.asns.map((item) => (
          <option key={item.asn} value={item.asn}>
            {item.asn} · {item.asnOwner ?? item.asname ?? "Unknown"}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by server fingerprint"
        value={filters.server}
        onChange={(event) => {
          onChange("server", event.target.value);
        }}
        className={selectClass}
      >
        <option value="">All server fingerprints</option>
        {data.servers.map((item) => (
          <option key={item.fingerprint} value={item.fingerprint}>
            {item.fingerprint}
          </option>
        ))}
      </select>
      {filters.country || filters.asn || filters.server ? (
        <button
          type="button"
          onClick={() => {
            onClear();
          }}
          className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
        >
          <FilterX className="size-3.5" /> Clear filters
        </button>
      ) : null}
    </div>
  );
}

function InfrastructureMapBreakdown({
  data,
}: {
  data: InfrastructureMapResponse;
}) {
  const metrics = [
    { label: "Hosting", value: data.summary.hostingIPs },
    { label: "Reverse proxies", value: data.summary.proxyIPs },
    {
      label: "No cloud / hosting / proxy flags",
      value: data.summary.directIPs,
    },
    {
      label: "Unknown classification",
      value: data.summary.unknownClassificationIPs,
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-xl border border-slate-700/70 bg-[#111c2d] p-3"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {metric.label}
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-100">
            {metric.value.toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}

function InfrastructureMapContent({
  data,
  filters,
  onChange,
  onClear,
  onPageChange,
}: {
  data: InfrastructureMapResponse;
  filters: InfrastructureMapFilters;
  onChange: (key: keyof InfrastructureMapFilters, value: string) => void;
  onClear: () => void;
  onPageChange: (page: number) => void;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0b1422] p-5 text-slate-100">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-100">
            Infrastructure intelligence
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Geographic footprint, network operators, server fingerprints and IP
            enrichment.
          </p>
        </div>
        <div className="text-[10px] tabular-nums text-slate-500">
          Scan #{data.scanId ?? "—"} · Updated{" "}
          {new Date(data.generatedAt).toLocaleString()}
        </div>
      </div>
      <InfrastructureMapSummary summary={data.summary} />
      <div className="rounded-xl border border-slate-700/70 bg-[#111c2d] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Global infrastructure footprint
            </h3>
            <p className="text-xs text-slate-400">
              Country-level aggregation of deduplicated IP addresses.
            </p>
          </div>
          <InfrastructureMapFilters
            data={data}
            filters={filters}
            onChange={onChange}
            onClear={onClear}
          />
        </div>
        <InfrastructureWorldMap
          countries={data.countries}
          selectedCountry={filters.country}
          onSelectCountry={(country) => {
            onChange("country", filters.country === country ? "" : country);
          }}
        />
      </div>
      <InfrastructureMapBreakdown data={data} />
      <InfrastructureMapRankings
        data={data}
        onSelectAsn={(asn) => {
          onChange("asn", filters.asn === asn ? "" : asn);
        }}
        onSelectServer={(server) => {
          onChange("server", filters.server === server ? "" : server);
        }}
      />
      <InfrastructureMapInventory
        data={data.ipInventory}
        onPageChange={onPageChange}
      />
    </section>
  );
}

export function InfrastructureMapSection({
  organizationId,
  scanId,
  scanActive,
}: {
  organizationId: number | undefined;
  scanId: number | null;
  scanActive: boolean;
}) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const result = useInfrastructureMap({
    organizationId,
    scanId,
    scanActive,
    filters,
    page,
  });
  const updateFilter = (key: keyof InfrastructureMapFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  if (organizationId === undefined) return null;
  if (scanActive) {
    return (
      <section className="space-y-2 rounded-2xl border border-slate-800 bg-[#0b1422] p-5">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-100">
            Infrastructure intelligence
          </h2>
          <p className="text-xs text-slate-400">
            The inventory refreshes only after a scan completes successfully.
          </p>
        </div>
        <div className="flex min-h-36 items-center justify-center gap-2 rounded-xl border border-slate-700/70 bg-[#111c2d] text-sm text-slate-400">
          <LoaderCircle className="size-4 animate-spin" /> Waiting for a
          completed scan
        </div>
      </section>
    );
  }
  if (result.loading) return <InfrastructureMapLoading />;
  if (result.error !== null) {
    return (
      <section className="space-y-2 rounded-2xl border border-slate-800 bg-[#0b1422] p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-100">
          Infrastructure intelligence
        </h2>
        <p
          role="alert"
          className="rounded-xl border border-rose-900/70 bg-rose-950/30 p-4 text-sm text-rose-300"
        >
          {result.error}
        </p>
      </section>
    );
  }
  if (result.data === null) return null;

  return (
    <InfrastructureMapContent
      data={result.data}
      filters={filters}
      onChange={updateFilter}
      onClear={clearFilters}
      onPageChange={setPage}
    />
  );
}
