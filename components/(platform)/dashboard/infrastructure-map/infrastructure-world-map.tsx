"use client";

import { type MouseEvent, useMemo, useState } from "react";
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
type IpItem = InfrastructureMapResponse["ipInventory"]["items"][number];

interface HoverState {
  countryKey: string;
  fallbackName: string;
  x: number;
  y: number;
}

function getRelativeCoords(e: MouseEvent<SVGGElement>) {
  const rect =
    e.currentTarget.ownerSVGElement?.parentElement?.getBoundingClientRect();
  return {
    x: rect ? e.clientX - rect.left : e.clientX,
    y: rect ? e.clientY - rect.top : e.clientY,
  };
}

function InfrastructureCountry({
  geography,
  item,
  maxIPs,
  selectedCountry,
  isHovered,
  onHoverMove,
  onHoverLeave,
  onSelectCountry,
}: {
  geography: GeographyFeature;
  item: CountryMetrics | undefined;
  maxIPs: number;
  selectedCountry: string;
  isHovered: boolean;
  onHoverMove: (x: number, y: number) => void;
  onHoverLeave: () => void;
  onSelectCountry: (country: string) => void;
}) {
  const selected = item?.country === selectedCountry;
  const intensity = item ? item.totalIPs / maxIPs : 0;

  return (
    <g
      onMouseEnter={(e) => {
        const { x, y } = getRelativeCoords(e);
        onHoverMove(x, y);
      }}
      onMouseMove={(e) => {
        const { x, y } = getRelativeCoords(e);
        onHoverMove(x, y);
      }}
      onMouseLeave={onHoverLeave}
    >
      <Geography
        geography={geography}
        onClick={() => {
          if (item) onSelectCountry(item.country);
        }}
        style={{
          default: {
            fill: selected
              ? "#0284c7"
              : isHovered
                ? item
                  ? "#7dd3fc"
                  : "#e2e8f0"
                : item
                  ? `rgba(14, 116, 144, ${String(0.2 + intensity * 0.65)})`
                  : "#f1f5f9",
            stroke: isHovered ? "#64748b" : "#cbd5e1",
            strokeWidth: isHovered ? 0.9 : 0.55,
            outline: "none",
            cursor: item ? "pointer" : "default",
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
    </g>
  );
}

interface HoverTooltipProps {
  hover: HoverState;
  hoveredCountry: CountryMetrics | undefined;
  regionsByCountry: Map<string, RegionMetrics[]>;
  ipsByCountry: Map<string, IpItem[]>;
}

function HoverTooltipComponent({
  hover,
  hoveredCountry,
  regionsByCountry,
  ipsByCountry,
}: HoverTooltipProps) {
  const hoveredRegions = regionsByCountry.get(hover.countryKey) ?? [];
  const hoveredIps = ipsByCountry.get(hover.countryKey) ?? [];

  return (
    <div
      className="pointer-events-none absolute z-20 w-72 rounded-lg border border-grey-200 bg-white p-3 text-xs text-grey-100 shadow-lg"
      style={{
        left: Math.min(hover.x + 12, 480),
        top: Math.max(hover.y - 12, 8),
      }}
    >
      {hoveredCountry ? (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2 border-b border-grey-700 pb-1.5">
            <span className="font-semibold text-white">
              {hoveredCountry.country}
            </span>
            <span className="tabular-nums text-[11px] text-sky-300">
              {hoveredCountry.hostsWithFindings} w/ findings
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1 tabular-nums text-[11px] text-grey-300">
            <span>IPs: {hoveredCountry.totalIPs}</span>
            <span>Hosts: {hoveredCountry.totalHosts}</span>
            <span>Cloud: {hoveredCountry.cloudIPs}</span>
            <span>Direct: {hoveredCountry.directIPs}</span>
          </div>

          {hoveredRegions.length > 0 ? (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-grey-400">
                Regions
              </p>
              <ul className="mt-1 space-y-0.5 text-[11px] tabular-nums">
                {hoveredRegions.slice(0, 4).map((r) => (
                  <li key={r.region} className="flex justify-between gap-2">
                    <span className="truncate text-grey-200">{r.region}</span>
                    <span className="text-grey-400">{r.totalIPs} IPs</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-grey-400">
              IPs loaded ({hoveredIps.length}/{hoveredCountry.totalIPs})
            </p>
            {hoveredIps.length > 0 ? (
              <ul className="mt-1 space-y-0.5 font-mono text-[10px] text-grey-200">
                {hoveredIps.slice(0, 6).map((ipRow) => (
                  <li key={ipRow.ip} className="truncate">
                    {ipRow.ip}
                    {ipRow.reverse ? ` · ${ipRow.reverse}` : ""}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-0.5 text-[10px] text-grey-400">
                No IPs for this country on current page.
              </p>
            )}
          </div>
        </div>
      ) : (
        <span className="text-grey-300">{hover.fallbackName || "Unknown"}</span>
      )}
    </div>
  );
}

export function InfrastructureWorldMap({
  countries,
  regions,
  ipItems = [],
  selectedCountry,
  onSelectCountry,
}: {
  countries: InfrastructureMapResponse["countries"];
  regions: InfrastructureMapResponse["regions"];
  ipItems?: IpItem[];
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}) {
  const [hover, setHover] = useState<HoverState | null>(null);

  const byCountry = useMemo(
    () =>
      new Map(
        countries.map((item) => [
          normalizeWorldMapCountryName(item.country),
          item,
        ]),
      ),
    [countries],
  );

  const regionsByCountry = useMemo(() => {
    const map = new Map<string, RegionMetrics[]>();
    for (const region of regions) {
      const key = normalizeWorldMapCountryName(region.country);
      const current = map.get(key) ?? [];
      current.push(region);
      map.set(key, current);
    }
    return map;
  }, [regions]);

  const ipsByCountry = useMemo(() => {
    const map = new Map<string, IpItem[]>();
    for (const entry of ipItems) {
      if (!entry.country) continue;
      const key = normalizeWorldMapCountryName(entry.country);
      const current = map.get(key) ?? [];
      current.push(entry);
      map.set(key, current);
    }
    return map;
  }, [ipItems]);

  const maxIPs = Math.max(1, ...countries.map((item) => item.totalIPs));

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-grey-200/80 bg-white p-2">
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
                  maxIPs={maxIPs}
                  selectedCountry={selectedCountry}
                  isHovered={hover?.countryKey === key}
                  onHoverMove={(x, y) => {
                    setHover({ countryKey: key, fallbackName: name, x, y });
                  }}
                  onHoverLeave={() => {
                    setHover(null);
                  }}
                  onSelectCountry={onSelectCountry}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
      {hover ? (
        <HoverTooltipComponent
          hover={hover}
          hoveredCountry={byCountry.get(hover.countryKey)}
          regionsByCountry={regionsByCountry}
          ipsByCountry={ipsByCountry}
        />
      ) : null}

      <div className="flex items-center justify-between gap-3 px-3 pb-2 text-[10px] text-grey-500">
        <span>Estimated IP geolocation · not physical server location</span>
        <span>Hover for regions, ASNs & loaded IPs · click to filter</span>
      </div>
    </div>
  );
}
