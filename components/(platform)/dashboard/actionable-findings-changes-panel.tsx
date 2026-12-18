import type { ActionableFindingsResponse } from "./actionableFindingsContracts";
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
        : change.field ?? "Changed";

  return (
    <div
      className="grid gap-2 py-3 first:pt-0 last:pb-0 md:grid-cols-[minmax(140px,0.7fr)_minmax(0,1.3fr)]"
    >
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-slate-800">
          {change.hostname}
        </p>
        <p className="text-[11px] text-slate-400">{changeLabel}</p>
      </div>
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        <div className="min-w-0">
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">
            Previous
          </span>
          <p className="break-words text-xs text-slate-600">
            {formatDeltaValue(change.previousValue)}
          </p>
        </div>
        <div className="min-w-0">
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">
            New
          </span>
          <p className="break-words text-xs text-slate-700">
            {formatDeltaValue(change.newValue)}
          </p>
        </div>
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
        <EmptyFindingsState
          label="No relevant changes recorded for the latest completed scan."
        />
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
