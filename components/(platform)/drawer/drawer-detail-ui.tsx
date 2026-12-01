"use client";

import type { AnalysisConfidence, TargetData } from "@/app/types";
import { Badge } from "@/components/ui/badge";
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Terminal, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";

const confidenceClasses: Record<AnalysisConfidence, string> = {
  high: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-slate-100 text-slate-700 border-slate-200",
};

export async function handleCopy(text: string | null | string[]) {
  if (text === null || text === "") return;

  try {
    const clipboardText = Array.isArray(text) ? text.join(", ") : text;
    await navigator.clipboard.writeText(clipboardText);
    toast.success("URL copied");
  } catch (error: unknown) {
    console.error("Error al copiar:", error);
    toast.error("Unable to copy URL");
  }
}

export function formatDate(isoString: string | null): string {
  if (!isoString) return "-";

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function Field({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-slate-500 uppercase tracking-wider flex items-center gap-1 font-sans text-xs font-semibold">
        {icon} {label}
      </Label>
      <Input
        disabled
        readOnly
        value={value.length > 0 ? value : "None Detected"}
        className="bg-slate-50 border-slate-200 text-slate-700 font-mono text-xs h-9 focus-visible:ring-0 disabled:opacity-100 rounded-xl shadow-2xs"
      />
    </div>
  );
}

type DataValueContent = string | number | boolean | null | undefined;

export function DataValue({
  label,
  value,
}: {
  label: string;
  value: DataValueContent;
}) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "None Detected"
      : String(value);
  const style =
    displayValue === "complete" && label === "Analysis State"
      ? "text-emerald-700 font-semibold break-words"
      : "text-slate-700 break-words font-medium";

  return (
    <div className="min-w-0">
      <span className="text-slate-400 block uppercase tracking-wider text-[10px] font-semibold">
        {label}
      </span>
      <span className={`text-xs ${style}`}>{displayValue}</span>
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center h-full w-full">
      <svg
        className="animate-spin h-8 w-8 text-blue-600"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.314 2.686 6 6 6v-1.709z"
        />
      </svg>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: number }) {
  const className =
    priority >= 2
      ? "bg-rose-50 text-rose-700 border-rose-200"
      : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <Badge
      className={`font-sans text-[10px] font-semibold uppercase px-2 py-0.5 rounded-lg border ${className}`}
    >
      Priority {priority >= 2 ? "High Risk" : "Standard"}
    </Badge>
  );
}

function ConfidenceBadge({ target }: { target: TargetData }) {
  const confidence = target.analysis_confidence;
  if (!confidence) return null;

  return (
    <Badge
      variant="outline"
      className={`font-sans text-[10px] font-medium uppercase px-2 py-0.5 rounded-lg border ${confidenceClasses[confidence]}`}
    >
      Phase {target.analysis_phase ?? 2} &bull; Confidence: {confidence}
    </Badge>
  );
}

function TargetIdentity({ target }: { target: TargetData }) {
  return (
    <div className="flex justify-between lg:items-start mt-2">
      <div className="space-y-1">
        <DrawerTitle className="text-base font-bold text-[#1a1f26] flex items-center gap-2 tracking-tight min-w-0 font-sans">
          <Terminal className="size-4 text-blue-600 shrink-0" />
          <button
            className="truncate cursor-pointer hover:text-blue-600 transition-colors font-mono text-sm"
            onClick={() => {
              void handleCopy(target.host);
            }}
            title="Copy url"
          >
            {target.host}
          </button>
        </DrawerTitle>
        <DrawerDescription className="text-slate-500 font-sans text-xs">
          IP:{" "}
          <span
            className="text-slate-800 font-mono font-medium cursor-pointer hover:text-blue-600"
            onClick={() => {
              void handleCopy(target.ip);
            }}
            title="Copy ip address"
          >
            {target.ip}
          </span>{" "}
          &bull; Target Scope ID #{target.id}
        </DrawerDescription>
      </div>
    </div>
  );
}

function TargetStatus({ target }: { target: TargetData }) {
  const hasSuccessfulResponse =
    target.statusCode !== null &&
    target.statusCode !== 0 &&
    target.statusCode < 400;
  const statusText =
    target.statusCode === null || target.statusCode === 0
      ? "No Response"
      : String(target.statusCode);
  const title = target.title?.trim() ? target.title : "Unknown Title";

  return (
    <div className="flex items-center gap-2 mt-2 font-sans text-xs">
      <span className="text-slate-500 font-medium">HTTP STATUS:</span>
      <Badge
        variant="outline"
        className={`py-0.5 px-2 text-xs font-semibold rounded-lg ${
          hasSuccessfulResponse
            ? "text-amber-700 border-amber-200 bg-amber-50"
            : "text-rose-700 border-rose-200 bg-rose-50"
        }`}
      >
        {statusText} - {title}
      </Badge>
    </div>
  );
}

function SecurityGapList({ missingHeaders }: { missingHeaders: string[] }) {
  if (missingHeaders.length === 0) return null;

  return (
    <div className="mt-2.5 flex flex-wrap gap-1.5 items-center text-xs">
      <span className="text-slate-500 font-sans font-semibold uppercase text-[10px] mr-1 flex items-center gap-1">
        <ShieldAlert className="size-3.5 text-rose-600" /> Security Gaps:
      </span>
      {missingHeaders.map((header) => (
        <Badge
          key={header}
          className="bg-rose-50 text-rose-700 border border-rose-200 font-sans font-medium px-2 py-0.5 text-[10px] rounded-lg"
        >
          {header}
        </Badge>
      ))}
    </div>
  );
}

export function DrawerDetailHeader({
  target,
  missingHeaders,
}: {
  target: TargetData;
  missingHeaders: string[];
}) {
  return (
    <DrawerHeader className="gap-2 border-b border-slate-100 pb-5 pt-6 px-6 bg-slate-50/50">
      <div className="flex items-center gap-2 flex-wrap">
        <PriorityBadge priority={target.priority} />
        <ConfidenceBadge target={target} />
      </div>
      <TargetIdentity target={target} />
      <TargetStatus target={target} />
      <SecurityGapList missingHeaders={missingHeaders} />
    </DrawerHeader>
  );
}
