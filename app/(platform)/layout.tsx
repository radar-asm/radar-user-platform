
import DashboardClientLayout from '@/components/(platform)/dashboard/DashboardClientLayout';
import DashboardHeader from '@/components/(platform)/dashboard/DashboardHeader';
import { ReactNode } from "react";



export default function PlatformLayout({ children }: { children: ReactNode }) {
    return (
        <div className=''>
            <DashboardClientLayout auditorOrganizationScans={[]}>
                <DashboardHeader />
                <section className='container p-3'>
                    {children}
                </section>
            </DashboardClientLayout>
        </div>
    );
}