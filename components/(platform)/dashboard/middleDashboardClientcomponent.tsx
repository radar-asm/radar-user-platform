// "use client";

// import { startScanAction } from "@/app/actions";
// import { MiddleDashboardPanelProps } from "@/app/types";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from '@/components/ui/card';
// import { Input } from "@/components/ui/input";
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { useAuth } from "@/context/AuthContext";
// import { useOrganization } from "@/context/organizationProvider";
// import { TENANT_TYPES } from '@/helpers/dictionary';
// import { ShieldAlert } from "lucide-react";
// import { useRouter } from "next/navigation";
// import { useState } from "react";

// export function MiddleDashboardPanelClientComponent({
//     onStartScan,
//     loading,
// }: MiddleDashboardPanelProps) {
//     const { user } = useAuth();
//     const isMsspAuditor = user?.tenant_type === TENANT_TYPES.MSSP_AUDITOR

//     const [inputTarget, setInputTarget] = useState("");
//     const [activeTab, setActiveTab] = useState<"assigned" | "external">("assigned");

//     const { organizations, activeOrg, setActiveOrgId } = useOrganization();
//     const router = useRouter();

//     async function handleExecuteScan(target: string | undefined, isOsintMode: boolean) {
//         if (!target || loading) return;

//         const res = await startScanAction();
//         if (!res.authorized) {
//             console.warn("Invalid session. Redirecting...");
//             router.push("/login");
//             return;
//         }

//         await onStartScan(target, isOsintMode);
//     }

//     return (
//         <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-sm font-sans text-slate-700">
//             <CardContent className="space-y-4 pt-5">
//                 {isMsspAuditor ? (
//                     <Tabs
//                         value={activeTab}
//                         onValueChange={(val: string) => setActiveTab(val as "assigned" | "external")}
//                         className="w-full"
//                     >
//                         <TabsList className="grid w-full grid-cols-2 bg-slate-100 border border-slate-200 rounded-xl p-1">
//                             <TabsTrigger
//                                 value="assigned"
//                                 className="text-xs font-sans font-medium rounded-lg cursor-pointer text-slate-500 data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-xs transition-all"
//                             >
//                                 Assigned Orgs
//                             </TabsTrigger>
//                             <TabsTrigger
//                                 value="external"
//                                 className="text-xs font-sans font-medium rounded-lg cursor-pointer text-slate-500 data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-xs transition-all"
//                             >
//                                 External Target
//                             </TabsTrigger>
//                         </TabsList>

//                         {/* TAB 1: ASSIGNED ORGANIZATIONS (Auditor) */}
//                         <TabsContent value="assigned" className="space-y-3 mt-4">
//                             {organizations.length === 0 ? (
//                                 <>
//                                     <Input
//                                         placeholder="No assigned organizations found"
//                                         disabled
//                                         className="font-sans text-xs bg-slate-50 border-slate-200 text-slate-400 rounded-xl h-10 shadow-none"
//                                     />
//                                     <Button
//                                         type="button"
//                                         disabled
//                                         className="w-full bg-slate-100 text-slate-400 font-medium font-sans rounded-xl text-xs h-10 cursor-not-allowed border border-slate-200 shadow-none"
//                                     >
//                                         OSINT Scan
//                                     </Button>

//                                     <Button
//                                         type="button"
//                                         disabled
//                                         className="w-full bg-slate-100 text-slate-400 font-medium font-sans rounded-xl text-xs h-10 cursor-not-allowed border border-slate-200 shadow-none"
//                                     >
//                                         Deep Scan
//                                     </Button>
//                                 </>
//                             ) : (
//                                 <>
//                                     <Select
//                                         value={activeOrg?.organization_id ? String(activeOrg.organization_id) : ""}
//                                         onValueChange={(val) => setActiveOrgId(Number(val))}
//                                     >
//                                         <SelectTrigger className="w-full bg-white border-slate-200 text-slate-700 font-sans text-xs rounded-xl h-10 focus:ring-blue-600 focus:border-blue-600 shadow-xs">
//                                             <SelectValue placeholder="Select assigned organization..." />
//                                         </SelectTrigger>
//                                         <SelectContent className="bg-white border-slate-200 text-slate-700 font-sans text-xs rounded-2xl shadow-xl">
//                                             {organizations.map((org) => (
//                                                 <SelectItem
//                                                     key={org.organization_id}
//                                                     value={String(org.organization_id)}
//                                                     className="rounded-lg focus:bg-blue-50 focus:text-blue-700 cursor-pointer"
//                                                 >
//                                                     {org.root_domain}
//                                                 </SelectItem>
//                                             ))}
//                                         </SelectContent>
//                                     </Select>

//                                     <Button
//                                         type="button"
//                                         onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), true)}
//                                         disabled={loading || !activeOrg}
//                                         className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium font-sans rounded-xl text-xs h-10 transition-all disabled:bg-slate-100 disabled:text-slate-400 shadow-sm cursor-pointer"
//                                     >
//                                         {loading ? "Initializing OSINT..." : "OSINT Scan"}
//                                     </Button>

//                                     <Button
//                                         type="button"
//                                         onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), false)}
//                                         disabled={loading || !activeOrg || !activeOrg.verified}
//                                         className="w-full bg-white hover:bg-slate-50 text-blue-600 border border-blue-200 font-medium font-sans rounded-xl text-xs h-10 transition-all disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 shadow-xs cursor-pointer"
//                                     >
//                                         {loading ? "Executing Deep Probe..." : "Deep Scan"}
//                                     </Button>
//                                 </>
//                             )}
//                         </TabsContent>

//                         {/* TAB 2: EXTERNAL TARGET */}
//                         <TabsContent value="external" className="space-y-3 mt-4">
//                             <Input
//                                 type="text"
//                                 placeholder="eg. target-domain.com"
//                                 value={inputTarget}
//                                 onChange={(e) => setInputTarget(e.target.value)}
//                                 disabled={loading}
//                                 className="font-sans text-xs bg-white border-slate-200 text-slate-700 rounded-xl h-10 focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 shadow-xs"
//                             />

//                             <Button
//                                 type="button"
//                                 onClick={() => void handleExecuteScan(inputTarget.trim(), true)}
//                                 disabled={loading || !inputTarget.trim()}
//                                 className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium font-sans rounded-xl text-xs h-10 transition-all disabled:bg-slate-100 disabled:text-slate-400 shadow-sm cursor-pointer"
//                             >
//                                 {loading ? "Initializing OSINT..." : "OSINT Scan"}
//                             </Button>

//                             <Button
//                                 type="button"
//                                 disabled={true}
//                                 title="Deep scan requires verified technical ownership"
//                                 className="w-full bg-slate-50 text-slate-400 border border-slate-200 font-medium font-sans rounded-xl text-xs h-10 flex items-center justify-center gap-1.5 cursor-not-allowed shadow-none"
//                             >
//                                 <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
//                                 Deep Scan (Verification Required)
//                             </Button>
//                         </TabsContent>
//                     </Tabs>
//                 ) : (
//                     /* STANDARD VIEW FOR CLIENTS / INTERNAL OWNERS */
//                     <div className="space-y-3">
//                         <Select
//                             value={activeOrg?.organization_id ? String(activeOrg.organization_id) : ""}
//                             onValueChange={(val) => setActiveOrgId(Number(val))}
//                         >
//                             <SelectTrigger className="w-full bg-white border-slate-200 text-slate-700 font-sans text-xs rounded-xl h-10 focus:ring-blue-600 focus:border-blue-600 shadow-xs">
//                                 <SelectValue placeholder="Select Organization" />
//                             </SelectTrigger>
//                             <SelectContent className="bg-white border-slate-200 text-slate-700 font-sans text-xs rounded-2xl shadow-xl">
//                                 {organizations.map((org) => (
//                                     <SelectItem
//                                         key={org.organization_id}
//                                         value={String(org.organization_id)}
//                                         className="rounded-lg focus:bg-blue-50 focus:text-blue-700 cursor-pointer"
//                                     >
//                                         {org.root_domain}
//                                     </SelectItem>
//                                 ))}
//                             </SelectContent>
//                         </Select>

//                         <Button
//                             type="button"
//                             onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), true)}
//                             disabled={loading || !activeOrg}
//                             className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium font-sans rounded-xl text-xs h-10 transition-all disabled:bg-slate-100 disabled:text-slate-400 shadow-sm cursor-pointer"
//                         >
//                             {loading ? "Initializing OSINT..." : "OSINT Scan"}
//                         </Button>

//                         <Button
//                             type="button"
//                             onClick={() => void handleExecuteScan(activeOrg?.root_domain.trim(), false)}
//                             disabled={loading || !activeOrg || !activeOrg.verified}
//                             className="w-full bg-white hover:bg-slate-50 text-blue-600 border border-blue-200 font-medium font-sans rounded-xl text-xs h-10 transition-all disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 shadow-xs cursor-pointer"
//                         >
//                             {loading ? "Executing Deep Probe..." : "Deep Scan"}
//                         </Button>
//                     </div>
//                 )}
//             </CardContent>
//         </Card>
//     );
// }