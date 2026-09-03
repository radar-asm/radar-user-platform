"use client";
import { LoaderCircle, LoaderIcon, LoaderPinwheel, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { DataTable } from "./data-table";
import React, { useCallback, useState } from "react";
import { useAsyncScannerLogic } from "./useScanner";
import { useScannerVulnMetrics } from "./useScanner";
import { HostAsset } from "./utils";
import OrgValidationModal from "./OrgValidationModal";
import { startScanAction } from "@/app/actions";
import { useRouter } from "next/navigation"; // Asegurate de usar el de next/navigation

type MetricCard = {
  id: number;
  title: string;
  bigNumber: number | string;
  greyText: string;
  icon: any;
  color: string;
};

export interface InitialHosts {
  scanId: number;
  targetRoot: string;
  previousAssetsCount: number;
  hosts: HostAsset[];
}



interface MiddleDashboardPanelProps {
  onStartScan: (target: string) => Promise<{ success: boolean; requiresVerification?: boolean }>;
  loading: boolean;
}

export function DashboardClientComponentContainer({
  initialHosts,
}: {
  initialHosts: InitialHosts;
}) {
  const [validationRequest, setValidationRequest] = useState<{ domain: string; message: string } | null>(null);

  const handleRequiresValidation = useCallback((domain: string, message: string) => {
    setValidationRequest({ domain, message });
  }, []);

  const { loading, hosts, handleStartScan } = useAsyncScannerLogic(
    initialHosts,
    handleRequiresValidation
  );

  const { cardsData } = useScannerVulnMetrics(hosts);

  return (
    <>
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity duration-300 ${loading ? "opacity-60" : "opacity-100"}`}
      >
        {cardsData.map((item: MetricCard) => (
          <DashboardCard item={item} key={item.id} loading={loading} />
        ))}
      </div>
      <MiddleDashboardPanel
        onStartScan={handleStartScan}
        loading={loading}
      />
      <DataTable data={hosts} loading={loading} />

      <OrgValidationModal
        open={Boolean(validationRequest)}
        onOpenChange={(open: boolean) => {
          if (!open) setValidationRequest(null);
        }}
        domain={validationRequest?.domain ?? ""}
        message={validationRequest?.message ?? ""}
        onValidated={() => setValidationRequest(null)}
      />

    </>
  );
}

export function DashboardClientComponent({
  children
}: {
  children: React.ReactNode;
}) {

  return (
    <section className="space-y-6">
      {children}
    </section>
  );
}

export function DashboardCard({ item, loading }: { item: MetricCard, loading: boolean }) {
  return (
    <Card className="border-zinc-800 bg-zinc-900">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight text-white flex flex-row items-center justify-between space-y-0">
          <div className={item.color}>{item.bigNumber}</div>
          <span className={item.color}>{loading ? <LoaderCircle className="animate-spin" /> : item.icon}</span>
        </div>
        <p className={item.color}>{item.greyText}</p>
      </CardContent>
    </Card>
  );
}


export function MiddleDashboardPanel({
  onStartScan,
  loading,
}: MiddleDashboardPanelProps) {
  const [inputTarget, setInputTarget] = useState("");
  const router = useRouter();
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!inputTarget.trim() || loading) return;

    const res = await startScanAction();

    if (!res.authorized) {
      console.warn("Sesión inválida. Redirigiendo...");
      router.push("/login");
      return;
    }
    onStartScan(inputTarget.trim());
  }

  return (
    <Card className="bg-zinc-950 border-zinc-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          ACTIVE SCAN CONTROL PANEL
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              SCAN INITIATION
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Formulario de control integrado */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="eg. nmap.org"
                value={inputTarget}
                onChange={(e) => setInputTarget(e.target.value)}
                disabled={loading}
                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm font-mono text-white focus:outline-none focus:border-zinc-700 disabled:opacity-50"
              />

              <Button
                type="submit"
                disabled={loading || !inputTarget ? true : false}
                className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
              >
                {loading ? "SCANNING TARGET..." : "START SURFACE SCAN"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              SCAN SCHEDULER
            </CardTitle>
          </CardHeader>
        </Card>
      </CardContent>
    </Card>
  );
}
