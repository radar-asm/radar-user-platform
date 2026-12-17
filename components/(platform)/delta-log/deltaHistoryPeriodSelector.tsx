"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DeltaHistoryPeriodSchema,
  type DeltaHistoryPeriod,
} from "@/lib/delta/contracts";
import {
  buildDeltaHistoryHref,
  type DeltaHistorySelection,
} from "@/lib/delta/historyQuery";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type SyntheticEvent } from "react";

interface DeltaHistoryPeriodSelectorProps {
  initialPeriod: DeltaHistoryPeriod;
  initialMonth?: string;
  initialYear?: string;
}

function buildSelection(
  period: DeltaHistoryPeriod,
  month: string,
  year: string,
): DeltaHistorySelection {
  if (period === "month") return { period, month };
  if (period === "year") return { period, year };
  if (period === "last_scan") return { period: "last_scan" };
  return { period: "week" };
}

function PeriodField({
  value,
  onChange,
}: {
  value: DeltaHistoryPeriod;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
        Period
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-32 bg-white" aria-label="History period">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="last_scan">Last scan</SelectItem>
          <SelectItem value="week">Last 7 days</SelectItem>
          <SelectItem value="month">Month</SelectItem>
          <SelectItem value="year">Year</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function buildCurrentYearMonths(): string[] {
  const year = new Date().getUTCFullYear();
  return Array.from({ length: 12 }, (_, index) => {
    const monthNumber = String(index + 1).padStart(2, "0");
    return `${String(year)}-${monthNumber}`;
  });
}

function MonthField({
  value,
  max,
  onChange,
}: {
  value: string;
  max: string;
  onChange: (value: string) => void;
}) {
  const months = buildCurrentYearMonths();

  return (
    <div className="space-y-1">
      <label
        htmlFor="delta-history-month"
        className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase"
      >
        Month
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id="delta-history-month"
          className="w-40 bg-white"
          aria-label="History month"
        >
          <SelectValue placeholder="Select month" />
        </SelectTrigger>
        <SelectContent>
          {months.map((month) => (
            <SelectItem key={month} value={month} disabled={month > max}>
              {month}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function YearField({
  value,
  max,
  onChange,
}: {
  value: string;
  max: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="my-1 space-y-1">
      <label
        htmlFor="delta-history-year"
        className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase"
      >
        Year
      </label>
      <Input
        id="delta-history-year"
        type="number"
        inputMode="numeric"
        min={1900}
        max={Number(max)}
        step={1}
        value={value}
        onChange={(event) => {
          onChange(event.currentTarget.value);
        }}
        className="w-28 bg-white"
      />
    </div>
  );
}

export function DeltaHistoryPeriodSelector({
  initialPeriod,
  initialMonth,
  initialYear,
}: DeltaHistoryPeriodSelectorProps) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentYear = new Date().getUTCFullYear().toString();
  const [period, setPeriod] = useState(initialPeriod);
  const [month, setMonth] = useState(initialMonth ?? currentMonth);
  const [year, setYear] = useState(initialYear ?? currentYear);
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const selection = buildSelection(period, month, year);
    const search = searchParams.toString();
    const href = buildDeltaHistoryHref(search ? `?${search}` : "", selection);
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
    router.push(href as Route);
  }

  function handlePeriodChange(value: string) {
    const parsed = DeltaHistoryPeriodSchema.safeParse(value);
    if (parsed.success) setPeriod(parsed.data);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3"
      aria-label="Filter Delta history by time period"
    >
      <div className="flex flex-wrap items-end gap-3">
        <PeriodField value={period} onChange={handlePeriodChange} />
        {period === "month" ? (
          <MonthField value={month} max={currentMonth} onChange={setMonth} />
        ) : null}
        {period === "year" ? (
          <YearField value={year} max={currentYear} onChange={setYear} />
        ) : null}
      </div>
      <Button
        type="submit"
        size="sm"
        variant="outline"
        className="my-1 h-8 px-3 text-xs"
      >
        Apply
      </Button>
    </form>
  );
}
