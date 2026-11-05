import * as React from "react";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { apiUrl, TENANT_TYPES } from "@/helpers/dictionary";
import type { MyOrganizationScan } from "@/app/types";
import { SidebarInset } from "@/components/ui/sidebar";
import DashboardClientLayout from "../../components/dashboard/DashboardClientLayout";
import DashboardHeader from '../../components/dashboard/DashboardHeader';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

async function getAuditorOrganizationScans(): Promise<MyOrganizationScan[]> {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token || JWT_SECRET.length === 0) return [];

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const tenantType = payload.tenant_type ?? payload.tenantType;
    if (tenantType !== TENANT_TYPES.MSSP_AUDITOR) return [];

    const response = await fetch(`${apiUrl}/api/scans/my-organizations`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    console.log(response)
    if (!response.ok) return [];

    const result = await response.json();
    return result?.success && Array.isArray(result.data) ? result.data : [];
  } catch (error) {
    console.error("Error fetching auditor organization scans:", error);
    return [];
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auditorOrganizationScans = await getAuditorOrganizationScans();

  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-lg font-semibold text-gray-500 font-mono">
          Loading...
        </div>
      }
    >
      <DashboardClientLayout auditorOrganizationScans={auditorOrganizationScans}>
        <SidebarInset className="flex flex-col min-h-svh bg-black">
          <DashboardHeader />
          <div className="flex-1 p-6 overflow-y-auto">{children}</div>
        </SidebarInset>
      </DashboardClientLayout>
    </React.Suspense>
  );
}
