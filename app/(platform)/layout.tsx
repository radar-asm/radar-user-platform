import DashboardHeader from "@/components/(platform)/dashboard/DashboardHeader";
import DashboardClientLayout from "@/components/(platform)/dashboard/DashboardLayout";
import { AuthProvider } from "@/context/AuthContext";
import { ScannerProvider } from "@/context/ScannerProvider";
import { OrganizationProvider } from "@/context/organizationProvider";
import { toSessionUser, verifySessionToken } from "@/lib/auth/session";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { cache } from "react";
import type { MyOrganizationScan, User } from "../types";

const getSessionAndAuditorScans = cache(
  async (): Promise<{
    initialUser: User | null;
    auditorOrganizationScans: MyOrganizationScan[];
  }> => {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) {
      return { initialUser: null, auditorOrganizationScans: [] };
    }

    try {
      const claims = await verifySessionToken(token);
      if (!claims) {
        return { initialUser: null, auditorOrganizationScans: [] };
      }

      const initialUser: User = toSessionUser(claims);


      return { initialUser, auditorOrganizationScans: [] };



    } catch (error) {
      console.error("Error verifying session in PlatformLayout:", error);
      return { initialUser: null, auditorOrganizationScans: [] };
    }
  },
);

export async function generateMetadata(): Promise<Metadata> {

  const defaultTitle = "Attack Surface Platform";

  return {
    title: {
      default: `${defaultTitle} | RADAR`,
      template: "%s | RADAR",
    },
    description:
      "Continuous attack surface monitoring, asset discovery, and delta change intelligence.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function PlatformLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { initialUser, auditorOrganizationScans } =
    await getSessionAndAuditorScans();
  return (
    <AuthProvider initialUser={initialUser}>
      <OrganizationProvider auditorOrganizationScans={auditorOrganizationScans}>
        <ScannerProvider>
          <DashboardClientLayout
            auditorOrganizationScans={auditorOrganizationScans}
          >
            <DashboardHeader />
            <section className="w-full flex-1 p-4 sm:p-6">{children}</section>
          </DashboardClientLayout>
        </ScannerProvider>
      </OrganizationProvider>
    </AuthProvider>
  );
}
