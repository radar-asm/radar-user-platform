import { useIsMobile } from "@/hooks/use-mobile";
import { HostAsset } from "../dashboard/utils";
import { DrawerContent, Drawer, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerFooter, DrawerClose } from "../ui/drawer";
import { Button } from "../ui/button";
import { Label } from "../ui/label";

import { Input } from "../ui/input";
import { Activity, ArrowBigRight, Globe, Server, ShieldAlert, Terminal, Users } from "lucide-react";
import { Badge } from "../ui/badge";
import { useCallback, useState } from "react";
import { Separator } from "../ui/separator";
import CardDetail from './CardDetail';
import { toast } from 'sonner';
import { HostDetailPayload, RecentChange, TargetData } from '@/app/types';

// ==========================================
// 🛡️ CONTRATO DE TIPOS COMPLETO (ASM RADAR CONTRACT)
// ==========================================

const formatDate = (isoString: string | null) => {
  if (!isoString) return "-";

  try {
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return isoString;
  }
};
function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-zinc-500 text-xs  uppercase tracking-wider flex items-center gap-1 font-mono">
        {icon} {label}
      </Label>
      <Input
        disabled
        readOnly
        value={value || "None Detected"}
        className="bg-zinc-900/40 border-zinc-900 text-zinc-300 font-mono text-xs h-8 focus-visible:ring-0 disabled:opacity-100"
      />
    </div>
  );
}

function DataValue({ label, value }: { label: string; value: unknown }) {
  const displayValue = value === null || value === undefined || value === "" ? "None Detected" : String(value);
  const state = displayValue === "complete"
  const labelState = label === "Analysis State"
  const style = state && labelState ? "text-green-300 text-xs break-words" : "text-zinc-300 text-xs break-words"

  return (
    <div className="min-w-0">
      <span className="text-zinc-500 block text-xs uppercase tracking-wider">{label}</span>
      <span className={style}>{displayValue}</span>
    </div>
  );
}


function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center h-full w-full">
      <svg
        className="animate-spin h-8 w-8 text-sky-400"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.
314 2.686 6 6 6v-1.709z"
        ></path>
      </svg>
    </div>
  );
}

function DrawerDetail({ target, missingHeaders, activeMutation }:
  {
    target: TargetData,
    missingHeaders: string[],
    activeMutation: RecentChange | undefined
  }) {

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(target.host);
      toast.success("URL copied")
    } catch (err) {
      console.error("Error al copiar:", err);
      toast.error("Unable to copy URL")
    }
  };

  return (
    <DrawerHeader className="gap-1 border-b border-zinc-900 pb-4">
      <div className="flex items-center gap-2">
        <Badge className={`font-mono md:text-xs border uppercase ${target.priority >= 2 ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-zinc-800 text-zinc-400 border-zinc-700"
          }`}>
          Priority {target.priority >= 2 ? "High Risk" : "Standard"}
        </Badge>

        {/* Phase & Confidence Badge */}
        {target.analysis_confidence && (
          <Badge variant="outline" className={`font-mono md:text-xs uppercase border ${target.analysis_confidence === 'high' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
            target.analysis_confidence === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
              'bg-zinc-900 text-yellow-500 border-zinc-800'
            }`}>
            Phase {target.analysis_phase ?? 2} • Confidence: {target.analysis_confidence}
          </Badge>
        )}
      </div>

      <div className="flex justify-between lg:items-start mt-1">
        <div className="space-y-1">
          <DrawerTitle className="text-lg font-mono text-zinc-100 flex items-center gap-2 tracking-tight min-w-0">
            <Terminal className="size-4 text-sky-400 shrink-0" />
            <button className="truncate cursor-pointer" onClick={handleCopy} title='Copy'>{target.host}</button>
          </DrawerTitle>
          <DrawerDescription className="text-zinc-500 font-mono text-xs">
            IP: <span className="text-zinc-300 font-bold">{target.ip}</span> • Target Scope ID #{target.id}
          </DrawerDescription>
        </div>
      </div>

      {/* Estado HTTP Dinámico */}
      <div className="flex items-center gap-2 mt-2 font-mono text-xs">
        <span className="text-zinc-500 text-xs">HTTP STATUS:</span>
        <Badge variant="outline" className={`text-xs py-0 px-1.5 ${target.statusCode && target.statusCode < 400 ? "text-amber-400 border-amber-500/30 bg-amber-500/5" : "text-red-400 border-red-500/30"
          }`}>
          {target.statusCode || "No Response"} - {target.title || "Unknown Title"}
        </Badge>
      </div>
      {/* Defensas Gaps (Missing Headers) */}
      {missingHeaders.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 items-center">
          <span className="text-zinc-500 font-mono text-xs uppercase mr-1 flex items-center gap-0.5">
            <ShieldAlert className="size-3 text-red-400" /> Gaps:
          </span>
          {missingHeaders.map((h, idx) => (
            <Badge key={idx} className="bg-red-950/40 text-red-400 border border-red-900/30 text-xs font-mono px-1.5 py-0">
              {h}
            </Badge>
          ))}
        </div>
      )}
    </DrawerHeader>
  )

}

// 4. DRAWER LATERAL: EXTRACCIÓN DETALLADA DE PUERTOS Y HUELLAS DE SERVIDOR
const detailCache = new Map<number, HostDetailPayload>();
const detailPromises = new Map<number, Promise<HostDetailPayload | null>>();
export default function TableCellViewer({ item }: { item: HostAsset }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [payload, setPayload] = useState<HostDetailPayload | null | undefined>(null);
  const isMobile = useIsMobile();

  const fetchDetail = useCallback(async (id: number): Promise<HostDetailPayload | null> => {
    if (detailCache.has(id)) {
      return detailCache.get(id)!;
    }

    const pendingRequest = detailPromises.get(id);

    if (pendingRequest) return pendingRequest;
    const request = fetch(`/api/scanById?scanId=${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const targetData = await response.json();

        if (targetData?.success === true && targetData.data === null) {
          return null;
        }
        if (!targetData?.data) {
          throw new Error("Payload de respuesta inválido");
        }

        detailCache.set(id, targetData.data);
        return targetData.data as HostDetailPayload;
      })
      .finally(() => {
        detailPromises.delete(id);
      });

    detailPromises.set(id, request);
    return request;
  }, []);

  const handleClick = async () => {
    if (detailCache.has(item.id)) {

      const cachedData = detailCache.get(item.id);
      if (cachedData) {

        setPayload(cachedData);
        return;
      }
    }

    try {
      setErr("");
      setLoading(true);
      let data: HostDetailPayload | null = null;
      for (let attempt = 0; attempt < 6; attempt += 1) {
        data = await fetchDetail(item.id);
        if (data) break;
        if (attempt < 5) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      if (data) setPayload(data);
      else setErr("Please try again shortly.");
    } catch (e) {
      console.error(e)
      setErr("Unable to load target details");
    } finally {
      setLoading(false);
    }
  };

  const handlePrefetch = () => {
    if (detailCache.has(item.id)) return;

    void fetchDetail(item.id)
      .then((data) => {
        if (data) setPayload(data);
      })
      .catch(() => undefined);
  };


  const target = payload?.target;
  const ports = payload?.ports || [];
  const httpStack = payload?.httpStack || [];
  const infra = payload?.infra;
  const recentChanges = payload?.recentChanges || [];
  const sharedInfra = payload?.sharedInfra || [];
  const whois = payload?.whois;

  const missingHeaders: string[] = [];
  if (!target?.csp) missingHeaders.push("CSP");
  if (!target?.xfo) missingHeaders.push("X-Frame-Options");
  if (!target?.nosniff) missingHeaders.push("X-Content-Type-Options");

  const activeMutation = recentChanges.find((c) => c.changeType === 3);

  const providerName = infra?.org || infra?.asnOwner || infra?.asname || "Unknown Provider";


  const isCloudOrHosting = Boolean(infra?.isCloud || infra?.hosting);
  const isProxyActive = Boolean(infra?.isProxy || target?.cdn === 1);

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <Button
          onClick={handleClick}
          onMouseEnter={handlePrefetch}
          disabled={loading}
          variant="link"
          className="w-fit p-0 h-auto text-left font-mono text-xs text-sky-400 hover:text-sky-300 transition-colors"
        >
          {item.host}
        </Button>
      </DrawerTrigger>

      <DrawerContent className="bg-zinc-950 border-zinc-900 text-white md:max-w-xl ml-auto h-full flex flex-col">
        {!(payload && target) && (
          <DrawerTitle className="sr-only">Inspect {item.host}</DrawerTitle>
        )}
        {loading ? (
          <div className="flex justify-center items-center h-full w-full">
            <LoadingSpinner />
          </div>
        ) : err ? (
          <div className="flex justify-center items-center h-full w-full text-red-400 font-mono text-sm">
            {err}
          </div>
        ) : payload && target ? (
          <>
            <DrawerDetail target={target} missingHeaders={missingHeaders} activeMutation={activeMutation} />

            <div className="flex flex-col gap-6 overflow-y-auto p-6 flex-1 custom-scrollbar">
              {activeMutation && (
                <div className="mt-3 flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg font-mono text-xs text-amber-300/90">
                  <Activity className="size-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-400 uppercase text-[10px] block mb-0.5">Live Delta Mutation Detected</span>
                    Field <span className="text-white underline">{activeMutation.fieldChanged}</span> shifted from{" "}
                    <span className="text-red-400 font-bold line-through">{activeMutation.oldValue || "N/A"}</span> ➔{" "}
                    <span className="text-emerald-400 font-bold">{activeMutation.newValue}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold font-mono flex items-center gap-1.5">
                  <Server className="size-3.5 text-zinc-500" /> Detected Network Services ({ports.length})
                </Label>
                {ports.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2.5 max-h-54 overflow-y-auto pr-1">
                    {ports.map((p, index) => (
                      <CardDetail p={p} key={index} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-zinc-600 font-mono text-xs border border-dashed border-zinc-900 rounded-lg">
                    No open ports mapped yet for this scope.
                  </div>
                )}
              </div>

              <Separator className="bg-zinc-900" />

              <div className="flex flex-col gap-2.5">
                <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold font-mono flex items-center gap-1.5">
                  <Globe className="size-3.5 text-green-500" /> Target Metadata
                </Label>
                <div className="grid grid-cols-2 gap-3 bg-zinc-900/20 p-4 rounded-lg border border-zinc-900/60 font-mono">
                  <DataValue label="Analysis Phase" value={target.analysis_phase} />
                  <DataValue label="Analysis State" value={target.analysis_state} />
                  <DataValue label="Analysis Confidence" value={target.analysis_confidence} />
                </div>
              </div>

              <Separator className="bg-zinc-900" />

              <Field
                label="Server Banner"
                value={target.webserver || "Unkn/ Obfuscated"}
                icon={<Server className="size-3 text-zinc-600" />}
              />
              <div className="flex flex-col gap-1.5">
                <Label className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono">
                  Software Stack
                </Label>
                <div className="flex flex-wrap gap-1 truncate border border-zinc-900 bg-zinc-900/10 p-1.5 rounded-md min-h-[32px] items-center">
                  {httpStack.length > 0 ? (
                    httpStack.map((tech, i) => (
                      <Badge key={i} className="bg-zinc-900 text-zinc-300 border border-zinc-800 text-[0.6rem] font-mono py-0 px-1.5">
                        {tech.name} {tech.version ? `v${tech.version}` : ""}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-zinc-600 text-[11px] font-mono pl-1">Generic HTTP Framework</span>
                  )}
                </div>
              </div>

              <Separator className="bg-zinc-900" />

              {/* BLOQUE 4: NETWORK INTELLIGENCE & BGP */}
              <div className="flex flex-col gap-2.5">
                <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold font-mono flex items-center gap-1.5">
                  <Globe className="size-3.5 text-zinc-500" /> Network Intelligence & BGP
                </Label>

                {infra ? (
                  <div className="bg-zinc-900/20 p-4 rounded-lg border border-zinc-900/60 font-mono text-xs space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Autonomous System</span>
                        <span className="text-[#deff9a] font-bold text-sm">{infra.asn || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Country Location</span>
                        <span className="text-zinc-300 text-sm flex items-center gap-1">
                          🌐 {infra.country || "Global / Anywhere"} {infra.region ? `(${infra.region})` : ""}
                        </span>
                      </div>
                    </div>

                    <Separator className="bg-zinc-900/40" />

                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase">ASN Org / Owner</span>
                      <span className="text-zinc-300 font-medium text-xs block mt-0.5">{infra.asnOwner || "N/A"}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <DataValue label="Organization" value={infra.org} />
                      <DataValue label="AS Name" value={infra.asname} />
                      <DataValue label="Hosting" value={infra.hosting} />
                      <DataValue label="Cloud" value={infra.isCloud} />
                      <DataValue label="Proxy" value={infra.isProxy} />
                      <DataValue label="Scope" value={infra.scope} />
                      <DataValue label="Last Updated" value={formatDate(infra.lastUpdated)} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">

                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Traffic Proxy / WAF</span>
                        {isProxyActive ? (
                          <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[0.6rem] mt-1">
                            🛡️ Active Proxy / CDN
                          </Badge>
                        ) : (
                          <Badge className="bg-zinc-900 text-[#deff9a] border-zinc-800 text-[0.6rem] mt-1">
                            Direct Routing
                          </Badge>
                        )}
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Infrastructure Type</span>
                        {isCloudOrHosting ? (
                          <Badge
                            title={providerName}
                            className="bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[0.6rem] mt-1 truncate max-w-60"
                          >
                            {providerName}
                          </Badge>
                        ) : (
                          <Badge
                            title={providerName}
                            className="bg-zinc-900 text-zinc-400 border-zinc-800 text-[0.55rem] mt-1 truncate max-w-50"
                          >
                            On-Premise ({providerName})
                          </Badge>
                        )}
                      </div>
                    </div>
                    {infra.reverse && (
                      <>
                        <Separator className="bg-zinc-900/40" />
                        <div>
                          <span className="text-zinc-500 block text-[10px] uppercase">Reverse DNS (PTR)</span>
                          <span className="text-yellow-200 font-mono text-[11px] block break-all mt-0.5">{infra.reverse}</span>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4 text-zinc-600 font-mono text-xs border border-dashed border-zinc-900 rounded-lg">
                    No BGP Enrichment mapped for this target.
                  </div>
                )}
              </div>

              <Separator className="bg-zinc-900" />

              {/* BLOQUE 5: HISTORIAL Y CO-HABITACIÓN */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono flex items-center gap-1">
                    <Users className="size-3 text-zinc-600" /> Co-Habitation ({sharedInfra.length})
                  </Label>
                  <div className="border border-zinc-900 bg-zinc-900/10 rounded-md p-2 max-h-[110px] overflow-y-auto font-mono text-[11px] space-y-1">
                    {sharedInfra.length > 0 ? (
                      sharedInfra.map((sh, idx) => (
                        <div key={idx} className="text-zinc-400 border-b border-zinc-950/40 pb-1 last:border-0">
                          <div className="truncate text-[#deff9a]">{sh.host}</div>
                          <div className="text-[0.6rem] text-zinc-600">{sh.relation} / {sh.dataSource}</div>
                        </div>
                      ))
                    ) : (
                      <div className="text-zinc-600 text-center py-2 text-[10px]">Isolated Asset IP</div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono flex items-center gap-1">
                    <Activity className="size-3 text-zinc-600" /> Historical Delta Logs
                  </Label>
                  <div className="border border-zinc-900 bg-zinc-900/10 rounded-md p-2 max-h-[110px] overflow-y-auto font-mono text-[10px] space-y-2">
                    {recentChanges.length > 0 ? (
                      recentChanges.map((ch, idx) => (
                        <div key={idx} className="text-zinc-400 border-b border-zinc-950/40 pb-1.5 last:border-0 space-y-0.5">
                          <div className="flex justify-between text-[0.6rem] text-zinc-600">
                            <span>FIELD: {ch?.fieldChanged?.toUpperCase()}</span>
                            <span>{ch.createdAt.split(" ")[0]}</span>
                          </div>
                          <div className="truncate">
                            {ch.newValue ? (
                              <>
                                <span className="text-red-500/80 line-through">{ch.oldValue || "N/A"}</span> ➔{" "}
                                <span className="text-emerald-500">{ch.newValue}</span>
                              </>
                            ) : (
                              <span className="text-emerald-500">No Mutations Available</span>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-zinc-600 text-center py-4 text-[10px]">Stable Asset / No historical mutations</div>
                    )}
                  </div>
                </div>
              </div>

              <Separator className="bg-zinc-900" />

              <div className="flex flex-col gap-2.5">
                <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold font-mono flex items-center gap-1.5">
                  <Globe className="size-3.5 text-zinc-500" /> WHOIS
                </Label>
                <div className="grid grid-cols-2 gap-3 bg-zinc-900/20 p-4 rounded-lg border border-zinc-900/60 font-mono">
                  {whois ? (
                    <>
                      <DataValue label="Registrar" value={whois.registrar} />
                      <DataValue label="Creation Date" value={formatDate(whois.creationDate)} />
                      <DataValue label="Expiration Date" value={formatDate(whois.expirationDate)} />
                      <DataValue label="Name Servers" value={whois.nameServers?.join(", ")} />
                      <DataValue label="Status" value={whois.status?.join(", ")} />
                      <DataValue label="Contact" value={whois.emails || "None Detected"} />
                      {/*
 <DataValue label="Raw" value={whois.raw} />
                        */}
                    </>
                  ) : (
                    <span className="col-span-2 text-zinc-600 text-xs">No WHOIS data available.</span>
                  )}
                </div>
              </div>

              {payload?.proximityNotice && (
                <div className="border border-amber-500/20 bg-amber-500/5 rounded-lg p-3 text-amber-300/80 font-mono text-[10px]">
                  {payload.proximityNotice}
                </div>
              )}
              {
                target.evidence && (
                  <div className="flex flex-col gap-2.5 py-4">
                    <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold font-mono flex items-center gap-1.5">
                      <ShieldAlert className="size-3.5 text-zinc-500" /> Fingerprinting Evidence Pipeline
                    </Label>
                    <div className="grid grid-cols-3 gap-2 bg-zinc-900/20 p-3 rounded-lg border border-zinc-900/60 font-mono text-xs">
                      {Object.entries(target.evidence).map(([engine, isActive]) => (
                        <div key={engine} className="flex items-center justify-between bg-zinc-950/50 p-1.5 rounded border border-zinc-900">
                          <span className="text-[10px] text-zinc-400 uppercase">{engine}</span>
                          {isActive ? (
                            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[8px] px-1 py-0 h-4">
                              PASSED
                            </Badge>
                          ) : (
                            <Badge className="bg-zinc-900 text-zinc-600 border-zinc-800 text-[8px] px-1 py-0 h-4">
                              PENDING
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              }
            </div>
            {/* DRAWER FOOTER ACCIÓN */}
            <DrawerFooter className="border-t border-zinc-900 gap-2 p-6 mt-auto">
              <DrawerClose asChild>
                <Button
                  variant="outline"
                  className="w-full border-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-mono text-xs transition-colors"
                >
                  DISMISS INSPECTOR
                </Button>
              </DrawerClose>
            </DrawerFooter>
          </>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}
