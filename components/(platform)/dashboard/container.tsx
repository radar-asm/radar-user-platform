import { MetricCard } from '@/app/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoaderCircle } from 'lucide-react';

export function DashboardClientComponent({
    children
}: {
    children: React.ReactNode;
}) {
    return (
        <section className="space-y-6 font-sans">
            {children}
        </section>
    );
}

export function DashboardCard({ item, loading }: { item: MetricCard, loading: boolean }) {
    return (
        <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-sm font-sans text-slate-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-5 px-6">
                <CardTitle className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-sans">
                    {item.title}
                </CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-6 pt-1">
                <div className="text-2xl font-bold tracking-tight text-[#1a1f26] flex flex-row items-center justify-between space-y-0 font-sans">
                    <div className={item.color}>{item.bigNumber}</div>
                    <span className={item.color}>
                        {loading ? <LoaderCircle className="animate-spin size-5 text-blue-600" /> : item.icon}
                    </span>
                </div>
                <p className={`text-xs mt-1 font-medium font-sans ${item.color}`}>{item.greyText}</p>
            </CardContent>
        </Card>
    );
}