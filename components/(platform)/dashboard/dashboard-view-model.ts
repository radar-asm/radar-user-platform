import type { ActiveScanContext, ScanFilterOptions } from "@/app/types";
import { getHttpIntel, getWebTechBadges } from "@/helpers/badgeInfo";
import type { HostAsset } from "./utils";

export type DashboardTableView = "history" | "live";

export interface DashboardTableViewSelection {
  organizationId: number | undefined;
  scanId: number | null;
  view: DashboardTableView;
}

export function getActiveScanForWorkspace(
  activeScan: ActiveScanContext | null,
  organizationId: number | undefined,
): ActiveScanContext | null {
  return activeScan &&
    (organizationId === undefined ||
      activeScan.organizationId === organizationId)
    ? activeScan
    : null;
}

export function getDashboardTableView(
  selection: DashboardTableViewSelection | null,
  organizationId: number | undefined,
  activeScan: ActiveScanContext | null,
): DashboardTableView {
  if (
    selection !== null &&
    selection.organizationId === organizationId &&
    selection.scanId === (activeScan?.scanId ?? null)
  ) {
    return selection.view;
  }
  return activeScan ? "live" : "history";
}

export function getStreamedFilterOptions(
  hosts: HostAsset[],
): ScanFilterOptions {
  return {
    ASN: [
      ...new Set(
        hosts
          .map((host) => host.asn)
          .filter(
            (value): value is string =>
              typeof value === "string" && value.length > 0,
          ),
      ),
    ],
    httpStatus: [
      ...new Set(hosts.map((host) => getHttpIntel(host)?.status ?? 0)),
    ],
    Ports: [
      ...new Set(
        hosts.flatMap((host) => host.open_ports.map(({ port }) => port)),
      ),
    ],
    webTechStack: [...new Set(hosts.flatMap(getWebTechBadges))],
  };
}

export function getTableFilterOptions(
  showingLiveScan: boolean,
  initialFilters: ScanFilterOptions | undefined,
  liveFilters: ScanFilterOptions | undefined,
  streamedFilters: ScanFilterOptions,
): ScanFilterOptions {
  if (!showingLiveScan || !liveFilters) {
    return showingLiveScan
      ? streamedFilters
      : (initialFilters ?? streamedFilters);
  }

  return {
    ASN: [...new Set([...liveFilters.ASN, ...streamedFilters.ASN])],
    httpStatus: [
      ...new Set([...liveFilters.httpStatus, ...streamedFilters.httpStatus]),
    ],
    Ports: [...new Set([...liveFilters.Ports, ...streamedFilters.Ports])],
    webTechStack: [
      ...new Set([
        ...liveFilters.webTechStack,
        ...streamedFilters.webTechStack,
      ]),
    ],
  };
}
