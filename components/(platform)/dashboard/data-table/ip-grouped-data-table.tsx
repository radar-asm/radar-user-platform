"use client";

import type { FilterSelections } from "@/components/(platform)/dashboard/data-table/data-table-filter-model";
import { getColumns } from "@/components/(platform)/dashboard/data-table/data-table-columns";
import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import {
  getCoreRowModel,
  useReactTable,
  type Row,
} from "@tanstack/react-table";
import * as React from "react";
import { AsnGroupedDataTree } from "./asn-grouped-data-tree";
import { useIpGroupHosts } from "./use-ip-group-hosts";
import { useIpGroupRoots } from "./use-ip-group-roots";

interface IpGroupedDataTableProps {
  scanId: number | string;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
}

function groupRowsByIp(rows: Row<HostAsset>[]) {
  const rowsByIp = new Map<string, Row<HostAsset>[]>();
  for (const row of rows) {
    const ip = typeof row.original.ip === "string" ? row.original.ip : "";
    const current = rowsByIp.get(ip) ?? [];
    current.push(row);
    rowsByIp.set(ip, current);
  }
  return rowsByIp;
}

function IpGroupedDataTableContent({
  scanId,
  includeFilters,
  excludeFilters,
}: IpGroupedDataTableProps) {
  const roots = useIpGroupRoots({ scanId, includeFilters, excludeFilters });
  const children = useIpGroupHosts({ scanId, includeFilters, excludeFilters });
  const allHosts = React.useMemo(
    () => Object.values(children.hostsByIp).flat(),
    [children.hostsByIp],
  );
  const columns = React.useMemo(() => getColumns(false), []);
  const table = useReactTable({
    data: allHosts,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (host) => host.host,
  });
  const rowsByIp = groupRowsByIp(table.getRowModel().rows);

  return (
    <AsnGroupedDataTree
      groups={roots.groups}
      rowsByIp={rowsByIp}
      expandedIps={children.expandedIps}
      childPages={children.childPages}
      loadingIps={children.loadingIps}
      loading={roots.loading}
      loadingMore={roots.loadingMore}
      error={roots.error}
      complete={roots.pagination !== null && !roots.pagination.hasNext}
      onToggleIp={children.toggleIp}
      onLoadMore={children.loadChildren}
      onLoadAll={() => {
        void roots.loadAll();
      }}
      onCollapseAll={children.collapseAll}
    />
  );
}

export function IpGroupedDataTable(props: IpGroupedDataTableProps) {
  const filterKey = JSON.stringify([
    props.includeFilters,
    props.excludeFilters,
  ]);
  return <IpGroupedDataTableContent key={filterKey} {...props} />;
}
