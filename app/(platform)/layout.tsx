
import DashboardHeader from '@/components/(platform)/dashboard/DashboardHeader';
import { OrganizationProvider } from '@/context/organizationProvider';
import { TENANT_TYPES, apiUrl } from '@/helpers/dictionary';
import { jwtVerify } from "jose";
import { cookies } from 'next/headers';
import { ReactNode } from "react";
import DashboardClientLayout from '../../components/(platform)/dashboard/DashboardLayout';
import { MyOrganizationScan } from '../types';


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
export default async function PlatformLayout({ children }: { children: ReactNode }) {
    const auditorOrganizationScans = await getAuditorOrganizationScans();
    return (
        <>
            <OrganizationProvider>
                {/* <Suspense fallback={<SidebarWithNoUser />}> */}
                <DashboardClientLayout auditorOrganizationScans={auditorOrganizationScans}>
                    <DashboardHeader />
                    <section className='container p-3'>
                        {children}
                    </section>
                </DashboardClientLayout>
                {/* </Suspense> */}
            </OrganizationProvider>
        </>
    );
}