"use client";

import type { ScanFilterOptions, ScanPagination } from "@/app/types";
import type { GroupingState } from "@tanstack/react-table";
import { Layers, List, X } from "lucide-react";
import * as React from "react";
import { FilterDropdown } from "./data-table-filter-dropdown";
import {
  emptyFilterSelections,
  getFilterGroups,
  type FilterMode,
  type FilterSelections,
  type ScanFilterName,
} from "./data-table-filter-model";

export function useDataTableFilters() {
  const [includeFilters, setIncludeFilters] = React.useState<FilterSelections>(
    emptyFilterSelections,
  );
  const [excludeFilters, setExcludeFilters] = React.useState<FilterSelections>(
    emptyFilterSelections,
  );

  const toggleFilterValue = React.useCallback(
    (mode: FilterMode, name: ScanFilterName, value: string) => {
      const activeSetter =
        mode === "include" ? setIncludeFilters : setExcludeFilters;
      const otherSetter =
        mode === "include" ? setExcludeFilters : setIncludeFilters;
      const otherSelection =
        mode === "include" ? excludeFilters : includeFilters;

      activeSetter((current) => {
        const selected = current[name].includes(value);
        return {
          ...current,
          [name]: selected
            ? current[name].filter((item) => item !== value)
            : [...current[name], value],
        };
      });

      if (!otherSelection[name].includes(value)) return;
      otherSetter((current) => ({
        ...current,
        [name]: current[name].filter((item) => item !== value),
      }));
    },
    [excludeFilters, includeFilters],
  );
  const clearAllFilters = React.useCallback(() => {
    setIncludeFilters(emptyFilterSelections);
    setExcludeFilters(emptyFilterSelections);
  }, []);
  const hasActiveFilters =
    Object.values(includeFilters).some((values) => values.length > 0) ||
    Object.values(excludeFilters).some((values) => values.length > 0);

  return {
    includeFilters,
    excludeFilters,
    toggleFilterValue,
    clearAllFilters,
    hasActiveFilters,
  };
}

interface TopActionBarProps {
  filterOptions?: ScanFilterOptions | undefined;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
  toggleFilterValue: (
    mode: FilterMode,
    name: ScanFilterName,
    value: string,
  ) => void;
  filtersDisabled: boolean;
  toggleIpGrouping: () => void;
  grouping: GroupingState;
  hasActiveFilters: boolean;
  clearAllFilters: () => void;
  filteredCount: number;
  dataCount: number;
  totalCount: number;
  pageInfo?: ScanPagination | undefined;
  loading: boolean;
  showLoadingIndicator: boolean;
  showResultsCount?: boolean;
}

export function TopActionBar({
  filterOptions,
  includeFilters,
  excludeFilters,
  toggleFilterValue,
  filtersDisabled,
  toggleIpGrouping,
  grouping,
  hasActiveFilters,
  clearAllFilters,
  filteredCount,
  dataCount,
  totalCount,
  pageInfo,
  loading,
  showLoadingIndicator,
  showResultsCount = true,
}: TopActionBarProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 py-2">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {filterOptions ? (
            <FilterDropdowns
              filterOptions={filterOptions}
              includeFilters={includeFilters}
              excludeFilters={excludeFilters}
              filtersDisabled={filtersDisabled}
              toggleFilterValue={toggleFilterValue}
            />
          ) : null}
          <GroupingButton grouping={grouping} onToggle={toggleIpGrouping} />
          {hasActiveFilters ? (
            <button
              onClick={clearAllFilters}
              className="h-9 w-full md:w-auto px-3 text-xs flex items-center justify-center gap-1.5 text-slate-600 border border-dashed border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5 shrink-0" />
              <span>Reset Filters</span>
            </button>
          ) : (
            <div className="hidden md:block" />
          )}
        </div>
        {showResultsCount ? (
          <ResultsCount
            filteredCount={filteredCount}
            dataCount={dataCount}
            totalCount={totalCount}
            pageInfo={pageInfo}
          />
        ) : null}
      </div>
      {loading && showLoadingIndicator ? <LoadingIndicator /> : null}
    </>
  );
}

function FilterDropdowns({
  filterOptions,
  includeFilters,
  excludeFilters,
  filtersDisabled,
  toggleFilterValue,
}: {
  filterOptions: ScanFilterOptions;
  includeFilters: FilterSelections;
  excludeFilters: FilterSelections;
  filtersDisabled: boolean;
  toggleFilterValue: TopActionBarProps["toggleFilterValue"];
}) {
  const options = getFilterGroups(filterOptions);
  return (
    <>
      {(["include", "exclude"] as const).map((mode) => (
        <FilterDropdown
          key={mode}
          mode={mode}
          options={options}
          selection={mode === "include" ? includeFilters : excludeFilters}
          otherSelection={mode === "include" ? excludeFilters : includeFilters}
          disabled={filtersDisabled}
          onToggle={(name, value) => {
            toggleFilterValue(mode, name, value);
          }}
        />
      ))}
    </>
  );
}

function GroupingButton({
  grouping,
  onToggle,
}: {
  grouping: GroupingState;
  onToggle: () => void;
}) {
  const isGrouped = grouping.includes("ip");

  return (
    <button
      onClick={onToggle}
      className={`h-9 w-full md:w-auto px-3 text-xs flex items-center rounded-xl justify-center gap-1.5 border font-medium cursor-pointer transition-all ${
        isGrouped
          ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
      }`}
    >
      {isGrouped ? (
        <Layers className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <List className="h-3.5 w-3.5 shrink-0" />
      )}
      <span className="truncate">
        {isGrouped ? "Grouped by IP" : "Flat View"}
      </span>
    </button>
  );
}

function ResultsCount({
  filteredCount,
  dataCount,
  totalCount,
  pageInfo,
}: Pick<
  TopActionBarProps,
  "filteredCount" | "dataCount" | "totalCount" | "pageInfo"
>) {
  return (
    <div className="text-xs text-slate-500 font-sans ml-auto w-full md:w-auto text-right">
      Showing {filteredCount} of {dataCount}
      {pageInfo ? " on this page" : " targets"}
      {pageInfo ? ` · ${String(totalCount)} total` : ""}
    </div>
  );
}

function LoadingIndicator() {
  return (
    <div className="relative h-[2px] w-full bg-slate-200 overflow-hidden rounded">
      <div className="h-full bg-blue-600 animate-[scan_1.5s_ease-in-out_infinite]" />
    </div>
  );
}
