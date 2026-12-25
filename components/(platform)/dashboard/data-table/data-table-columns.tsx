"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCloudProvider,
  getHttpIntel,
  getWebTechBadges,
} from "@/helpers/badgeInfo";
import type { ColumnDef, Row } from "@tanstack/react-table";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { HostAsset } from "../utils";

interface TableCellViewerProps {
  item: HostAsset;
}

const TableCellViewer = dynamic<TableCellViewerProps>(
  () => import("../../drawer/drawer").then((module) => module.default),
  {
    ssr: false,
    loading: () => (
      <span className="font-sans text-xs text-blue-600">Loading...</span>
    ),
  },
);

function AssetTargetCell({ row }: { row: Row<HostAsset> }) {
  if (row.getIsGrouped()) {
    const groupingValue = row.groupingValue;
    const groupingLabel =
      typeof groupingValue === "string" && groupingValue.trim()
        ? groupingValue
        : "Unassigned / No IP";

    return (
      <div className="flex items-center gap-2 max-w-[500px] truncate">
        <button
          onClick={row.getToggleExpandedHandler()}
          className="flex items-center gap-2 font-sans text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer truncate"
        >
          <span className="h-4 w-4 text-amber-600" />
          <span className="truncate">IP: {groupingLabel}</span>
        </button>
        <Badge className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 font-sans">
          {row.subRows.length} subdomains
        </Badge>
      </div>
    );
  }

  const httpStatus = getHttpIntel(row.original)?.status;

  return (
    <div className={`flex flex-col gap-1 ${row.depth > 0 ? "pl-6" : "pl-0"}`}>
      <div className="flex flex-row w-full items-center gap-2">
        <TableCellViewer item={row.original} />
        {httpStatus !== undefined ? (
          <span
            className={`font-mono text-[10px] px-1.5 py-0.5 rounded border font-medium ${
              httpStatus === 200
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : httpStatus === 429 || httpStatus >= 400
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-slate-200 bg-slate-100 text-slate-700"
            }`}
          >
            {httpStatus}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function IpAddressCell({
  loading,
  row,
}: {
  loading: boolean;
  row: Row<HostAsset>;
}) {
  if (row.getIsGrouped()) return null;

  const asset = row.original;
  const ip = typeof asset.ip === "string" ? asset.ip : "";

  if (loading && !ip.trim()) {
    return <Skeleton className="w-24" />;
  }

  const provider = getCloudProvider(asset);
  return (
    <div className="flex flex-col gap-1 text-xs">
      <span className="font-sans text-xs text-slate-700">{ip || "—"}</span>
      {provider ? (
        <Badge className="text-[10px] uppercase px-1.5 py-0.5 border border-blue-200 bg-blue-50 text-blue-700 w-fit">
          {provider}
        </Badge>
      ) : null}
    </div>
  );
}

function TechnologyCell({
  loading,
  row,
}: {
  loading: boolean;
  row: Row<HostAsset>;
}) {
  if (row.getIsGrouped()) return null;

  const badges = getWebTechBadges(row.original);
  if (badges.length === 0) {
    return loading ? (
      <Skeleton className="w-28" />
    ) : (
      <span className="text-slate-400 text-xs">Unidentified</span>
    );
  }

  return <TechBadges badges={badges} />;
}

function OpenPortsCell({
  loading,
  row,
}: {
  loading: boolean;
  row: Row<HostAsset>;
}) {
  if (row.getIsGrouped()) return null;

  const ports = row.original.open_ports;
  if (ports.length === 0) {
    return loading ? (
      <span className="animate-pulse bg-slate-200 w-12 h-4 inline-block mx-1" />
    ) : (
      <span className="text-slate-400 text-xs">—</span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
      {ports.slice(0, 4).map(({ port }) => (
        <Badge
          key={port}
          className="font-mono text-[10px] border border-slate-200 bg-slate-50 text-slate-700 px-1.5 py-0.5 rounded"
        >
          {port}
        </Badge>
      ))}
      {ports.length > 4 ? (
        <Badge className="font-mono text-[10px] border border-slate-200 bg-white text-slate-700 px-1.5 py-0.5 rounded">
          +{ports.length - 4} more
        </Badge>
      ) : null}
    </div>
  );
}

function VulnerabilityCell({ row }: { row: Row<HostAsset> }) {
  const params = useParams();
  const orgId =
    typeof params["orgId"] === "string" ? params["orgId"] : undefined;

  if (row.getIsGrouped()) return null;

  const vulnerabilities = row.original.vulnerabilities;
  const criticalCount = vulnerabilities.filter(
    (item) => item.severity === "CRITICAL",
  ).length;

  if (vulnerabilities.length === 0) {
    return <span className="text-slate-400 text-xs">—</span>;
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Badge
        variant="outline"
        className={
          criticalCount > 0
            ? "border-rose-200 bg-rose-50 text-rose-700"
            : "border-slate-200 bg-slate-50 text-slate-600"
        }
      >
        {orgId ? (
          <Link
            prefetch
            href={`/dashboard/${orgId}/cve-inventory`}
            className="text-[10px] font-semibold"
          >
            {vulnerabilities.length}{" "}
            {vulnerabilities.length === 1 ? "CVE" : "CVEs"}
          </Link>
        ) : (
          <span className="text-[10px] font-semibold">
            {vulnerabilities.length}{" "}
            {vulnerabilities.length === 1 ? "CVE" : "CVEs"}
          </span>
        )}
      </Badge>
      {criticalCount > 0 ? (
        <span className="text-[10px] font-semibold text-rose-600">
          {criticalCount} critical
        </span>
      ) : null}
    </div>
  );
}

function PriorityCell({ row }: { row: Row<HostAsset> }) {
  if (row.getIsGrouped()) return null;

  const priority = row.original.priority;

  const label = priority >= 2 ? "HIGH" : priority === 1 ? "MED" : "LOW";
  const colorClass =
    priority >= 2
      ? "text-rose-600"
      : priority === 1
        ? "text-amber-600"
        : "text-slate-500";
  return (
    <span className={`font-sans font-bold text-xs ${colorClass}`}>{label}</span>
  );
}

function TechBadges({ badges }: { badges: string[] }) {
  return (
    <div className="flex flex-wrap gap-1 max-w-[220px]">
      {badges.map((tech) => {
        return (
          <Badge
            key={tech}
            className="text-[10px] px-1.5 py-0.5 border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {tech}
          </Badge>
        );
      })}
    </div>
  );
}

export function getColumns(loading: boolean): ColumnDef<HostAsset>[] {
  return [
    {
      accessorKey: "host",
      header: "Asset Target",
      cell: ({ row }) => <AssetTargetCell row={row} />,
    },
    {
      id: "ip",
      accessorFn: (row) => row.ip,
      header: "IP Address",
      cell: ({ row }) => <IpAddressCell loading={loading} row={row} />,
    },
    {
      accessorKey: "webserver",
      header: "Web Tech / Stack",
      cell: ({ row }) => <TechnologyCell loading={loading} row={row} />,
    },
    {
      id: "open_ports",
      accessorFn: (row) => row.open_ports,
      header: "Open Ports",
      cell: ({ row }) => <OpenPortsCell loading={loading} row={row} />,
    },
    {
      accessorKey: "vulnerabilities",
      header: "CVEs",
      cell: ({ row }) => <VulnerabilityCell row={row} />,
    },
    {
      accessorKey: "priority",
      header: "Risk Priority",
      cell: ({ row }) => <PriorityCell row={row} />,
    },
  ];
}
