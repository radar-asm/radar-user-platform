import type { ScanFilterOptions } from "@/app/types";
import { getHttpIntel } from "@/helpers/badgeInfo";
import type { HostAsset } from "../utils";

export type ScanFilterName = "asn" | "httpStatus" | "ports" | "webTechStack";
export type FilterMode = "include" | "exclude";
export type FilterSelections = Record<ScanFilterName, string[]>;

export const emptyFilterSelections: FilterSelections = {
  asn: [],
  httpStatus: [],
  ports: [],
  webTechStack: [],
};

const filterNames: ScanFilterName[] = [
  "asn",
  "httpStatus",
  "ports",
  "webTechStack",
];

export function appendScanFilters(
  params: URLSearchParams,
  include: FilterSelections,
  exclude: FilterSelections,
) {
  for (const [mode, selections] of [
    ["include", include],
    ["exclude", exclude],
  ] as const) {
    for (const name of filterNames) {
      if (selections[name].length > 0) {
        params.set(`${mode}.${name}`, selections[name].join(","));
      }
    }
  }
}

export function filterValuesMatch(
  name: ScanFilterName,
  first: string,
  second: string,
) {
  if (name === "asn" || name === "webTechStack") {
    return first.toLocaleLowerCase() === second.toLocaleLowerCase();
  }
  return first === second;
}

export function getFilterGroups(options: ScanFilterOptions) {
  return [
    {
      name: "asn" as const,
      label: "ASN",
      options: options.ASN.map((value) => ({ value, label: value })),
    },
    {
      name: "httpStatus" as const,
      label: "HTTP status",
      options: options.httpStatus.map((value) => ({
        value: String(value),
        label: value === 0 ? "No HTTP response (0)" : `HTTP ${String(value)}`,
      })),
    },
    {
      name: "ports" as const,
      label: "Ports",
      options: options.Ports.map((value) => ({
        value: String(value),
        label: String(value),
      })),
    },
    {
      name: "webTechStack" as const,
      label: "Web technology",
      options: options.webTechStack.map((value) => ({ value, label: value })),
    },
  ];
}

export type FilterOptionGroups = ReturnType<typeof getFilterGroups>;

function getHostFilterValues(
  host: HostAsset,
): Record<ScanFilterName, string[]> {
  const httpIntel = getHttpIntel(host);
  const asn = host.asn;
  const webTechStack = [
    host.webserver,
    httpIntel?.server,
    httpIntel?.poweredBy,
  ].filter(
    (value): value is string => typeof value === "string" && value !== "",
  );

  return {
    asn: typeof asn === "string" && asn.trim() ? [asn] : [],
    httpStatus: [String(httpIntel?.status ?? 0)],
    ports: host.open_ports.map(({ port }) => String(port)),
    webTechStack,
  };
}

export function matchesScanFilters(
  host: HostAsset,
  includeFilters: FilterSelections,
  excludeFilters: FilterSelections,
): boolean {
  const values = getHostFilterValues(host);
  return filterNames.every((name) => {
    const included = includeFilters[name];
    const excluded = excludeFilters[name];
    const matchesInclude =
      included.length === 0 ||
      included.some((value) =>
        values[name].some((hostValue) =>
          filterValuesMatch(name, hostValue, value),
        ),
      );
    const matchesExclude = excluded.every(
      (value) =>
        !values[name].some((hostValue) =>
          filterValuesMatch(name, hostValue, value),
        ),
    );
    return matchesInclude && matchesExclude;
  });
}
