import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import type { Row } from "@tanstack/react-table";
import type { ChildPageState } from "./ip-grouped-data-api";

export function ChildLoadingRow({
  loading,
  hasRows,
  columnCount,
}: {
  loading: boolean;
  hasRows: boolean;
  columnCount: number;
}) {
  if (!loading || hasRows) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-4 text-xs text-slate-400">
        Loading subdomains…
      </td>
    </tr>
  );
}

export function ChildErrorRow({
  error,
  columnCount,
}: {
  error: string | null;
  columnCount: number;
}) {
  if (!error) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-3 text-xs text-rose-600" role="alert">
        {error}
      </td>
    </tr>
  );
}

export function ChildLoadMoreRow({
  ip,
  childPage,
  loading,
  columnCount,
  onLoadMore,
}: {
  ip: string;
  childPage: ChildPageState | undefined;
  loading: boolean;
  columnCount: number;
  onLoadMore: (ip: string, page: number) => void;
}) {
  if (!childPage?.pagination.hasNext) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            onLoadMore(ip, childPage.pagination.page + 1);
          }}
          className="text-xs font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50"
        >
          {loading ? "Loading…" : "Load more subdomains"}
        </button>
      </td>
    </tr>
  );
}

export function ChildEmptyRow({
  rows,
  loading,
  error,
  columnCount,
}: {
  rows: Row<HostAsset>[];
  loading: boolean;
  error: string | null;
  columnCount: number;
}) {
  if (rows.length > 0 || loading || error) return null;
  return (
    <tr>
      <td colSpan={columnCount} className="px-10 py-3 text-xs text-slate-400">
        No subdomains found for this IP.
      </td>
    </tr>
  );
}

