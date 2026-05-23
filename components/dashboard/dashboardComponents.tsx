"use client";

import { RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { MetricCard } from "@/app/dashboard/page";
import { Badge } from "../ui/badge";

export function DashboardCard({ item }: { item: MetricCard }) {
  return (
    <Card key={item.id} className="border-zinc-800">
      {/* Shadcn exige CardHeader para separar semánticamente el título */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {item.title}
        </CardTitle>
      </CardHeader>

      {/* El CardContent aloja el impacto visual del número */}
      <CardContent>
        <div className="text-2xl font-bold tracking-tight text-white flex flex-row items-center justify-between space-y-0">
          <div>{item.bigNumber}</div>
          <span className={item.color}>{item.icon}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{item.greyText}</p>
      </CardContent>
    </Card>
  );
}

export function MiddleDashboardPanel() {
  return (
    <Card className="bg-zinc-950 border-zinc-800 ">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          ACTIVE SCAN CONTROL PANEL
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              SCAN INITIATION
            </CardTitle>
            <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              60%
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Card>empresa.com</Card>
            <Button className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a]">
              START SURFACE SCAN
            </Button>
            <div className="space-y-4">
              <div className="flex justify-between">
                Phase1:Domain Ingest
                <Badge
                  variant="outline"
                  className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5"
                >
                  <ShieldCheck className="size-3" />
                  Done
                </Badge>
              </div>
              <div className="flex justify-between">
                Phase2:DNS Map
                <Badge
                  variant="outline"
                  className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5"
                >
                  <ShieldCheck className="size-3" />
                  Done
                </Badge>
              </div>

              <div className="flex justify-between">
                <span> Phase3:Network Fingerprinting</span>
                <Badge
                  variant="outline"
                  className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5"
                >
                  <RefreshCw className="size-3 animate-spin" />
                  Scanning
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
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
