const HERO_METRICS = [
  { label: "DISCOVERED ASSETS", value: "345", note: "Across scan history" },
  {
    label: "DETECTED VULNERABILITIES",
    value: "97",
    note: "Correlated findings",
  },
  { label: "CONFIGURATION CHANGES", value: "12", note: "Historical deltas" },
];

const INFRASTRUCTURE_CHANGES = [
  {
    type: "ADDED",
    asset: "staging.example.org",
    detail: "Newly discovered hostname",
    badge: "bg-emerald-50 text-emerald-700",
  },
  {
    type: "MUTATION",
    asset: "api.example.org",
    detail: "TLS configuration changed",
    badge: "bg-amber-50 text-amber-700",
  },
  {
    type: "REMOVED",
    asset: "legacy.example.org",
    detail: "No longer present in latest scan",
    badge: "bg-slate-100 text-slate-600",
  },
];

function PreviewWindowHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-slate-300" />
          <span className="size-2.5 rounded-full bg-slate-300" />
          <span className="size-2.5 rounded-full bg-slate-300" />
        </div>
        <span className="ml-2 text-[11px] font-medium text-slate-500">
          RADAR / ORGANIZATION OVERVIEW
        </span>
      </div>
      <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
        HISTORICAL SCAN DATA
      </span>
    </div>
  );
}

function PreviewMetrics() {
  return (
    <div className="grid gap-3 p-3 sm:grid-cols-3 sm:p-4">
      {HERO_METRICS.map((metric) => (
        <div
          key={metric.label}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <p className="text-[9px] font-semibold tracking-wider text-slate-400">
            {metric.label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {metric.value}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">{metric.note}</p>
        </div>
      ))}
    </div>
  );
}

function PreviewInfrastructureChanges() {
  return (
    <div className="mx-3 mb-3 rounded-xl border border-slate-200 bg-white p-4 sm:mx-4 sm:mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-800">
            Infrastructure drift
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Example of changes detected between consecutive scans
          </p>
        </div>
        <span className="text-[10px] font-medium text-slate-400">
          SCAN #046 → #047
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {INFRASTRUCTURE_CHANGES.map((change) => (
          <div
            key={change.type}
            className="flex flex-wrap items-center gap-2 border-t border-slate-100 py-2.5 first:border-0"
          >
            <span
              className={`min-w-20 rounded-md px-2 py-1 text-center text-[9px] font-bold tracking-wide ${change.badge}`}
            >
              {change.type}
            </span>
            <span className="font-mono text-[10px] text-slate-700">
              {change.asset}
            </span>
            <span className="ml-auto text-[10px] text-slate-400">
              {change.detail}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeHeroPreview() {
  return (
    <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-300/40 sm:p-3">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left">
        <PreviewWindowHeader />
        <PreviewMetrics />
        <PreviewInfrastructureChanges />
        <p className="px-4 pb-3 text-[9px] text-slate-400">
          Illustrative interface preview. Values shown are sample data.
        </p>
      </div>
    </div>
  );
}
