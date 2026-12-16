"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildDeltaHistoryHref,
  type DeltaHistorySelection,
} from "@/lib/delta/historyQuery";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

type DeltaHistoryPeriod = "week" | "month" | "year";

export function DeltaHistoryPeriodSelector() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const period = (searchParams.get("period") ?? "week") as DeltaHistoryPeriod;
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentYear = new Date().getUTCFullYear().toString();
  const selectedMonth = searchParams.get("month") ?? currentMonth;
  const selectedYear = searchParams.get("year") ?? currentYear;

  function selectPeriod(value: string) {
    const nextPeriod = value as DeltaHistoryPeriod;
    const selection: DeltaHistorySelection =
      nextPeriod === "month"
        ? { period: "month", month: selectedMonth }
        : nextPeriod === "year"
          ? { period: "year", year: selectedYear }
          : { period: "week" };

    startTransition(() => {
      router.push(
        buildDeltaHistoryHref(searchParams.toString(), selection) as Route,
        { scroll: false },
      );
    });
  }

  function selectMonth(value: string) {
    if (!/^\\d{4}-(0[1-9]|1[0-2])$/.test(value)) return;

    startTransition(() => {
      router.push(
        buildDeltaHistoryHref(searchParams.toString(), {
          period: "month",
          month: value,
        }) as Route,
        { scroll: false },
      );
    });
  }

  function selectYear(value: string) {
    if (!/^\\d{4}$/.test(value)) return;

    startTransition(() => {
      router.push(
        buildDeltaHistoryHref(searchParams.toString(), {
          period: "year",
          year: value,
        }) as Route,
        { scroll: false },
      );
    });
  }

  return (
    <div
      className="flex flex-wrap items-end gap-3"
      aria-busy={isPending}
      aria-label="Filter Delta history by time period"
    >
      <div className="space-y-1">
        <label className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
          Period
        </label>
        <Select
          value={period}
          onValueChange={selectPeriod}
          disabled={isPending}
        >
          <SelectTrigger
            className="w-32 bg-white"
            aria-label="History period"
          >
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
            value={selectedMonth}
            max={currentMonth}
            disabled={isPending}
            onChange={(event) => selectMonth(event.currentTarget.value)}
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
            value={selectedYear}
            disabled={isPending}
            onChange={(event) => selectYear(event.currentTarget.value)}
            className="w-28 bg-white"
          />
        </div>
      ) : null}

      <span className="pb-2 text-[10px] text-slate-400" role="status">
        {isPending ? "Updating history…" : "All dates use UTC"}
      </span>
    </div>
  );
}
