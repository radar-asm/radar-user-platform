import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarSeparator, SidebarTrigger } from '@/components/ui/sidebar';
import { cn } from "@/lib/utils"
import { LogOut } from 'lucide-react';

function Skeleton({
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("animate-pulse rounded-none bg-primary/10", className)}

        />
    )
}

export { Skeleton }


function SectionSkeleton({ sectionName, times }: { sectionName: string, times: number }) {
    const newArr = new Array(times).fill(null)
    return (

        <SidebarGroup>
            <SidebarGroupLabel>{sectionName}</SidebarGroupLabel>
            <SidebarGroupContent>
                {...newArr.map((_, index) =>
                    <SidebarMenu className='p-2 group-data-[collapsible=icon]:hidden' key={index}>
                        <Skeleton className="h-4 w-full p-4 m-auto group-data-[collapsible=icon]:hidden" />
                    </SidebarMenu>
                )}
            </SidebarGroupContent>
        </SidebarGroup>


    )
}
export default function SidebarWithNoUser(user: any) {
    return (<SidebarProvider defaultOpen={true}>
        <>
            <Sidebar variant="sidebar" collapsible="icon" side="left">
                <SidebarHeader className="h-14 flex items-center px-4 border-b border-sidebar-border group-data-[collapsible=icon]:hidden">
                    <div className="flex items-center gap-2 font-semibold">
                        <div className="size-4 rounded-none border-2 border-amber-500 animate-pulse tracking-wider text-amber-500 font-bold font-mono group-data-[collapsible=icon]:hidden" />
                        <span className="tracking-wider text-amber-500 font-bold font-mono group-data-[collapsible=icon]:hidden">
                            RADAR
                        </span>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SectionSkeleton sectionName='Control Panel' times={2} />
                    <SidebarSeparator />
                    <SectionSkeleton sectionName='My Organization Panel' times={5} />
                </SidebarContent>
                <SidebarFooter className="border-t border-sidebar-border group-data-[collapsible=icon]:hidden">
                    <SidebarMenuButton>
                        <LogOut className="size-3.5 shrink-0 ml-2 group-data-[collapsible=icon]:hidden" />
                        <Skeleton className="h-4 w-80/100 p-2 m-auto truncate group-data-[collapsible=icon]:hidden" />
                    </SidebarMenuButton >
                </SidebarFooter>

            </Sidebar>
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mr-2 data-[orientation=vertical]:h-4"
                        />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="#">
                                        <Skeleton className="h-4 w-60 p-2 m-auto" />
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="hidden md:block" />
                                <BreadcrumbItem>
                                    <Skeleton className="h-4 w-60 p-2 m-auto" />
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                    <div className="grid auto-rows-min gap-4 md:grid-cols-4">
                        <Skeleton className="aspect-video rounded-none bg-muted/50" />
                        <Skeleton className="aspect-video rounded-none bg-muted/50" />
                        <Skeleton className="aspect-video rounded-none bg-muted/50" />
                        <Skeleton className="aspect-video rounded-none bg-muted/50" />
                    </div>
                    <div className="flex items-center justify-center min-h-screen min-h-[100vh] flex-1 rounded-none bg-muted/50 md:min-h-min">
                        <p className="text-lg font-semibold text-gray-500 font-mono">Loading...</p>
                    </div>
                </div>
            </SidebarInset>
        </>
    </SidebarProvider>)
}