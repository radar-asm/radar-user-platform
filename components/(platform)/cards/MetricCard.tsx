import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe } from 'lucide-react';


export default interface MetricCardProps {
    title: string;
    coverage: string | number;
    subtitle?: string;
    icon?: React.ReactNode;
    description: string
}

export function MetricCard({
    title,
    coverage,
    subtitle = "> Unique hosts observed",
    icon = <Globe className="h-4 w-4 text-emerald-400" />,
    description
}: MetricCardProps) {
    return (
        <Card className="bg-black border-zinc-800 rounded-none relative overflow-hidden flex flex-col justify-between hover:border-emerald-500/40 transition-colors shadow-[0_0_15px_rgba(0,0,0,0.8)] font-mono">
            <CardHeader className="flex flex-row items-center justify-between pb-2 z-10">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    {title}
                </CardTitle>
                {icon}
            </CardHeader>
            <CardContent className="z-10 pb-2">
                <div className="text-3xl font-black text-white font-mono">
                    {coverage ?? 0}
                </div>

                <p className="text-[11px] text-zinc-500 mt-1">{subtitle}</p>
                <div className="mt-4 pt-3 border-t border-zinc-900 text-[11px] text-zinc-400 leading-relaxed">
                    <span className="text-zinc-600 mr-1">&gt;</span>{description}
                </div>
            </CardContent>

        </Card>
    );
}