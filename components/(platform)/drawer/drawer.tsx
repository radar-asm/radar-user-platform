"use client";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { useIsMobile } from "@/hooks/use-mobile";
import { HostAsset } from "../dashboard/utils";

import type { VulnerabilityRecord } from "@/app/types";
import { HostDetailPayload, TargetData } from '@/app/types';
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import resolveTrafficRouting from '@/helpers/traficcRoutingResolver';
import { Activity, Globe, Server, ShieldAlert, Terminal, Users } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from 'sonner';
import { CriticalVulnerabilityCards } from "../dashboard/CriticalVulnerabilityCards";
import CardDetail from './CardDetail';

// ==========================================
// 🛡️ CONTRATO DE TIPOS COMPLETO (ASM RADAR CONTRACT)
// ==========================================
//
const handleCopy = async (text: string | null | string[]) => {
  if (!text) {
    return;
  }
  const isArray = typeof text === 'object' && Array.isArray(text);
  try {
    await navigator.clipboard.writeText(isArray ? text.join(", ") : text);
    toast.success("URL copied");
  } catch (err) {
    console.error("Error al copiar:", err);
    toast.error("Unable to copy URL");
  }
};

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
      <Label className="text-slate-500 uppercase tracking-wider flex items-center gap-1 font-sans text-xs font-semibold">
        {icon} {label}
      </Label>
      <Input
        disabled
        readOnly
        value={value || "None Detected"}
        className="bg-slate-50 border-slate-200 text-slate-700 font-mono text-xs h-9 focus-visible:ring-0 disabled:opacity-100 rounded-xl shadow-2xs"
      />
    </div>
  );
}

function DataValue({ label, value }: { label: string; value: unknown }) {
  const displayValue = value === null || value === undefined || value === "" ? "None Detected" : String(value);
  const state = displayValue === "complete";
  const labelState = label === "Analysis State";
  const style = state && labelState ? "text-emerald-700 font-semibold break-words" : "text-slate-700 break-words font-medium";

  return (
    <div className="min-w-0">
      <span className="text-slate-400 block uppercase tracking-wider text-[10px] font-semibold">{label}</span>
      <span className={`text-xs ${style}`}>{displayValue}</span>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center h-full w-full">
      <svg
        className="animate-spin h-8 w-8 text-blue-600"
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
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.314 2.686 6 6 6v-1.709z"
        ></path>
      </svg>
    </div>
  );
}

function DrawerDetail({ target, missingHeaders }:
  {
    target: TargetData,
    missingHeaders: string[],
  }) {

  return (
    <DrawerHeader className="gap-2 border-b border-slate-100 pb-5 pt-6 px-6 bg-slate-50/50">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge className={`font-sans text-[10px] font-semibold uppercase px-2 py-0.5 rounded-lg border ${target.priority >= 2 ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-slate-100 text-slate-700 border-slate-200"
          }`}>
          Priority {target.priority >= 2 ? "High Risk" : "Standard"}
        </Badge>

        {target.analysis_confidence && (
          <Badge variant="outline" className={`font-sans text-[10px] font-medium uppercase px-2 py-0.5 rounded-lg border ${target.analysis_confidence === 'high' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            target.analysis_confidence === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
              'bg-slate-100 text-slate-700 border-slate-200'
            }`}>
            Phase {target.analysis_phase ?? 2} &bull; Confidence: {target.analysis_confidence}
          </Badge>
        )}
      </div>

      <div className="flex justify-between lg:items-start mt-2">
        <div className="space-y-1">
          <DrawerTitle className="text-base font-bold text-[#1a1f26] flex items-center gap-2 tracking-tight min-w-0 font-sans">
            <Terminal className="size-4 text-blue-600 shrink-0" />
            <button className="truncate cursor-pointer hover:text-blue-600 transition-colors font-mono text-sm" onClick={() => handleCopy(target.host)} title='Copy url'>{target.host}</button>
          </DrawerTitle>
          <DrawerDescription className="text-slate-500 font-sans text-xs">
            IP: <span className="text-slate-800 font-mono font-medium cursor-pointer hover:text-blue-600" onClick={() => handleCopy(target.ip)} title="Copy ip address">{target.ip}</span> &bull; Target Scope ID #{target.id}
          </DrawerDescription>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-2 font-sans text-xs">
        <span className="text-slate-500 font-medium">HTTP STATUS:</span>
        <Badge variant="outline" className={`py-0.5 px-2 text-xs font-semibold rounded-lg ${target.statusCode && target.statusCode < 400 ? "text-amber-700 border-amber-200 bg-amber-50" : "text-rose-700 border-rose-200 bg-rose-50"
          }`}>
          {target.statusCode || "No Response"} - {target.title || "Unknown Title"}
        </Badge>
      </div>

      {missingHeaders.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 items-center text-xs">
          <span className="text-slate-500 font-sans font-semibold uppercase text-[10px] mr-1 flex items-center gap-1">
            <ShieldAlert className="size-3.5 text-rose-600" /> Security Gaps:
          </span>
          {missingHeaders.map((h, idx) => (
            <Badge key={idx} className="bg-rose-50 text-rose-700 border border-rose-200 font-sans font-medium px-2 py-0.5 text-[10px] rounded-lg">
              {h}
            </Badge>
          ))}
        </div>
      )}
    </DrawerHeader>
  );
}

// 4. DRAWER LATERAL: EXTRACCIÓN DETALLADA DE PUERTOS Y HUELLAS DE SERVIDOR
const detailCache = new Map<number | bigint, HostDetailPayload>();
const detailPromises = new Map<number | bigint, Promise<HostDetailPayload | null>>();

export default function TableCellViewer({ item }: { item: HostAsset }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [payload, setPayload] = useState<HostDetailPayload | null | undefined>(null);
  const isMobile = useIsMobile();

  const assetId: number | bigint =
    typeof item.id === "number" || typeof item.id === "bigint"
      ? item.id
      : Number(item.id) || 0;
  const assetHost = typeof item.host === "string" ? item.host : String(item.host);
  const assetWebserver = typeof item.webserver === "string" ? item.webserver : "";
  const assetVulnerabilities = Array.isArray(item.vulnerabilities) ? item.vulnerabilities : [];

  const fetchDetail = useCallback(async (id: number | bigint): Promise<HostDetailPayload | null> => {
    if (detailCache.has(id)) {
      return detailCache.get(id) ?? null;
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

        const parsed = targetData.data as HostDetailPayload;
        detailCache.set(id, parsed);
        return parsed;
      })
      .finally(() => {
        detailPromises.delete(id);
      });

    detailPromises.set(id, request);
    return request;
  }, []);

  const handleClick = async () => {
    const cachedData = detailCache.get(assetId);
    if (cachedData) {
      setPayload(cachedData);
      return;
    }

    try {
      setErr("");
      setLoading(true);
      let data: HostDetailPayload | null = null;
      for (let attempt = 0; attempt < 6; attempt += 1) {
        data = await fetchDetail(assetId);
        if (data) break;
        if (attempt < 5) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      if (data) setPayload(data);
      else setErr("Please try again shortly.");
    } catch (e) {
      console.error(e);
      setErr("Unable to load target details");
    } finally {
      setLoading(false);
    }
  };

  const handlePrefetch = () => {
    if (detailCache.has(assetId)) return;

    void fetchDetail(assetId)
      .then((data) => {
        if (data) setPayload(data);
      })
      .catch(() => undefined);
  };

  const target = payload?.target;

  const missingHeaders: string[] = [];
  if (!target?.csp) missingHeaders.push("CSP");
  if (!target?.xfo) missingHeaders.push("X-Frame-Options");
  if (!target?.nosniff) missingHeaders.push("X-Content-Type-Options");

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild className="text-xs">
        <Button
          onClick={handleClick}
          onMouseEnter={handlePrefetch}
          disabled={loading}
          variant="link"
          className="p-0 h-auto text-left font-mono text-blue-600 hover:text-blue-700 transition-colors md:max-w-[200px] max-w-40 truncate font-semibold"
        >
          {assetHost}
        </Button>
      </DrawerTrigger>

      <DrawerContent className="bg-white border-l border-slate-200 text-[#1a1f26] md:max-w-xl ml-auto h-full flex flex-col font-sans p-0 shadow-2xl">
        {!(payload && target) && (
          <DrawerTitle className="sr-only">Inspect {assetHost}</DrawerTitle>
        )}
        {loading ? (
          <div className="flex justify-center items-center h-full w-full">
            <LoadingSpinner />
          </div>
        ) : err ? (
          <div className="flex justify-center items-center h-full w-full text-rose-600 font-sans text-xs">
            {err}
          </div>
        ) : payload && target && (
          <DrawerDetailCard
            payload={payload}
            target={target}
            missingHeaders={missingHeaders}
            vulnerabilities={assetVulnerabilities}
            affectedLabel={`${assetHost} · ${assetWebserver || "detected service"}`}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}

function DrawerDetailCard({ payload, target, missingHeaders, vulnerabilities, affectedLabel }: { payload: HostDetailPayload, target: TargetData, missingHeaders: string[], vulnerabilities: VulnerabilityRecord[], affectedLabel: string }) {
  const ports = payload?.ports || [];
  const httpStack = payload?.httpStack || [];
  const infra = payload?.infra;
  const recentChanges = payload?.recentChanges || [];
  const sharedInfra = payload?.sharedInfra || [];
  const whois = payload?.whois;
  const criticalVulnerabilities = vulnerabilities.filter((vulnerability) => vulnerability.severity === "CRITICAL");

  const activeMutation = recentChanges.find((c) => c.changeType === 3);
  const routingAnalysis = resolveTrafficRouting(infra, target?.cdn);

  return (
    <>
      <DrawerDetail target={target} missingHeaders={missingHeaders} />

      <div className="flex flex-col gap-6 overflow-y-auto p-6 flex-1 custom-scrollbar">
        <CriticalVulnerabilityCards
          vulnerabilities={criticalVulnerabilities}
          affectedLabel={affectedLabel}
          onInspect={(vulnerability) => window.open("https://nvd.nist.gov/vuln/detail/" + vulnerability.cve_id, "_blank", "noopener,noreferrer")}
        />
        {activeMutation && (
          <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 p-3.5 rounded-2xl font-sans text-xs text-amber-800 shadow-2xs">
            <Activity className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-900 uppercase text-[10px] block mb-0.5 tracking-wider">Live Delta Mutation Detected</span>
              Field <span className="font-mono font-semibold text-slate-800 bg-white px-1 py-0.5 rounded border border-amber-200">{activeMutation.fieldChanged}</span> shifted from{" "}
              <span className="text-rose-600 font-bold line-through">{activeMutation.oldValue || "N/A"}</span> &rarr;{" "}
              <span className="text-emerald-700 font-bold">{activeMutation.newValue}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
            <Server className="size-3.5 text-slate-500" /> Detected Network Services ({ports.length})
          </Label>
          {ports.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
              {ports.map((p, index) => (
                <CardDetail p={p} key={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-400 font-sans border border-dashed border-slate-200 rounded-2xl text-xs">
              No open ports mapped yet for this scope.
            </div>
          )}
        </div>

        <Separator className="bg-slate-100" />

        <div className="flex flex-col gap-3">
          <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
            <Globe className="size-3.5 text-emerald-600" /> Target Metadata
          </Label>
          <div className="grid grid-cols-3 gap-3 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans text-xs shadow-2xs">
            <DataValue label="Analysis Phase" value={target.analysis_phase} />
            <DataValue label="Analysis State" value={target.analysis_state} />
            <DataValue label="Analysis Confidence" value={target.analysis_confidence} />
          </div>
        </div>

        <Separator className="bg-slate-100" />

        <Field
          label="Server Banner"
          value={target.webserver === "Desconocido" ? "Unk / Obfuscated" : target.webserver ? target.webserver : "Unk / Obfuscated"}
          icon={<Server className="size-3.5 text-slate-400" />}
        />

        <div className="flex flex-col gap-2">
          <Label className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider font-sans">
            Software Stack
          </Label>
          <div className="flex flex-wrap gap-1.5 border border-slate-200/80 bg-slate-50/70 p-3 rounded-2xl min-h-[36px] items-center shadow-2xs">
            {httpStack.length > 0 ? (
              httpStack.map((tech, i) => (
                <Badge key={i} className="bg-white text-slate-700 border border-slate-200 text-xs font-sans py-0.5 px-2 rounded-lg cursor-pointer hover:bg-slate-100 shadow-2xs transition-colors font-medium" onClick={() => handleCopy(tech.name + tech.version)} title="Copy">
                  {tech.name} {tech.version ? `v${tech.version}` : ""}
                </Badge>
              ))
            ) : (
              <span className="text-slate-400 text-xs font-sans pl-1">Generic HTTP Framework</span>
            )}
          </div>
        </div>

        <Separator className="bg-slate-100" />

        {/* BLOQUE 4: NETWORK INTELLIGENCE & BGP */}
        <div className="flex flex-col gap-3">
          <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
            <Globe className="size-3.5 text-slate-500" /> Network Intelligence & BGP
          </Label>

          {infra ? (
            <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans space-y-3 text-xs shadow-2xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] font-semibold">Autonomous System</span>
                  <span className="text-blue-700 font-mono font-bold text-sm">{infra.asn || "N/A"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] font-semibold">Country Location</span>
                  <span className="text-slate-700 font-medium flex items-center gap-1">
                    🌐 {infra.country || "Global / Anywhere"} {infra.region ? `(${infra.region})` : ""}
                  </span>
                </div>
              </div>

              <Separator className="bg-slate-200/80" />

              <div>
                <span className="text-slate-400 block uppercase text-[10px] font-semibold">ASN Org / Owner</span>
                <span className="text-slate-800 font-semibold block mt-0.5">{infra.asnOwner || "N/A"}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <DataValue label="Organization" value={infra.org} />
                <DataValue label="AS Name" value={infra.asname} />
                <DataValue label="Hosting" value={infra.hosting} />
                <DataValue label="Cloud" value={infra.isCloud} />
                <DataValue label="Proxy" value={infra.isProxy} />
                <DataValue label="Scope" value={infra.scope} />
                <DataValue label="Last Updated" value={formatDate(infra.lastUpdated)} />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Traffic Proxy / WAF</span>
                  <Badge className={`text-[10px] mt-1 font-sans px-2 py-0.5 rounded-lg border ${routingAnalysis.trafficProxy.badgeStyle}`}>
                    {routingAnalysis.trafficProxy.label}
                  </Badge>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Infrastructure Type</span>
                  <Badge
                    title={routingAnalysis.infraType.label}
                    className={`text-[10px] mt-1 truncate max-w-52 font-sans px-2 py-0.5 rounded-lg border ${routingAnalysis.infraType.badgeStyle}`}
                  >
                    {routingAnalysis.infraType.label}
                  </Badge>
                </div>
              </div>

              {infra.reverse && (
                <>
                  <Separator className="bg-slate-200/80" />
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Reverse DNS (PTR)</span>
                    <span className="text-slate-700 font-mono text-xs block break-all mt-0.5 bg-white p-2 rounded-xl border border-slate-200/80">{infra.reverse}</span>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="text-center py-4 text-slate-400 font-sans border border-dashed border-slate-200 rounded-2xl text-xs">
              No BGP Enrichment mapped for this target.
            </div>
          )}
        </div>

        <Separator className="bg-slate-100" />

        {/* BLOQUE 5: HISTORIAL Y CO-HABITACIÓN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider font-sans flex items-center gap-1">
              <Users className="size-3.5 text-slate-500" /> Co-Habitation ({sharedInfra.length})
            </Label>
            <div className="border border-slate-200/80 bg-slate-50/70 rounded-2xl p-3 max-h-[140px] overflow-y-auto font-sans text-xs space-y-2 shadow-2xs">
              {sharedInfra.length > 0 ? (
                sharedInfra.map((sh, idx) => (
                  <div key={idx} className="text-slate-600 border-b border-slate-200/60 pb-1.5 last:border-0">
                    <div className="truncate font-mono font-medium text-blue-700 text-xs">{sh.host}</div>
                    <div className="text-[10px] text-slate-400">{sh.relation} / {sh.dataSource}</div>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 text-center py-4 text-xs font-sans">Isolated Asset IP</div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider font-sans flex items-center gap-1">
              <Activity className="size-3.5 text-slate-500" /> Historical Delta Logs
            </Label>
            <div className="border border-slate-200/80 bg-slate-50/70 rounded-2xl p-3 max-h-[140px] overflow-y-auto font-sans text-xs space-y-2 shadow-2xs">
              {recentChanges.length > 0 ? (
                recentChanges.map((ch, idx) => (
                  <div key={idx} className="text-slate-600 border-b border-slate-200/60 pb-2 last:border-0 space-y-0.5">
                    <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                      <span>FIELD: {ch?.fieldChanged?.toUpperCase()}</span>
                      <span>{ch.createdAt.split(" ")[0]}</span>
                    </div>
                    <div className="truncate font-mono text-[11px]">
                      {ch.newValue ? (
                        <>
                          <span className="text-rose-600 line-through">{ch.oldValue || "N/A"}</span> &rarr;{" "}
                          <span className="text-emerald-700 font-medium">{ch.newValue}</span>
                        </>
                      ) : (
                        <span className="text-emerald-700">No Mutations Available</span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 text-center py-4 text-xs font-sans">Stable Asset / No historical mutations</div>
              )}
            </div>
          </div>
        </div>

        <Separator className="bg-slate-100" />

        <div className="flex flex-col gap-3">
          <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
            <Globe className="size-3.5 text-slate-500" /> WHOIS Record
          </Label>
          <div className="grid grid-cols-2 gap-3 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans text-xs shadow-2xs">
            {whois ? (
              <>
                <DataValue label="Registrar" value={whois.registrar} />
                <DataValue label="Creation Date" value={formatDate(whois.creationDate)} />
                <DataValue label="Expiration Date" value={formatDate(whois.expirationDate)} />
                <DataValue label="Name Servers" value={whois.nameServers?.join(", ")} />
                <DataValue label="Status" value={whois.status?.join(", ")} />
                <div onClick={() => handleCopy(whois.emails)} title="Copy contact" className="cursor-pointer">
                  <DataValue label="Contact" value={whois.emails || "None Detected"} />
                </div>
              </>
            ) : (
              <span className="col-span-2 text-slate-400 text-xs">No WHOIS data available.</span>
            )}
          </div>
        </div>

        {payload?.proximityNotice && (
          <div className="border border-amber-200 bg-amber-50 rounded-2xl p-4 text-amber-800 font-sans text-xs shadow-2xs">
            {payload.proximityNotice}
          </div>
        )}

        {target.evidence && (
          <div className="flex flex-col gap-3 py-2">
            <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
              <ShieldAlert className="size-3.5 text-slate-500" /> Fingerprinting Evidence Pipeline
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans shadow-2xs">
              {Object.entries(target.evidence).map(([engine, isActive]) => (
                <div key={engine} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs">
                  <span className="text-[11px] font-medium text-slate-700 uppercase">{engine}</span>
                  {isActive ? (
                    <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 h-5 text-[10px] font-semibold rounded-lg">
                      PASSED
                    </Badge>
                  ) : (
                    <Badge className="bg-slate-100 text-slate-400 border border-slate-200 text-[10px] px-2 py-0.5 h-5 font-medium rounded-lg">
                      PENDING
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* DRAWER FOOTER ACCIÓN */}
      <DrawerFooter className="border-t border-slate-100 gap-2.5 p-6 mt-auto bg-slate-50/50">
        <DrawerClose asChild>
          <Button
            variant="outline"
            className="w-full h-10 rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#1a1f26] font-sans text-xs font-medium shadow-xs cursor-pointer transition-all"
          >
            Dismiss Inspector
          </Button>
        </DrawerClose>
      </DrawerFooter>
    </>
  );
}