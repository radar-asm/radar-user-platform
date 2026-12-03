import { DashboardClientComponent } from "@/components/(platform)/dashboard/container";
import { DashboardClientComponentContainer } from "@/components/(platform)/dashboard/dashboardComponents";
import { loadAttentionRequiredCves } from "./attention-required-data";
import { resolveDashboardPageData } from "./dashboard-data";

export const dynamic = "force-dynamic";

function EmptyDashboard() {
  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer
        initialHosts={{
          scanId: 0,
          targetRoot: "",
          previousAssetsCount: 0,
          hosts: [],
        }}
        organizationId={0}
      />
    </DashboardClientComponent>
  );
}

function DashboardLoadError() {
  return (
    <div
      role="alert"
      className="flex min-h-[400px] w-full flex-col items-center justify-center gap-2 p-8 text-center"
    >
      <h2 className="text-lg font-semibold text-rose-600">
        Unable to load dashboard data
      </h2>
      <p className="text-sm text-slate-500">
        One or more backend responses did not match the expected data contract.
      </p>
    </div>
  );
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ orgId?: string }>;
}) {
  const result = await resolveDashboardPageData(params);
  if (result.kind === "empty") return <EmptyDashboard />;
  if (result.kind === "error") return <DashboardLoadError />;
  const attentionCves = await loadAttentionRequiredCves(result.organizationId);

  return (
    <DashboardClientComponent>
      <DashboardClientComponentContainer
        initialHosts={result.initialHosts}
        organizationId={result.organizationId}
        attentionCves={attentionCves}
        


      />
    </DashboardClientComponent>
  );
}
