import DashboardHeader from '@/components/(platform)/dashboard/DashboardHeader';
import { AuthProvider } from '@/context/AuthContext';
import { ScannerProvider } from '@/context/ScannerProvider';
import { OrganizationProvider } from '@/context/organizationProvider';
import { TENANT_TYPES, apiUrl } from '@/helpers/dictionary';
import { jwtVerify } from "jose";
import { Metadata } from 'next';
import { cookies } from 'next/headers';
import { ReactNode, cache } from "react";
import DashboardClientLayout from '../../components/(platform)/dashboard/DashboardLayout';
import { MyOrganizationScan, User } from '../types';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

const getSessionAndAuditorScans = cache(async (): Promise<{
    initialUser: User | null;
    auditorOrganizationScans: MyOrganizationScan[];
}> => {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token || JWT_SECRET.length === 0) {
        return { initialUser: null, auditorOrganizationScans: [] };
    }

    try {
        const { payload } = await jwtVerify(token, JWT_SECRET);

        // Mapeo adaptado exacto a tu payload real de JWT
        const initialUser: User = {
            tenant_id: Number(payload.tenantId ?? payload.sub ?? 0),
            // userId: Number(payload.userId ?? 0),
            // Si el JWT no trae email, ponemos un fallback basado en el ID para que no explote undefined
            email: String(payload.email ?? `user_${payload.userId || "unknown"}@radar.core`),
            tenant_type: (payload.tenant_type ?? payload.tenantType) as User["tenant_type"],
            role: (payload.role ?? payload.role) as User["role"],
            status: (payload.userStatus ?? payload.status) as User["status"],
            planTier: (payload.planTier ?? payload.planTier) as User["planTier"],
        };

        // Si NO es auditor MSSP, no buscamos scans de auditores, pero SÍ devolvemos el initialUser
        if (initialUser.tenant_type !== TENANT_TYPES.MSSP_AUDITOR) {
            return { initialUser, auditorOrganizationScans: [] };
        }

        // Si es auditor, traemos sus targets/scans asignados
        const response = await fetch(`${apiUrl}/api/scans/my-organizations`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
        });

        if (!response.ok) {
            return { initialUser, auditorOrganizationScans: [] };
        }

        const result = await response.json();
        const auditorOrganizationScans =
            result?.success && Array.isArray(result.data) ? result.data : [];

        return { initialUser, auditorOrganizationScans };
    } catch (error) {
        console.error("Error verifying session in PlatformLayout:", error);
        return { initialUser: null, auditorOrganizationScans: [] };
    }
});

export async function generateMetadata(): Promise<Metadata> {
    const { initialUser } = await getSessionAndAuditorScans();

    const isAuditor = initialUser?.tenant_type === TENANT_TYPES.MSSP_AUDITOR;
    const defaultTitle = isAuditor ? "MSSP Auditor Workspace" : "Attack Surface Platform";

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

export default async function PlatformLayout({ children }: { children: ReactNode }) {
    const { initialUser, auditorOrganizationScans } = await getSessionAndAuditorScans();

    return (
        <AuthProvider initialUser={initialUser}>
            <OrganizationProvider auditorOrganizationScans={auditorOrganizationScans}>
                <ScannerProvider>
                    <DashboardClientLayout auditorOrganizationScans={auditorOrganizationScans}>
                        <DashboardHeader />
                        <section className="w-full flex-1 p-4 sm:p-6">
                            {children}
                        </section>
                    </DashboardClientLayout>
                </ScannerProvider>
            </OrganizationProvider>
        </AuthProvider>
    );
}