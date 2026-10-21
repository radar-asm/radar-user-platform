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
                        <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-none p-3 text-center space-y-2 max-h-40">
                            <span className="text-xs font-mono text-amber-400/90 flex items-center justify-center gap-1.5">
                                <Lock className="w-3 h-3 shrink-0" />
                                Cron execution disabled in PoC tier
                            </span>
                            <Link
                                href="/pricing"
                                prefetch={true}
                            >
                                <Button
                                    className="w-full h-8 text-xs font-mono font-bold bg-amber-400 text-black hover:bg-[#c6f37a] cursor-pointer border border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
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
