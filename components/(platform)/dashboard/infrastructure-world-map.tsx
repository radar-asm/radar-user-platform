"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
} from "react-simple-maps";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";
import { normalizeWorldMapCountryName } from "./infrastructure-map-formatters";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function InfrastructureCountry({\n  geography,\n  item,\n  maxIPs,\n  selectedCountry,\n  onSelectCountry,\n}: {\n  geography: { rsmKey: string; properties: Record<string, unknown> };\n  item: InfrastructureMapResponse["countries"][number] | undefined;\n  maxIPs: number;\n  selectedCountry: string;\n  onSelectCountry: (country: string) => void;\n}) {\n  const rawName = geography.properties["name"];\n  const name = typeof rawName === "string" ? rawName : "";\n  const intensity = item ? item.totalIPs / maxIPs : 0;\n  const selected = item?.country === selectedCountry;\n  const tooltip = item\n    ? [\n        item.country,\n        `${item.totalIPs.toLocaleString()} IPs`,\n        `${item.totalHosts.toLocaleString()} hosts`,\n        `${item.totalASNs.toLocaleString()} ASNs`,\n        `${item.totalProviders.toLocaleString()} providers`,\n        `${item.totalServers.toLocaleString()} server fingerprints`,\n        `${item.cloudIPs.toLocaleString()} cloud`,\n        `${item.hostingIPs.toLocaleString()} hosting`,\n        `${item.proxyIPs.toLocaleString()} proxy`,\n        `${item.directIPs.toLocaleString()} direct`,\n        `${item.unknownClassificationIPs.toLocaleString()} unknown`,\n        `${item.hostsWithFindings.toLocaleString()} hosts with findings`,\n      ].join(" · ")\n    : name;\n\n  return (\n    <Geography\n      key={geography.rsmKey}\n      geography={geography}\n      onClick={() => { if (item) onSelectCountry(item.country); }}\n      title={tooltip}\n      style={{\n        default: {\n          fill: selected ? "#38bdf8" : item ? `rgba(34, 197, 94, ${String(0.25 + intensity * 0.7)})` : "#26364a",\n          stroke: "#52647a",\n          strokeWidth: 0.55,\n          outline: "none",\n        },\n        hover: {\n          fill: "#7dd3fc",\n          stroke: "#e0f2fe",\n          strokeWidth: 0.9,\n          outline: "none",\n          cursor: item ? "pointer" : "default",\n        },\n        pressed: { fill: "#38bdf8", outline: "none" },\n      }}\n    />\n  );\n}\n\nexport function InfrastructureWorldMap({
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

import {
  ComposableMap,
  Geographies,
  Geography,
} from "react-simple-maps";
import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";
import { normalizeWorldMapCountryName } from "./infrastructure-map-formatters";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function InfrastructureCountry({\n  geography,\n  item,\n  maxIPs,\n  selectedCountry,\n  onSelectCountry,\n}: {\n  geography: { rsmKey: string; properties: Record<string, unknown> };\n  item: InfrastructureMapResponse["countries"][number] | undefined;\n  maxIPs: number;\n  selectedCountry: string;\n  onSelectCountry: (country: string) => void;\n}) {\n  const rawName = geography.properties["name"];\n  const name = typeof rawName === "string" ? rawName : "";\n  const intensity = item ? item.totalIPs / maxIPs : 0;\n  const selected = item?.country === selectedCountry;\n  const tooltip = item\n    ? [\n        item.country,\n        `${item.totalIPs.toLocaleString()} IPs`,\n        `${item.totalHosts.toLocaleString()} hosts`,\n        `${item.totalASNs.toLocaleString()} ASNs`,\n        `${item.totalProviders.toLocaleString()} providers`,\n        `${item.totalServers.toLocaleString()} server fingerprints`,\n        `${item.cloudIPs.toLocaleString()} cloud`,\n        `${item.hostingIPs.toLocaleString()} hosting`,\n        `${item.proxyIPs.toLocaleString()} proxy`,\n        `${item.directIPs.toLocaleString()} direct`,\n        `${item.unknownClassificationIPs.toLocaleString()} unknown`,\n        `${item.hostsWithFindings.toLocaleString()} hosts with findings`,\n      ].join(" · ")\n    : name;\n\n  return (\n    <Geography\n      key={geography.rsmKey}\n      geography={geography}\n      onClick={() => { if (item) onSelectCountry(item.country); }}\n      title={tooltip}\n      style={{\n        default: {\n          fill: selected ? "#38bdf8" : item ? `rgba(34, 197, 94, ${String(0.25 + intensity * 0.7)})` : "#26364a",\n          stroke: "#52647a",\n          strokeWidth: 0.55,\n          outline: "none",\n        },\n        hover: {\n          fill: "#7dd3fc",\n          stroke: "#e0f2fe",\n          strokeWidth: 0.9,\n          outline: "none",\n          cursor: item ? "pointer" : "default",\n        },\n        pressed: { fill: "#38bdf8", outline: "none" },\n      }}\n    />\n  );\n}\n\nexport function InfrastructureWorldMap({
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
              const name = String(geography.properties["name"] ?? "");
              const item = byCountry.get(normalizeWorldMapCountryName(name));
              const intensity = item ? item.totalIPs / maxIPs : 0;
              const selected = item?.country === selectedCountry;
              const tooltip = item
                ? [
                    item.country,
                    `${item.totalIPs.toLocaleString()} IPs`,
                    `${item.totalHosts.toLocaleString()} hosts`,
                    `${item.totalASNs.toLocaleString()} ASNs`,
                    `${item.totalProviders.toLocaleString()} providers`,
                    `${item.totalServers.toLocaleString()} server fingerprints`,
                    `${item.cloudIPs.toLocaleString()} cloud`,
                    `${item.hostingIPs.toLocaleString()} hosting`,
                    `${item.proxyIPs.toLocaleString()} proxy`,
                    `${item.directIPs.toLocaleString()} direct`,
                    `${item.unknownClassificationIPs.toLocaleString()} unknown`,
                    `${item.hostsWithFindings.toLocaleString()} hosts with findings`,
                  ].join(" · ")
                : name;

              return (
                <Geography
                  key={geography.rsmKey}
                  geography={geography}
                  onClick={() => {
                    if (item) onSelectCountry(item.country);
                  }}
                  title={tooltip}
                  style={{
                    default: {
                      fill: selected
                        ? "#38bdf8"
                        : item
                          ? `rgba(34, 197, 94, ${0.25 + intensity * 0.7})`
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
