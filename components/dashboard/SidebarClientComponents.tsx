import PrefetchLink from '@/components/link/prefetchLink';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator } from '@/components/ui/sidebar';


export function OwnerShipWarn({ activeOrg, requestValidation }: { activeOrg: { root_domain: string }, requestValidation: any }) {
    return (
        <SidebarGroup className="max-h-60 overflow-y-auto">
            <Card className="border-amber-500/20 bg-amber-500/5 text-amber-200">
                <CardHeader className="flex flex-row items-center justify-center space-y-0 pb-2 text-center">
                    <CardTitle className="text-xs font-semibold tracking-wider uppercase text-amber-400 text-center w-full">
                        Ownership Challenge
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-1">
                    <p className="text-xs leading-relaxed text-zinc-300">
                        To unlock member management, external audits, and deep passive surface scanning,
                        you must verify technical ownership of this domain.
                    </p>

                    <Button
                        size="sm"
                        className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 font-semibold text-xs h-8 shadow-sm transition-colors font-mono"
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
    )
}

export function NavLinksItems({ arrLength,
    sectionArr,
    checkIsActive,
    sidebarLabel
}: {
    arrLength: number,
    sectionArr: { title: string, url: string }[],
    checkIsActive: (itemUrl: string) => boolean,
    sidebarLabel: string
}) {
    return (
        <>
            {arrLength > 1 && <SidebarSeparator />}
            <SidebarGroup>
                <SidebarGroupLabel>{sidebarLabel}</SidebarGroupLabel>
                <SidebarGroupContent>
                    <SidebarMenu className="max-h-40 overflow-y-auto">
                        {sectionArr.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild isActive={checkIsActive(item.url)}>
                                    <PrefetchLink url={item.url} name={item.title} className="" children={null} />

                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
        </>
    )
}

