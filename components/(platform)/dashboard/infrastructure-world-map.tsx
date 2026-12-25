"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
  type GeographyFeature,
} from "react-simple-maps";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";
import { normalizeWorldMapCountryName } from "./infrastructure-map-formatters";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

type CountryMetrics = InfrastructureMapResponse["countries"][number];
type RegionMetrics = InfrastructureMapResponse["regions"][number];

function createCountryTooltip(
  item: CountryMetrics | undefined,
  regions: RegionMetrics[],
  fallbackName: string,
) {
  if (!item) return fallbackName;
  const lines = [
    item.country,
    String(item.totalIPs.toLocaleString()) + " unique IPs · " + String(item.totalHosts.toLocaleString()) + " hosts",
    String(item.totalASNs.toLocaleString()) + " ASNs · " + String(item.totalProviders.toLocaleString()) + " providers",
  ];

  if (regions.length > 0) {
    lines.push("", "Regions");
    for (const region of regions.slice(0, 8)) {
      lines.push(`• ${region.region}: ${region.totalIPs.toLocaleString()} IPs · ${region.totalHosts.toLocaleString()} hosts`);
      for (const asn of region.asns.slice(0, 4)) {
        const owner = asn.asnOwner ?? asn.asname ?? "Unknown operator";
        lines.push(`  ${asn.asn} · ${owner} · ${asn.totalIPs.toLocaleString()} IPs`);
      }
      if (region.asns.length > 4) {
        lines.push(`  +${region.asns.length - 4} more ASNs`);
      }
    }
    if (regions.length > 8) lines.push(`+${regions.length - 8} more regions`);
  } else {
    lines.push("", "No region-level data available");
  }

  return lines.join("\n");
}

function InfrastructureCountry({
  geography,
  item,
  regions,
  maxIPs,
  selectedCountry,
  onSelectCountry,
}: {
  geography: GeographyFeature;
  item: CountryMetrics | undefined;
  regions: RegionMetrics[];
  maxIPs: number;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}) {
  const selected = item?.country === selectedCountry;
  const intensity = item ? item.totalIPs / maxIPs : 0;

  return (
    <Geography
      geography={geography}
      onClick={() => {
        if (item) onSelectCountry(item.country);
      }}
      title={createCountryTooltip(item, regions, item?.country ?? "")}
      style={{
        default: {
          fill: selected
            ? "#0284c7"
            : item
              ? `rgba(14, 116, 144, ${String(0.2 + intensity * 0.65)})`
              : "#f1f5f9",
          stroke: "#cbd5e1",
          strokeWidth: 0.55,
          outline: "none",
        },
        hover: {
          fill: item ? "#7dd3fc" : "#e2e8f0",
          stroke: "#64748b",
          strokeWidth: 0.9,
          outline: "none",
          cursor: item ? "pointer" : "default",
        },
        pressed: {
          fill: "#0284c7",
          outline: "none",
        },
      }}
    />
  );
}

export function InfrastructureWorldMap({
  countries,
  regions,
  selectedCountry,
  onSelectCountry,
}: {
  countries: InfrastructureMapResponse["countries"];
  regions: InfrastructureMapResponse["regions"];
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}) {
  const byCountry = new Map(
    countries.map((item) => [normalizeWorldMapCountryName(item.country), item]),
  );
  const regionsByCountry = new Map<string, RegionMetrics[]>();
  for (const region of regions) {
    const key = normalizeWorldMapCountryName(region.country);
    const current = regionsByCountry.get(key) ?? [];
    current.push(region);
    regionsByCountry.set(key, current);
  }
  const maxIPs = Math.max(1, ...countries.map((item) => item.totalIPs));

  return (
    <div className="w-full overflow-hidden rounded-xl bg-white p-2">
      <ComposableMap
        projection="geoEqualEarth"
        projectionConfig={{ scale: 150 }}
        width={800}
        height={390}
        style={{ width: "100%", height: "auto", background: "#ffffff" }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geography) => {
              const rawName = geography.properties["name"];
              const name = typeof rawName === "string" ? rawName : "";
              const key = normalizeWorldMapCountryName(name);
              const item = byCountry.get(key);
              return (
                <InfrastructureCountry
                  key={geography.rsmKey}
                  geography={geography}
                  item={item}
                  regions={regionsByCountry.get(key) ?? []}
                  maxIPs={maxIPs}
                  selectedCountry={selectedCountry}
                  onSelectCountry={onSelectCountry}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
      <div className="flex items-center justify-between gap-3 px-3 pb-2 text-[10px] text-slate-500">
        <span>Estimated IP geolocation · not physical server location</span>
        <span>Hover for regional and ASN details · click to filter</span>
      </div>
    </div>
  );
}
