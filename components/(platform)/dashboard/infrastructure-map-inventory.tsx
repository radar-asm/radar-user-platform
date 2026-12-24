import type { InfrastructureMapResponse } from "./infrastructure-map-contracts";

function Flag({ value, label }: { value: boolean | null; label: string }) {
  const text = value === null ? "Unknown" : value ? "Yes" : "No";
  const color = value === null ? "text-slate-400" : value ? "text-emerald-700" : "text-slate-500";
  return <span className={color} title={label}>{text}</span>;
}

export function InfrastructureMapInventory({
  data,
  onPageChange,
}: {
  data: InfrastructureMapResponse["ipInventory"];
  onPageChange: (page: number) => void;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">IP inventory</h3>
          <p className="text-xs text-slate-500">{data.pagination.totalItems.toLocaleString()} deduplicated addresses</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <button type="button" disabled={!data.pagination.hasPrevious} onClick={() => onPageChange(data.pagination.page - 1)} className="rounded-md border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button>
          <span>Page {data.pagination.page} / {Math.max(1, data.pagination.totalPages)}</span>
          <button type="button" disabled={!data.pagination.hasNext} onClick={() => onPageChange(data.pagination.page + 1)} className="rounded-md border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button>
        </div>
      </div>
      <div className="max-h-[420px] overflow-auto">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="sticky top-0 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">IP / Reverse DNS</th>
              <th className="px-4 py-3">ASN / Owner</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Hosting</th>
              <th className="px-4 py-3">Cloud</th>
              <th className="px-4 py-3">Proxy</th>
              <th className="px-4 py-3">Enrichment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items.map((item) => (
              <tr key={item.ip} className="align-top hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <span className="block font-mono font-semibold text-slate-800">{item.ip}</span>
                  <span className="mt-1 block max-w-64 truncate text-slate-400" title={item.reverse ?? ""}>{item.reverse ?? "No reverse DNS"}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="block font-medium text-slate-700">{item.asn ?? "—"}</span>
                  <span className="mt-1 block max-w-48 truncate text-slate-400">{item.asnOwner ?? item.asname ?? "Unknown owner"}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{[item.region, item.country].filter(Boolean).join(", ") || "Unknown"}</td>
                <td className="px-4 py-3 text-slate-600">{item.org ?? "—"}</td>
                <td className="px-4 py-3"><Flag value={item.hosting} label="Hosting classification" /></td>
                <td className="px-4 py-3"><Flag value={item.isCloud} label="Cloud classification" /></td>
                <td className="px-4 py-3"><Flag value={item.isProxy} label="Proxy classification" /></td>
                <td className="px-4 py-3">
                  <span className={item.isEnriched ? "text-emerald-700" : "text-amber-700"}>{item.isEnriched ? "Enriched" : "Pending"}</span>
                  {item.enrichedAt ? <span className="mt-1 block text-slate-400">{new Date(item.enrichedAt).toLocaleDateString()}</span> : null}
                </td>
              </tr>
            ))}
            {data.items.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">No IP addresses match these filters.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
