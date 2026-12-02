import { Card } from "@/components/ui/card";

export function MiddleDashboardPanel() {
  return (
    <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-sm font-sans text-slate-700 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Attention Required
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Notable findings from the latest scan, with supporting evidence and
            suggested next steps.
          </p>
        </div>
      </div>

      <p className="text-sm text-slate-500">CVEs</p>
    </Card>
  );
}
