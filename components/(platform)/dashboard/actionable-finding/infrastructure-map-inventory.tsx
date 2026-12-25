import type { InfrastructureMapResponse } from "../infrastructure-map/infrastructure-map-contracts";

type IpItem = InfrastructureMapResponse["ipInventory"]["items"][number];

function Flag({ value, label }: { value: boolean | null; label: string }) {
  const text = value === null ? "Unknown" : value ? "Yes" : "No";
  const color =
    value === null
      ? "text-slate-500"
      : value
        ? "text-emerald-400"
        : "text-slate-400";
  return (
    <span className={color} title={label}>
      {text}
    </span>
  );
}

function IpIdentityCells({ item }: { item: IpItem }) {
  return (
    <>
      <td className="px-4 py-3">
        <span className="block font-mono font-semibold text-slate-100">
          {item.ip}
        </span>
        <span
          className="mt-1 block max-w-64 truncate text-slate-500"
          title={item.reverse ?? ""}
        >
          {item.reverse ?? "No reverse DNS"}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className="block font-medium text-slate-200">
          {item.asn ?? "—"}
        </span>
        <span className="mt-1 block max-w-48 truncate text-slate-400">
          {item.asnOwner ?? "Unknown owner"}
        </span>
        {item.asname ? (
          <span className="mt-1 block max-w-48 truncate text-slate-500">
            {item.asname}
          </span>
        ) : null}
      </td>
      <td className="px-4 py-3 text-slate-300">
        {[item.region, item.country].filter(Boolean).join(", ") || "Unknown"}
      </td>
      <td className="px-4 py-3 text-slate-300">{item.org ?? "—"}</td>
    </>
  );
}

function IpServerCell({ item }: { item: IpItem }) {
  return (
    <td className="px-4 py-3">
      <span
        className="block max-w-56 truncate text-slate-300"
        title={item.servers.join(", ")}
      >
        {item.servers.slice(0, 2).join(", ") || "—"}
      </span>
      {item.hostsTotal > 0 ? (
        <span className="mt-1 block text-slate-500">
          {item.hostsTotal.toLocaleString()} hosts
        </span>
      ) : null}
    </td>
  );
}

function IpClassificationCells({ item }: { item: IpItem }) {
  return (
    <>
      <td className="px-4 py-3">
        <Flag value={item.hosting} label="Hosting classification" />
      </td>
      <td className="px-4 py-3">
        <Flag value={item.isCloud} label="Cloud classification" />
      </td>
      <td className="px-4 py-3">
        <Flag value={item.isProxy} label="Proxy classification" />
      </td>
    </>
  );
}

function IpEnrichmentCell({ item }: { item: IpItem }) {
  return (
    <td className="px-4 py-3">
      <span className={item.isEnriched ? "text-emerald-400" : "text-amber-400"}>
        {item.isEnriched ? "Enriched" : "Pending"}
      </span>
      {item.enrichedAt ? (
        <span className="mt-1 block text-slate-500">
          {new Date(item.enrichedAt).toLocaleDateString()}
        </span>
      ) : null}
    </td>
  );
}

function InfrastructureIpRow({ item }: { item: IpItem }) {
  return (
    <tr className="align-top transition hover:bg-slate-800/40">
      <IpIdentityCells item={item} />
      <IpServerCell item={item} />
      <IpClassificationCells item={item} />
      <IpEnrichmentCell item={item} />
    </tr>
  );
}

export function InfrastructureMapInventory({
  data,
  onPageChange,
}: {
  data: InfrastructureMapResponse["ipInventory"];
  onPageChange: (page: number) => void;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-700/70 bg-[#111c2d]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/70 p-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">IP inventory</h3>
          <p className="text-xs text-slate-400">
            {data.pagination.totalItems.toLocaleString()} deduplicated addresses
            · enrichment and ownership details
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <button
            type="button"
            disabled={!data.pagination.hasPrevious}
            onClick={() => {
              onPageChange(data.pagination.page - 1);
            }}
            className="rounded-md border border-slate-600 px-3 py-1.5 transition hover:bg-slate-800 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="tabular-nums">
            Page {data.pagination.page} /{" "}
            {Math.max(1, data.pagination.totalPages)}
          </span>
          <button
            type="button"
            disabled={!data.pagination.hasNext}
            onClick={() => {
              onPageChange(data.pagination.page + 1);
            }}
            className="rounded-md border border-slate-600 px-3 py-1.5 transition hover:bg-slate-800 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
      <div className="max-h-[460px] overflow-auto">
        <table className="w-full min-w-[1180px] text-left text-xs">
          <thead className="sticky top-0 bg-[#17263a] text-[10px] uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">IP / Reverse DNS</th>
              <th className="px-4 py-3">ASN / Owner</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Server fingerprints</th>
              <th className="px-4 py-3">Hosting</th>
              <th className="px-4 py-3">Cloud</th>
              <th className="px-4 py-3">Proxy</th>
              <th className="px-4 py-3">Enrichment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/60">
            {data.items.map((item) => (
              <InfrastructureIpRow key={item.ip} item={item} />
            ))}
            {data.items.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No IP addresses match these filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
