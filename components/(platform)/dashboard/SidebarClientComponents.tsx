import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PrefetchLink from '@/components/ui/link/prefetchLink';
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';

export function OwnerShipWarn({ activeOrg, requestValidation }: { activeOrg: { root_domain: string }, requestValidation: (domain: string, message: string) => void }) {
    return (
        <SidebarGroup className="max-h-60 overflow-y-auto px-2">
            <Card className="border-amber-200 bg-amber-50/60 text-slate-700 rounded-2xl shadow-sm font-sans">
                <CardHeader className="flex flex-row items-center justify-center space-y-0 pb-1.5 pt-4 text-center">
                    <CardTitle className="text-xs font-semibold tracking-wider uppercase text-amber-800 text-center w-full font-sans">
                        Ownership Challenge
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-4 pb-4">
                    <p className="text-xs leading-relaxed text-slate-600 font-sans">
                        To unlock member management, external audits, and deep passive surface scanning,
                        you must verify technical ownership of this domain.
                    </p>

                    <Button
                        size="sm"
                        className="w-full bg-amber-600 text-white hover:bg-amber-700 font-medium text-xs h-9 shadow-xs transition-all rounded-xl font-sans cursor-pointer"
                        onClick={() => {
                            if (activeOrg) {
                                requestValidation(
                                    activeOrg.root_domain,
                                    "Verify this organization's technical ownership to unlock its features."
                                );
                            }
                        }}
                    >
                        Reclaim Ownership
                    </Button>
                </CardContent>
            </Card>
        </SidebarGroup>
    );
}

export function NavLinksItems({
    sectionArr,
    checkIsActive,
    sidebarLabel,
}: {
    arrLength?: number;
    sectionArr: { title: string; url: string; icon?: React.ReactNode }[];
    checkIsActive: (itemUrl: string) => boolean;
    sidebarLabel: string;
}) {
    return (
        <SidebarGroup className="font-sans">
            <SidebarGroupLabel className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-sans px-2">
                {sidebarLabel}
            </SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                    {sectionArr.map((item) => {
                        const active = checkIsActive(item.url);
                        return (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={active}
                                    className="rounded-xl text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700 data-[active=true]:font-semibold font-sans transition-colors h-9 px-3"
                                >
                                    <PrefetchLink url={item.url} name={item.url} className="flex items-center gap-2.5 w-full">
                                        {item.icon && (
                                            <span className={active ? "text-blue-600" : "text-slate-400"}>
                                                {item.icon}
                                            </span>
                                        )}
                                        <span>{item.title}</span>
                                    </PrefetchLink>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}