import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock } from 'lucide-react';
import { MiddleDashboardPanelProps } from '@/app/types';
import { MiddleDashboardPanelClientComponent } from './middleDashboardClientcomponent';
import Link from 'next/link';

export function MiddleDashboardPanel({
    onStartScan,
    loading,
}: MiddleDashboardPanelProps) {
    return (
        <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-sm font-sans text-slate-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-5 px-6">
                <CardTitle className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Active Scan Control Panel
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 p-6 pt-2">
                <MiddleDashboardPanelClientComponent onStartScan={onStartScan} loading={loading} />

                <Card className="relative bg-slate-50/70 border border-slate-200/80 rounded-2xl flex flex-col justify-between overflow-hidden shadow-none">
                    {/* Enterprise Badge */}
                    <div className="absolute top-4 right-4 z-10">
                        <Badge
                            variant="outline"
                            className="text-[10px] font-sans font-semibold tracking-wider text-amber-700 bg-amber-50 border border-amber-200"
                        >
                            Enterprise Feature
                        </Badge>
                    </div>

                    <CardHeader className="pb-3 pt-5 px-5">
                        <CardTitle className="text-xs font-semibold tracking-wider text-slate-700 uppercase">
                            Scan Scheduler
                        </CardTitle>
                        <CardDescription className="text-xs text-slate-500 mt-1">
                            Automate periodic perimeter audits and continuous attack surface monitoring.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="px-5 pb-5">
                        {/* Simulated Disabled Control Box */}
                        <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 text-center space-y-3 shadow-2xs">
                            <span className="text-xs font-medium text-amber-700 flex items-center justify-center gap-1.5">
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                Cron execution disabled in PoC tier
                            </span>
                            <Link
                                href="/pricing"
                                prefetch={true}
                                className="block"
                            >
                                <Button
                                    className="w-full h-10 text-xs font-medium font-sans bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 transition-all rounded-xl shadow-xs cursor-pointer"
                                >
                                    Upgrade to Enterprise Plan
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    );
}