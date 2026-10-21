import { MetricCard } from '@/app/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoaderCircle } from 'lucide-react';

export function DashboardClientComponent({
    children
}: {
    children: React.ReactNode;
}) {

    return (
        <section className="space-y-6">
            {children}
        </section>
    );
}

export function DashboardCard({ item, loading }: { item: MetricCard, loading: boolean }) {
    return (
        <Card className="border-zinc-800 bg-zinc-900">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                    {item.title}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold tracking-tight text-white flex flex-row items-center justify-between space-y-0">
                    <div className={item.color}>{item.bigNumber}</div>
                    <span className={item.color}>{loading ? <LoaderCircle className="animate-spin" /> : item.icon}</span>
                </div>
                <p className={`text-xs ${item.color} `}>{item.greyText}</p>
            </CardContent>
        </Card>
    );
}