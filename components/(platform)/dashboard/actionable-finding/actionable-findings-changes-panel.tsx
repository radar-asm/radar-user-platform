import {
  formatDeltaValue,
  getActionableChangeKey,
} from "./actionable-findings-formatters";
import {
  CollectionPager,
  EmptyFindingsState,
  FindingsPanel,
  type ActionableFindingsPageChange,
} from "./actionable-findings-ui";

import type { ActionableFindingsResponse } from "./actionableFindingsContracts";

function RelevantChangeRow({
  change,
}: {
  change: ActionableFindingsResponse["changes"][number];
}) {
  const changeLabel =
    change.changeType === 1
      ? "New subdomain"
      : change.changeType === 2
        ? "Removed subdomain"
        : (change.field ?? "Changed");

  const prevText = formatDeltaValue(change.previousValue);
  const newText = formatDeltaValue(change.newValue);
  const isRemoved = !change.newValue && Boolean(change.previousValue);
  const isAdded = !change.previousValue && Boolean(change.newValue);

  return (
    <div className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0 shrink-0 sm:w-52">
        <p className="truncate font-mono text-xs font-semibold text-slate-800">
          {change.hostname}
        </p>
        <p className="text-[11px] text-slate-400">{changeLabel}</p>
      </div>

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 font-mono text-[11px]">
        {isRemoved ? (
          <>
            <span className="break-all text-slate-400 line-through">
              {prevText}
            </span>
            <span className="rounded bg-amber-50 px-1.5 py-0.5 font-sans text-[10px] font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
              Removed / N-I
            </span>
          </>
        ) : isAdded ? (
          <>
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-sans text-[10px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
              Added
            </span>
            <span className="break-all rounded bg-emerald-50/70 px-1.5 py-0.5 font-medium text-emerald-800">
              {newText}
            </span>
          </>
        ) : (
          <>
            <span className="break-all text-slate-400 line-through">
              {prevText}
            </span>
            <span className="text-slate-300">→</span>
            <span className="break-all rounded bg-sky-50 px-1.5 py-0.5 font-medium text-sky-800 ring-1 ring-inset ring-sky-200">
              {newText}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
export function RelevantChangesPanel({
  data,
  onPageChange,
}: {
  data: ActionableFindingsResponse;
  onPageChange: ActionableFindingsPageChange;
}) {
  return (
    <FindingsPanel
      title="Relevant changes"
      count={data.summary.relevantChangesTotal}
    >
      {data.changes.length === 0 ? (
        <EmptyFindingsState label="No relevant changes recorded for the latest completed scan." />
      ) : (
        <div className="divide-y divide-slate-100">
          {data.changes.map((change, index) => (
            <RelevantChangeRow
              key={getActionableChangeKey(
                change.hostname,
                change.field,
                change.changeType,
                index,
              )}
              change={change}
            />
          ))}
        </div>
      )}
      <CollectionPager
        collection="changes"
        pagination={data.changesPagination}
        onPageChange={onPageChange}
      />
    </FindingsPanel>
  );
}
