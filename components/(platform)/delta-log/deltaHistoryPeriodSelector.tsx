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
import { useState, type FormEvent } from "react";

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
  return { period: "week" };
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPeriod = DeltaHistoryPeriodSchema.safeParse(period);
    if (!parsedPeriod.success) return;

    const selection = buildSelection(parsedPeriod.data, month, year);
    window.location.assign(
      buildDeltaHistoryHref(window.location.search, selection),
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3"
      aria-label="Filter Delta history by time period"
    >
      <div className="space-y-1">
        <label className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
          Period
        </label>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-32 bg-white" aria-label="History period">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Last 7 days</SelectItem>
            <SelectItem value="month">Month</SelectItem>
            <SelectItem value="year">Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {period === "month" ? (
        <div className="space-y-1">
          <label
            htmlFor="delta-history-month"
            className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase"
          >
            Month
          </label>
          <Input
            id="delta-history-month"
            type="month"
            value={month}
            max={currentMonth}
            onChange={(event) => {
              setMonth(event.currentTarget.value);
            }}
            className="w-40 bg-white"
          />
        </div>
      ) : null}

      {period === "year" ? (
        <div className="space-y-1">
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
            max={currentYear}
            step={1}
            value={year}
            onChange={(event) => {
              setYear(event.currentTarget.value);
            }}
            className="w-28 bg-white"
          />
        </div>
      ) : null}

      <Button type="submit" size="sm" variant="outline">
        Apply
      </Button>
      <span className="pb-2 text-[10px] text-slate-400">
        All dates use UTC
      </span>
    </form>
  );
}
