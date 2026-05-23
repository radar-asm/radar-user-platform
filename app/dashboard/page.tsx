"use client";

import { DataTable } from "@/components/ui/data-table";
import { ShieldCheck, AlertTriangle, RefreshCw, Plus } from "lucide-react";
import {
  DashboardCard,
  MiddleDashboardPanel,
} from "@/components/dashboard/dashboardComponents";
import { initialData } from "@/lib/utils";

export type MetricCard = {
  id: number;
  title: string;
  bigNumber: number | string;
  greyText: string;
  icon: any;
  color: string;
};
const green = " text-emerald-400 ";
const warning = " text-amber-400 ";
const CARDS_INFO_MOCK: MetricCard[] = [
  {
    id: 1,
    title: "global risk score",
    bigNumber: 74,
    greyText: "-12% from last scan",
    icon: <ShieldCheck />,
    color: green,
  },
  {
    id: 2,
    title: "total assets discovered",
    bigNumber: 1234,
    greyText: "45 new from last scan",
    icon: <Plus />,
    color: "",
  },
  {
    id: 3,
    title: "critical vulnerabilities",
    bigNumber: 18,
    greyText: "Require inmediate mitigation",
    icon: <AlertTriangle />,
    color: warning,
  },
  {
    id: 4,
    title: "server identity verification",
    bigNumber: 3,
    greyText: "identity mismatches (Spoofing)",
    icon: <ShieldCheck />,
    color: "",
  },
];

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      {/* El Grid contenedor que maneja la responsividad */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {CARDS_INFO_MOCK.map((item) => (
          <DashboardCard item={item} key={item.id} />
        ))}
      </div>
      <MiddleDashboardPanel />
      <DataTable data={initialData} />
    </section>
  );
}
