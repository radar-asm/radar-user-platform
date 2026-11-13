import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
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
            className={cn("animate-pulse rounded-xl bg-slate-200/80 shadow-2xs", className)}
            {...props}
        />
    )
}

export { Skeleton }

function SectionSkeleton({ sectionName, times }: { sectionName: string, times: number }) {
    const newArr = new Array(times).fill(null)
    return (
        <SidebarGroup className="font-sans px-2">
            <SidebarGroupLabel className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-sans px-2">
                {sectionName}
            </SidebarGroupLabel>
            <SidebarGroupContent>
                {...newArr.map((_, index) =>
                    <SidebarMenu className='p-1 group-data-[collapsible=icon]:hidden' key={index}>
                        <Skeleton className="h-9 w-full rounded-xl group-data-[collapsible=icon]:hidden shadow-2xs" />
                    </SidebarMenu>
                )}
            </SidebarGroupContent>
        </SidebarGroup>
    )
}

export default function SidebarWithNoUser(user: any) {
    return (
        <SidebarProvider defaultOpen={true}>
            <>
                <Sidebar variant="sidebar" collapsible="icon" side="left" className="border-r border-slate-200/80 bg-white font-sans text-slate-700 shadow-sm">
                    <SidebarHeader className="h-14 flex items-center px-4 border-b border-slate-100 group-data-[collapsible=icon]:hidden bg-slate-50/50">
                        <div className="flex items-center gap-2.5 font-bold">
                            <div className="size-3 rounded-full bg-blue-600 animate-pulse shadow-sm" />
                            <span className="tracking-wider text-[#1a1f26] font-bold font-sans text-xs group-data-[collapsible=icon]:hidden uppercase">
                                RADAR <span className="text-blue-600">{"//"}</span> CORE
                            </span>
                        </div>
                    </SidebarHeader>
                    <SidebarContent className="bg-white text-slate-600 pt-2">
                        <SectionSkeleton sectionName='Control Panel' times={2} />
                        <SidebarSeparator className="bg-slate-100 my-2" />
                        <SectionSkeleton sectionName='My Organization Panel' times={5} />
                    </SidebarContent>
                    <SidebarFooter className="border-t border-slate-100 group-data-[collapsible=icon]:hidden bg-slate-50/30 p-3">
                        <SidebarMenuButton className="rounded-xl hover:bg-slate-100 text-slate-500 h-9 px-2">
                            <LogOut className="size-3.5 shrink-0 ml-1 text-slate-400 group-data-[collapsible=icon]:hidden" />
                            <Skeleton className="h-4 w-32 rounded-lg ml-2 group-data-[collapsible=icon]:hidden shadow-2xs" />
                        </SidebarMenuButton>
                    </SidebarFooter>
                </Sidebar>
                <SidebarInset className="bg-[#f2f4f7] min-h-screen font-sans">
                    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/80 backdrop-blur-sm px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 shadow-xs">
                        <div className="flex items-center gap-2 px-2 w-full">
                            <SidebarTrigger className="-ml-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg" />
                            <Separator
                                orientation="vertical"
                                className="mr-2 data-[orientation=vertical]:h-4 bg-slate-200"
                            />
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="#">
                                            <Skeleton className="h-4 w-40 rounded-lg shadow-2xs" />
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator className="hidden md:block text-slate-300" />
                                    <BreadcrumbItem>
                                        <Skeleton className="h-4 w-40 rounded-lg shadow-2xs" />
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                    </header>
                    <div className="flex flex-1 flex-col gap-4 p-6 pt-6">
                        <div className="grid auto-rows-min gap-4 md:grid-cols-4">
                            <Skeleton className="aspect-video rounded-2xl bg-white shadow-sm border border-slate-200/80" />
                            <Skeleton className="aspect-video rounded-2xl bg-white shadow-sm border border-slate-200/80" />
                            <Skeleton className="aspect-video rounded-2xl bg-white shadow-sm border border-slate-200/80" />
                            <Skeleton className="aspect-video rounded-2xl bg-white shadow-sm border border-slate-200/80" />
                        </div>
                        <div className="flex items-center justify-center min-h-[400px] flex-1 rounded-2xl bg-white border border-slate-200/80 shadow-sm md:min-h-min p-12">
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-sans animate-pulse">
                                Loading session context...
                            </p>
                        </div>
                    </div>
                </SidebarInset>
            </>
        </SidebarProvider>
    );
}