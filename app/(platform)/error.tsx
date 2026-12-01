"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import * as React from "react";

interface PlatformErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

function ErrorDetails({ error }: Pick<PlatformErrorProps, "error">) {
  return (
    <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-[11px] text-slate-600 space-y-1">
      <div className="font-mono text-slate-800 break-words">
        {error.message}
      </div>
      {error.digest ? (
        <div className="font-mono text-[10px] text-slate-400">
          Digest: {error.digest}
        </div>
      ) : null}
    </div>
  );
}

export default function PlatformError({ error, reset }: PlatformErrorProps) {
  React.useEffect(() => {
    // Acá podés mandar el error a tu logger / observabilidad si querés
    console.error("Platform error boundary caught:", error);
  }, [error]);

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-1 items-center justify-center bg-[#f2f4f7] p-6 font-sans text-[#1a1f26]">
      <Card className="w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm gap-0">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Platform Runtime Guard
              </p>
              <h1 className="text-base font-bold text-slate-900">
                Something went wrong in this view
              </h1>
            </div>
          </div>

          <Badge
            variant="outline"
            className="rounded-md border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700"
          >
            Error
          </Badge>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-600">
          An unexpected error occurred while rendering this section of Radar.
          Your active session and workspace remain intact—you can retry the
          render or return to the dashboard.
        </p>

        {/* Detalle técnico discreto (útil en dev o con digest en prod) */}
        <ErrorDetails error={error} />

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            onClick={() => {
              reset();
            }}
            className="h-9 gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            Try again
          </Button>

          <Link href="/dashboard">
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-2 rounded-xl border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="size-3.5" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
