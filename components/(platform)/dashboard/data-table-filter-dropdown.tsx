"use client";

import { ChevronDown, Filter } from "lucide-react";
import type {
  FilterMode,
  FilterOptionGroups,
  FilterSelections,
  ScanFilterName,
} from "./data-table-filter-model";
import { filterValuesMatch } from "./data-table-filter-model";

interface FilterDropdownProps {
  mode: FilterMode;
  options: FilterOptionGroups;
  selection: FilterSelections;
  otherSelection: FilterSelections;
  disabled: boolean;
  onToggle: (name: ScanFilterName, value: string) => void;
}

export function FilterDropdown({
  mode,
  options,
  selection,
  otherSelection,
  disabled,
  onToggle,
}: FilterDropdownProps) {
  const selectedCount = Object.values(selection).reduce(
    (count, values) => count + values.length,
    0,
  );
  const title = mode === "include" ? "Include" : "Exclude";

  return (
    <details className="group relative">
      <summary
        aria-label={`${title} filters`}
        className={`flex h-9 min-w-32 list-none items-center gap-2 border px-3 text-xs cursor-pointer rounded-xl font-medium transition-all [&::-webkit-details-marker]:hidden ${
          mode === "include"
            ? "border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100/60"
            : "border-rose-200 bg-rose-50/80 text-rose-700 hover:bg-rose-100/60"
        } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        onClick={(event) => {
          if (disabled) event.preventDefault();
        }}
      >
        <Filter className="h-3.5 w-3.5" />
        <span>
          {title}
          {selectedCount ? ` (${String(selectedCount)})` : ""}
        </span>
        <ChevronDown className="ml-auto h-3.5 w-3.5 text-slate-400 group-open:rotate-180 transition-transform" />
      </summary>
      <FilterOptionGroups
        mode={mode}
        options={options}
        selection={selection}
        otherSelection={otherSelection}
        disabled={disabled}
        onToggle={onToggle}
      />
    </details>
  );
}

function FilterOptionGroups({
  mode,
  options,
  selection,
  otherSelection,
  disabled,
  onToggle,
}: FilterDropdownProps) {
  return (
    <div className="absolute left-0 top-full z-50 mt-1 max-h-[min(70vh,420px)] w-72 overflow-y-auto border border-slate-200 bg-white p-3 shadow-xl rounded-2xl">
      {options.map((group) => (
        <fieldset key={group.name} className="mb-3 last:mb-0">
          <legend className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {group.label}
          </legend>
          {group.options.length > 0 ? (
            group.options.map((option) => (
              <FilterOption
                key={option.value}
                mode={mode}
                group={group}
                option={option}
                selection={selection}
                otherSelection={otherSelection}
                disabled={disabled}
                onToggle={onToggle}
              />
            ))
          ) : (
            <p className="px-2 text-xs text-slate-400 py-1">
              No options available
            </p>
          )}
        </fieldset>
      ))}
    </div>
  );
}

function FilterOption({
  mode,
  group,
  option,
  selection,
  otherSelection,
  disabled,
  onToggle,
}: Pick<
  FilterDropdownProps,
  "mode" | "selection" | "otherSelection" | "disabled" | "onToggle"
> & {
  group: FilterOptionGroups[number];
  option: FilterOptionGroups[number]["options"][number];
}) {
  const checked = selection[group.name].includes(option.value);
  const selectedOpposite = otherSelection[group.name].some((value) =>
    filterValuesMatch(group.name, value, option.value),
  );

  return (
    <label
      className={`flex min-h-8 items-center gap-2 px-2 rounded-lg text-xs transition-colors ${
        selectedOpposite
          ? "cursor-not-allowed text-slate-300"
          : "cursor-pointer text-slate-700 hover:bg-slate-100"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled || selectedOpposite}
        onChange={() => {
          onToggle(group.name, option.value);
        }}
        className="accent-blue-600 rounded"
      />
      <span className="truncate">{option.label}</span>
      {selectedOpposite ? (
        <span className="ml-auto text-[10px] text-slate-400">
          in {mode === "include" ? "exclude" : "include"}
        </span>
      ) : null}
    </label>
  );
}
