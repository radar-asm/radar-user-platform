import type { ReactNode } from "react";
import type { ActionableFindingsCollection } from "./actionable-findings-api";
import type { ActionablePagination } from "./actionableFindingsContracts";

export function FindingsPanel({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 border border-slate-200 bg-white p-4 shadow-sm rounded-lg max-h-[calc(100vh-16rem)] overflow-y-auto">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {title}
        </h3>
        <span className="font-mono text-xs text-slate-500">{count}</span>
      </div>
      {children}
    </section>
  );
}

export function EmptyFindingsState({ label }: { label: string }) {
  return <p className="py-5 text-center text-xs text-slate-400">{label}</p>;
}

export type ActionableFindingsPageChange = (
  collection: ActionableFindingsCollection,
  page: number,
) => void;

export function CollectionPager({
  collection,
  pagination,
  onPageChange,
}: {
  collection: ActionableFindingsCollection;
  pagination: ActionablePagination;
  onPageChange: (
    collection: ActionableFindingsCollection,
    page: number,
  ) => void;
}) {
  if (pagination.totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-end gap-2 pt-2">
      <button
        type="button"
        disabled={!pagination.hasPrevious}
        onClick={() => {
          onPageChange(collection, pagination.page - 1);
        }}
        className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-xs text-slate-500">
        {String(pagination.page)} / {String(pagination.totalPages)}
      </span>
      <button
        type="button"
        disabled={!pagination.hasNext}
        onClick={() => {
          onPageChange(collection, pagination.page + 1);
        }}
        className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
