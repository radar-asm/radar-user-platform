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

function createCountryTooltip(item: CountryMetrics | undefined, name: string) {
  if (!item) return name;
  return [
    item.country,
    item.totalIPs.toLocaleString() + " IPs",
    item.totalHosts.toLocaleString() + " hosts",
    item.totalASNs.toLocaleString() + " ASNs",
    item.totalProviders.toLocaleString() + " providers",
    item.totalServers.toLocaleString() + " server fingerprints",
    item.cloudIPs.toLocaleString() + " cloud",
    item.hostingIPs.toLocaleString() + " hosting",
    item.proxyIPs.toLocaleString() + " proxy",
    item.directIPs.toLocaleString() + " no cloud/hosting/proxy flags",
    item.unknownClassificationIPs.toLocaleString() + " unknown",
    item.hostsWithFindings.toLocaleString() + " hosts with findings",
  ].join(" · ");
}

function InfrastructureCountry({
  geography,
  item,
  maxIPs,
  selectedCountry,
  onSelectCountry,
}: {
  geography: GeographyFeature;
  item: CountryMetrics | undefined;
  maxIPs: number;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}) {
  const selected = item?.country === selectedCountry;
  const intensity = item ? item.totalIPs / maxIPs : 0;
  const rawName = geography.properties["name"];
  const name = typeof rawName === "string" ? rawName : "";

  return (
    <Geography
      geography={geography}
      onClick={() => {
        if (item) onSelectCountry(item.country);
      }}
      title={createCountryTooltip(item, name)}
      style={{
        default: {
          fill: selected
            ? "#38bdf8"
            : item
              ? "rgba(34, 197, 94, " + String(0.25 + intensity * 0.7) + ")"
              : "#26364a",
          stroke: "#52647a",
          strokeWidth: 0.55,
          outline: "none",
        },
        hover: {
          fill: "#7dd3fc",
          stroke: "#e0f2fe",
          strokeWidth: 0.9,
          outline: "none",
          cursor: item ? "pointer" : "default",
        },
        pressed: {
          fill: "#38bdf8",
          outline: "none",
        },
      }}
    />
  );
}

export function InfrastructureWorldMap({
  countries,
  selectedCountry,
  onSelectCountry,
}: {
  countries: InfrastructureMapResponse["countries"];
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}) {
  const byCountry = new Map(
    countries.map((item) => [normalizeWorldMapCountryName(item.country), item]),
  );
  const maxIPs = Math.max(1, ...countries.map((item) => item.totalIPs));

  return (
    <div className="w-full overflow-hidden rounded-xl bg-[#101b2a] p-2">
      <ComposableMap
        projection="geoEqualEarth"
        projectionConfig={{ scale: 150 }}
        width={800}
        height={390}
        style={{ width: "100%", height: "auto" }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geography) => {
              const rawName = geography.properties["name"];
              const name = typeof rawName === "string" ? rawName : "";
              const item = byCountry.get(normalizeWorldMapCountryName(name));
              return (
                <InfrastructureCountry
                  key={geography.rsmKey}
                  geography={geography}
                  item={item}
                  maxIPs={maxIPs}
                  selectedCountry={selectedCountry}
                  onSelectCountry={onSelectCountry}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
      <div className="flex items-center justify-between gap-3 px-3 pb-2 text-[10px] text-slate-400">
        <span>Estimated IP geolocation · not physical server location</span>
        <span>Click a highlighted country to filter</span>
      </div>
    </div>
  );
}
