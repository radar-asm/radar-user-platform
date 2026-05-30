"use client";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { DataTable } from "../ui/data-table";
import { useState } from "react";
import { UseAsyncScannerLogic } from "./useScanner";
import { UseScannerVulnMetrics } from "./useScanner";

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

export interface HostAsset {
  scanId: number;
  status: string;
  target: string;
  ip: string;
  priority: number;
  webserver: string;
  open_ports: Array<{
    port: number;
    service: string;
    version: string;
  }>;
  http_intel: Array<{
    protocol: number;
    status: number;
    security: {
      hsts:boolean,
      csp:boolean,
      nosniff:boolean,
      xfo:boolean,
      "strict-transport-security": boolean;
      "content-security-policy": boolean;
      "x-frame-options": boolean;
      "x-content-type-options": boolean;
    };
    server: string;
    poweredBy: string | null;
  }>;
}

interface MiddleDashboardPanelProps {
  onStartScan: (target: string) => Promise<void>;
  loading: boolean;
  progress: number;
  phase: string;
}

export function DashboardClientComponent({
  initialHosts,
}: {
  initialHosts: InitialHosts;
}) {
  console.log("initialhost", initialHosts, initialHosts.hosts);
  const { loading, currentPhase, currentProgress, hosts, handleStartScan } =
    UseAsyncScannerLogic(initialHosts);
  const { cardsData } = UseScannerVulnMetrics(hosts);

  return (
    <section className="space-y-6">
      {/* 1. Tarjetas reciben data calculada en caliente */}
      <div
        className={`grid grid-cols-4 gap-4 transition-opacity duration-300 ${loading ? "opacity-60" : "opacity-100"}`}
      >
        {cardsData.map((item: MetricCard) => (
          <DashboardCard item={item} key={item.id} />
        ))}
      </div>

      <MiddleDashboardPanel
        onStartScan={handleStartScan}
        loading={loading}
        progress={currentProgress}
        phase={currentPhase}
      />

      <DataTable data={hosts} />
    </section>
  );
}

export function DashboardCard({ item }: { item: MetricCard }) {
  return (
    <Card className="border-zinc-800 bg-zinc-950">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight text-white flex flex-row items-center justify-between space-y-0">
          <div className={item.color}>{item.bigNumber}</div>
          <span className={item.color}>{item.icon}</span>
        </div>
        <p className={item.color}>{item.greyText}</p>
      </CardContent>
    </Card>
  );
}

function Phases({
  title,
  condition,
  fallback,
  fallbacktitle,
}: {
  title: string;
  condition: boolean;
  fallback: boolean;
  fallbacktitle: string;
}) {
  return (
    <div className="flex justify-between text-sm text-zinc-300">
      {title}
      {condition ? (
        <Badge
          variant="outline"
          className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5"
        >
          <ShieldCheck className="size-3" /> Done
        </Badge>
      ) : fallback ? (
        <Badge
          variant="outline"
          className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5 animate-pulse"
        >
          <RefreshCw className="size-3 animate-spin" />
          {fallbacktitle}
        </Badge>
      ) : (
        <span className="text-zinc-600 text-xs">Off...</span>
      )}
    </div>
  );
}

export function MiddleDashboardPanel({
  onStartScan,
  loading,
  progress,
  phase,
}: MiddleDashboardPanelProps) {
  const [inputTarget, setInputTarget] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!inputTarget.trim() || loading) return;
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
            {loading && (
              <CardTitle className="text-xs font-bold tracking-wider text-[#deff9a] uppercase">
                {progress}%
              </CardTitle>
            )}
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
                disabled={loading || inputTarget ? false : true}
                className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:bg-zinc-800 disabled:text-zinc-500"
              >
                {loading ? "SCANNING TARGET..." : "START SURFACE SCAN"}
              </Button>
            </form>
            <div className="space-y-4 pt-2">
              <Phases
                title={"Phase 1: Domain Ingest"}
                condition={phase !== "idle" && phase !== "phase-1"}
                fallback={phase === "phase-1"}
                fallbacktitle={"Ingesting"}
              />
              <Phases
                title={"Phase 2: DNS Map"}
                condition={phase === "phase-3"}
                fallback={phase === "phase-2"}
                fallbacktitle={"Mapping"}
              />
              <Phases
                title={"Phase 3: Fingerprinting"}
                condition={phase === "completed"}
                fallback={phase === "phase-3"}
                fallbacktitle={"Scanning"}
              />
            </div>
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
