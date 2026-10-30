import * as React from "react";
import { SidebarInset } from "@/components/ui/sidebar";
import DashboardClientLayout from "../../components/dashboard/DashboardClientLayout";
import DashboardHeader from '../../components/dashboard/DashboardHeader';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-lg font-semibold text-gray-500 font-mono">
          Loading...
        </div>
      }
    >
      <DashboardClientLayout>
        <SidebarInset className="flex flex-col min-h-svh bg-black">
          <DashboardHeader />
          <div className="flex-1 p-6 overflow-y-auto">{children}</div>
        </SidebarInset>
      </DashboardClientLayout>
    </React.Suspense>
  );
}
