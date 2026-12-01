"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ShieldCheck } from "lucide-react";
import type { OrganizationValidationMethod } from "./useOrganizationValidation";

interface ValidationMethodSelectorProps {
  method: OrganizationValidationMethod;
  setMethod: (method: OrganizationValidationMethod) => void;
}

function ValidationMethodSelector({
  method,
  setMethod,
}: ValidationMethodSelectorProps) {
  return (
    <div className="space-y-2">
      <Label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
        Validation Method
      </Label>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setMethod("http");
          }}
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
            method === "http"
              ? "border-blue-600 bg-blue-50 text-blue-700 shadow-2xs"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          HTTP File
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod("dns");
          }}
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
            method === "dns"
              ? "border-blue-600 bg-blue-50 text-blue-700 shadow-2xs"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          DNS Record
        </button>
      </div>
    </div>
  );
}

interface ValidationInstructionsProps {
  domain: string;
  method: OrganizationValidationMethod;
  token: string;
  tokenLoading: boolean;
  tokenError: string;
}

function ValidationInstructions({
  domain,
  method,
  token,
  tokenLoading,
  tokenError,
}: ValidationInstructionsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Validation Token
        </Label>
        <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800 select-all">
          {tokenLoading
            ? "Loading token..."
            : tokenError || token || "No token available"}
        </pre>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-xs text-slate-600 leading-relaxed space-y-1.5">
        {method === "http" ? (
          <>
            <p className="font-semibold text-[#1a1f26]">
              HTTP Verification Instructions
            </p>
            <p>
              Create a plain-text file at{" "}
              <code className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[11px] text-blue-700">
                https://{domain}/.well-known/radar.txt
              </code>{" "}
              and paste only the validation token above inside it.
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold text-[#1a1f26]">
              DNS Verification Instructions
            </p>
            <p>
              Create a DNS{" "}
              <code className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[11px] text-slate-800">
                TXT
              </code>{" "}
              record for{" "}
              <code className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[11px] text-blue-700">
                {domain}
              </code>{" "}
              and set its value to the exact validation token above without
              extra text.
            </p>
          </>
        )}
      </div>
    </>
  );
}

interface ValidationContentProps extends ValidationInstructionsProps {
  method: OrganizationValidationMethod;
  setMethod: (method: OrganizationValidationMethod) => void;
  error: string;
  success: string;
}

function ValidationContent({
  domain,
  method,
  setMethod,
  token,
  tokenLoading,
  tokenError,
  error,
  success,
}: ValidationContentProps) {
  return (
    <div className="flex-1 overflow-y-auto space-y-5 p-6">
      <div className="space-y-1.5">
        <Label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Domain to Validate
        </Label>
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 font-mono text-xs font-medium text-slate-800">
          {domain || "N/A"}
        </div>
      </div>
      <ValidationMethodSelector method={method} setMethod={setMethod} />
      <ValidationInstructions
        domain={domain}
        method={method}
        token={token}
        tokenLoading={tokenLoading}
        tokenError={tokenError}
      />
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
          {success}
        </div>
      ) : null}
    </div>
  );
}

interface OrganizationValidationSheetProps extends ValidationContentProps {
  open: boolean;
  message: string;
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: () => void;
  submitDisabled: boolean;
}

export function OrganizationValidationSheet({
  open,
  domain,
  message,
  onOpenChange,
  onSubmit,
  submitting,
  submitDisabled,
  ...content
}: OrganizationValidationSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="max-w-md bg-white border-l border-slate-200 font-sans text-[#1a1f26] p-0 flex flex-col"
      >
        <SheetHeader className="p-0 border-b border-slate-100">
          <div className="flex items-start gap-3 bg-blue-50/60 p-6">
            <div className="p-2 rounded-xl bg-blue-100/80 text-blue-600 shrink-0 mt-0.5">
              <ShieldCheck className="size-5" />
            </div>
            <div className="space-y-1 text-left">
              <SheetTitle className="text-base font-bold text-[#1a1f26]">
                Organization Validation
              </SheetTitle>
              <SheetDescription className="text-xs text-slate-600 leading-relaxed">
                {message}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>
        <ValidationContent domain={domain} {...content} />
        <SheetFooter className="p-6 pt-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex flex-col gap-2.5 w-full">
            <Button
              type="button"
              onClick={onSubmit}
              disabled={submitDisabled}
              className="w-full h-10 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white font-medium text-xs shadow-sm transition-all cursor-pointer disabled:bg-slate-200 disabled:text-slate-400"
            >
              {submitting ? "Verifying Ownership..." : "Verify & Validate"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full h-10 rounded-xl border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#1a1f26] font-medium text-xs cursor-pointer"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              Close
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
