import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Lock } from 'lucide-react';
import { MiddleDashboardPanelProps } from '@/app/types';
import { MiddleDashboardPanelClientComponent } from './middleDashboardClientcomponent';
import Link from 'next/link';



export function MiddleDashboardPanel({
    onStartScan,
    loading,
}: MiddleDashboardPanelProps) {


    return (
        <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                    ACTIVE SCAN CONTROL PANEL
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
                <MiddleDashboardPanelClientComponent onStartScan={onStartScan} loading={loading} />
                <Card className="relative bg-zinc-900/50 border-zinc-800 flex flex-col justify-between overflow-hidden">
                    {/* Enterprise Badge */}
                    <div className="absolute top-3 right-3 z-10">
                        <Badge
                            variant="outline"
                            className="text-[10px] font-mono tracking-wider text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/10"
                        >
                            ENTERPRISE FEATURE
                        </Badge>
                    </div>

                    <CardHeader className="pb-3">
                        <CardTitle className="text-xs font-mono tracking-wider text-zinc-400 uppercase">
                            Scan Scheduler
                        </CardTitle>
                        <CardDescription className="text-xs text-zinc-500 mt-1">
                            Automate periodic perimeter audits and continuous attack surface monitoring.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {/* Simulated Disabled Control Box */}
                        <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-md p-3 text-center space-y-2">
                            <span className="text-[11px] font-mono text-amber-400/90 flex items-center justify-center gap-1.5">
                                <Lock className="w-3 h-3 shrink-0" />
                                Cron execution disabled in PoC tier
                            </span>
                            <Link
                                href="/pricing"
                            >
                                <Button
                                    variant="outline"
                                    className="w-full h-8 text-xs font-mono bg-zinc-900 border-zinc-800 text-zinc-500 cursor-pointer opacity-80"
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
