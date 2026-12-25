"use client";

import { FilterX, LoaderCircle } from "lucide-react";
import { useState } from "react";
import type {
  InfrastructureMapFilters,
  InfrastructureMapResponse,
} from "./infrastructure-map-contracts";
import { InfrastructureMapRankings } from "./infrastructure-map-rankings";
import { InfrastructureMapSummary } from "./infrastructure-map-summary";
import { InfrastructureWorldMap } from "./infrastructure-world-map";
import { useInfrastructureMap } from "./useInfrastructureMap";

const EMPTY_FILTERS: InfrastructureMapFilters = {
  country: "",
  asn: "",
  server: "",
};

function InfrastructureMapLoading() {
  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900">Infrastructure intelligence</h2>
        <p className="mt-1 text-xs text-slate-500">Loading the latest completed scan.</p>
      </div>
      <div className="flex min-h-64 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500">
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
  const selectClass = "h-9 max-w-64 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-sky-500";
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
        <button type="button" onClick={onClear} className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
          <FilterX className="size-3.5" /> Clear filters
        </button>
      ) : null}
    </div>
  );
}

function InfrastructureMapContent({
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
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-900">Infrastructure intelligence</h2>
          <p className="mt-1 text-xs text-slate-500">Geographic footprint and infrastructure ownership.</p>
        </div>
        <div className="text-[10px] tabular-nums text-slate-400">Scan #{data.scanId ?? "—"} · Updated {new Date(data.generatedAt).toLocaleString()}</div>
      </div>
      <InfrastructureMapSummary summary={data.summary} />
      <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Global infrastructure footprint</h3>
            <p className="text-xs text-slate-500">Unique IP addresses by estimated geolocation.</p>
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
          regions={data.regions}
          selectedCountry={filters.country}
          onSelectCountry={(country) => {
            onChange("country", filters.country === country ? "" : country);
          }}
        />
      </div>
      <InfrastructureMapRankings
        data={data}
        onSelectAsn={(asn) => {
          onChange("asn", filters.asn === asn ? "" : asn);
        }}
        onSelectServer={(server) => {
          onChange("server", filters.server === server ? "" : server);
        }}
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
  const result = useInfrastructureMap({
    organizationId,
    scanId,
    scanActive,
    filters,
    page: 1,
  });
  const updateFilter = (key: keyof InfrastructureMapFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };
  const clearFilters = () => setFilters(EMPTY_FILTERS);

  if (organizationId === undefined) return null;
  if (scanActive) {
    return (
      <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900">Infrastructure intelligence</h2>
          <p className="text-xs text-slate-500">Infrastructure refreshes only after a scan completes successfully.</p>
        </div>
        <div className="flex min-h-36 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500">
          <LoaderCircle className="size-4 animate-spin" /> Waiting for a completed scan
        </div>
      </section>
    );
  }
  if (result.loading) return <InfrastructureMapLoading />;
  if (result.error !== null) {
    return (
      <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900">Infrastructure intelligence</h2>
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{result.error}</p>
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
    />
  );
}
