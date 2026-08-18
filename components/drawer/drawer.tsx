import { useIsMobile } from "@/hooks/use-mobile";
import { HostAsset } from "../dashboard/utils";
import { DrawerContent, Drawer, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerFooter, DrawerClose } from "../ui/drawer";
import { Button } from "../ui/button";
import { Label } from "../ui/label";

import { Input } from "../ui/input";
import { Activity, Globe, Server, ShieldAlert, Terminal, Users } from "lucide-react";
import { Badge } from "../ui/badge";
import { useState } from "react";
import { Separator } from "../ui/separator";
import { apiUrl } from '@/helpers/api';
import CardDetail, { NetworkPort } from './CardDetail';
import { toast } from 'sonner';

// ==========================================
// 🛡️ CONTRATO DE TIPOS COMPLETO (ASM RADAR CONTRACT)
// ==========================================
export interface TargetData {
  id: number;
  host: string;
  ip: string;
  title: string | null;
  statusCode: number | null;
  webserver: string | null;
  appStatus: number;
  priority: number;
  cdn: number;
  rootDomain: string;
  hsts: number;
  csp: number;
  xfo: number;
  nosniff: number;
}

export interface TechStackItem {
  name: string;
  version: string | null;
}

export interface NetworkInfra {
  asn: string | null;
  asnOwner: string | null;
  org: string | null;
  country: string | null;
  asname: string | null;
  region: string | null;
  isCloud: number;
  isProxy: number;
  reverse: string | null;
  lastUpdated: string | null;
}

export interface RecentChange {
  changeType: number;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  createdAt: string;
}

export interface SharedAsset {
  host: string;
}

// Estructura raíz que devuelve tu endpoint
export interface HostDetailPayload {
  target: TargetData;
  ports: NetworkPort[];
  httpStack: TechStackItem[];
  infra: NetworkInfra | null;
  whois: any | null;
  recentChanges: RecentChange[];
  sharedInfra: SharedAsset[];
}

// Componente helper para inputs de solo lectura estilizados
function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  console.log(label)
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-zinc-500 text-xs uppercase tracking-wider flex items-center gap-1 font-mono">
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
      toast.success("url copiada")
    } catch (err) {
      console.error("Error al copiar:", err);
      toast.error("no se pudo copiar la url")
    }
  };

  return (
    <DrawerHeader className="gap-1 border-b border-zinc-900 pb-4">
      <Badge className={`font-mono text-[10px] border uppercase ${target.priority >= 2 ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-zinc-800 text-zinc-400 border-zinc-700"
        }`}>
        Priority {target.priority >= 2 ? "High Risk" : "Standard"}
      </Badge>
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <DrawerTitle className="text-lg font-mono text-zinc-100 flex items-center gap-2 tracking-tight min-w-0">
            <Terminal className="size-4 text-sky-400 shrink-0" />
            <button className="truncate" onClick={handleCopy} title='copiar'>{target.host}</button>
          </DrawerTitle>
          <DrawerDescription className="text-zinc-500 font-mono text-xs">
            IP: <span className="text-zinc-300 font-bold">{target.ip}</span> • Target Scope ID #{target.id}
          </DrawerDescription>
        </div>
      </div>

      {/* Estado HTTP Dinámico */}
      <div className="flex items-center gap-2 mt-2 font-mono text-xs">
        <span className="text-zinc-500 text-[11px]">HTTP STATUS:</span>
        <Badge variant="outline" className={`text-[11px] py-0 px-1.5 ${target.statusCode && target.statusCode < 400 ? "text-amber-400 border-amber-500/30 bg-amber-500/5" : "text-red-400 border-red-500/30"
          }`}>
          {target.statusCode || "No Response"} - {target.title || "Unknown Title"}
        </Badge>
      </div>

      {/* ⚠️ Alerta de cambio instantáneo (Delta Vivo) */}
      {activeMutation && (
        <div className="mt-3 flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg font-mono text-xs text-amber-300/90">
          <Activity className="size-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-400 uppercase text-[10px] block mb-0.5">Live Delta Mutation Detected</span>
            Field <span className="text-white underline">{activeMutation.fieldChanged}</span> shifted from{" "}
            <span className="text-red-400 font-bold line-through">{activeMutation.oldValue}</span> ➔{" "}
            <span className="text-emerald-400 font-bold">{activeMutation.newValue}</span>
          </div>
        </div>
      )}

      {/* Defensas Gaps (Missing Headers) */}
      {missingHeaders.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 items-center">
          <span className="text-zinc-500 font-mono text-[10px] uppercase mr-1 flex items-center gap-0.5">
            <ShieldAlert className="size-3 text-red-400" /> Gaps:
          </span>
          {missingHeaders.map((h, idx) => (
            <Badge key={idx} className="bg-red-950/40 text-red-400 border border-red-900/30 text-[9px] font-mono px-1.5 py-0">
              {h}
            </Badge>
          ))}
        </div>
      )}
    </DrawerHeader>)
}


// 4. DRAWER LATERAL: EXTRACCIÓN DETALLADA DE PUERTOS Y HUELLAS DE SERVIDOR
export default function TableCellViewer({ item }: { item: HostAsset }) {
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState("")
  const [payload, setPayload] = useState<HostDetailPayload | null>(null)
  const isMobile = useIsMobile();


  const getDetailById = async (id: number) => {


    if (!id || typeof id !== "number") {
      console.error("No se proporcionó un ID válido");
      return;
    }

    try {
      setErr("");
      setLoading(true);

      // 💡 Aca le pegás pasando el ID por query param
      const response = await fetch(`/api/scanById?scanId=${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Error en el servidor: ${response.status}`);
      }

      const targetData = await response.json();
      setPayload(targetData.data);

    } catch (e) {
      console.error("Error en getDetailById:", e);
      setErr("Ups, no se pudieron cargar los detalles del objetivo");
    } finally {
      setLoading(false);
    }
  };

  if (!payload) return (

    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <Button
          onClick={() => getDetailById(item.id)}
          disabled={loading}
          variant="link"
          className="w-fit p-0 h-auto text-left font-mono text-xs text-sky-400 hover:text-sky-300 transition-colors"
        >
          {item.host}
        </Button>
      </DrawerTrigger>

    </Drawer>
  )
  const { target, ports = [], httpStack = [], infra, recentChanges = [], sharedInfra = [] } = payload;

  const missingHeaders: string[] = [];
  if (target?.csp === 0) missingHeaders.push("CSP");
  if (target.xfo === 0) missingHeaders.push("X-Frame-Options");
  if (target.nosniff === 0) missingHeaders.push("X-Content-Type-Options");

  const activeMutation = recentChanges.find(c => c.changeType === 3);

  const isCloudProvider = infra?.isCloud === 1 ||
    !!infra?.asnOwner?.toLowerCase().match(/(linode|akamai|amazon|aws|google|gcp|cloudflare|digitalocean|microsoft|azure|ovh|hetzner)/) ||
    !!infra?.asname?.toLowerCase().match(/(linode|akamai|amazon|aws|google|gcp|cloudflare|digitalocean|microsoft|azure|ovh|hetzner)/);

  const isProxyActive = infra?.isProxy === 1 || target.cdn === 1;

  console.log(recentChanges)

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <Button
          variant="link"
          disabled={loading}
          className="w-fit p-0 h-auto text-left font-mono text-xs text-sky-400 hover:text-sky-300 transition-colors"
        >
          {target.host}
        </Button>
      </DrawerTrigger>

      <DrawerContent className="bg-zinc-950 border-zinc-900 text-white md:max-w-xl ml-auto h-full flex flex-col">
        {loading ? (
          <LoadingSpinner />
        ) : err ? (
          <div className="flex justify-center items-center h-full w-full text-red-400 font-mono text-sm">
            {err}
          </div>
        ) : (
          <>
            <DrawerDetail target={target} missingHeaders={missingHeaders} activeMutation={activeMutation} />
            {/* CONTAINER CON SCROLL INTERNO PARA EL CONTENIDO */}
            <div className="flex flex-col gap-6 overflow-y-auto p-6 flex-1 custom-scrollbar">

              {/* BLOQUE 2: SUPERFICIE DE EXPOSICIÓN (PUERTOS) */}
              <div className="flex flex-col gap-2.5">
                <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold font-mono flex items-center gap-1.5">
                  <Server className="size-3.5 text-zinc-500" /> Detected Network Services ({ports.length})
                </Label>
                {ports.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2.5 max-h-[220px] overflow-y-auto pr-1">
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

              <Field
                label="Server Banner"
                value={target.webserver || "Unkn/ Obfuscated"}
                icon={<Server className="size-3 text-zinc-600" />}
              />
              <div className="flex flex-col gap-1.5">
                <Label className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono">
                  Software Stack
                </Label>
                <div className="flex flex-wrap gap-1 truncate border border-zinc-900 bg-zinc-900/10 p-1.5 rounded-md min-h-[32px] items-center ">
                  {httpStack.length > 0 ? (
                    httpStack.map((tech, i) => (
                      <Badge key={i} className="bg-zinc-900 text-zinc-300 border border-zinc-800 text-[9px] font-mono py-0 px-1.5">
                        {tech.name} {tech.version ? `v${tech.version}` : ""}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-zinc-600 text-[11px] font-mono pl-1">Generic HTTP Framework</span>
                  )}
                </div>
              </div>

              <Separator className="bg-zinc-900" />

              {/* BLOQUE 4: NETWORK INTELLIGENCE & BGP (INFRASTRUCTURE) */}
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

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Infrastructure Type</span>
                        {isCloudProvider ? (
                          <Badge className="bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[9px] mt-1">
                            ☁️ Cloud Infrastructure
                          </Badge>
                        ) : (
                          <Badge className="bg-zinc-900 text-zinc-400 border-zinc-800 text-[9px] mt-1">
                            🏢 On-Premise / ISP
                          </Badge>
                        )}
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Traffic Proxy / WAF</span>
                        {isProxyActive ? (
                          <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[9px] mt-1">
                            🛡️ Active Proxy / CDN
                          </Badge>
                        ) : (
                          <Badge className="bg-zinc-900 text-[#deff9a] border-zinc-800 text-[9px] mt-1">
                            Direct Routing
                          </Badge>
                        )}
                      </div>
                    </div>

                    {infra.reverse && (
                      <>
                        <Separator className="bg-zinc-900/40" />
                        <div>
                          <span className="text-zinc-500 block text-[10px] uppercase">Reverse DNS (PTR)</span>
                          <span className="text-zinc-400 font-mono text-[11px] block break-all mt-0.5">{infra.reverse}</span>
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

              {/* BLOQUE 5: HISTORIAL Y CO-HABITACIÓN (SHARED INFRA & CHANGES) */}
              <div className="grid grid-cols-2 gap-4">
                {/* Vecinos en la misma IP */}
                <div className="flex flex-col gap-2">
                  <Label className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono flex items-center gap-1">
                    <Users className="size-3 text-zinc-600" /> Co-Habitation ({sharedInfra.length})
                  </Label>
                  <div className="border border-zinc-900 bg-zinc-900/10 rounded-md p-2 max-h-[110px] overflow-y-auto font-mono text-[11px] space-y-1">
                    {sharedInfra.length > 0 ? (
                      sharedInfra.map((sh, idx) => (
                        <div key={idx} className="text-zinc-400 truncate border-b border-zinc-950/40 pb-0.5 last:border-0">
                          • {sh.host}
                        </div>
                      ))
                    ) : (
                      <div className="text-zinc-600 text-center py-2 text-[10px]">Isolated Asset IP</div>
                    )}
                  </div>
                </div>

                {/* Historial de Cambios Pasados */}
                <div className="flex flex-col gap-2">
                  <Label className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono flex items-center gap-1">
                    <Activity className="size-3 text-zinc-600" /> Historical Delta Logs
                  </Label>
                  <div className="border border-zinc-900 bg-zinc-900/10 rounded-md p-2 max-h-[110px] overflow-y-auto font-mono text-[10px] space-y-2">
                    {recentChanges.length > 0 ? (
                      recentChanges.map((ch, idx) => (
                        <div key={idx} className="text-zinc-400 border-b border-zinc-950/40 pb-1.5 last:border-0 space-y-0.5">
                          <div className="flex justify-between text-[9px] text-zinc-600">
                            <span>FIELD: {ch?.fieldChanged?.toUpperCase()}</span>
                            <span>{ch.createdAt.split(" ")[0]}</span>
                          </div>
                          <div className="truncate">
                            {
                              ch.newValue ?
                                <>
                                  <span className="text-red-500/80 line-through">{ch.oldValue || "N/A"}</span> ➔{" "}
                                  <span className="text-emerald-500">{ch.newValue}</span>
                                </> : <span className='text-emerald-500'>
                                  No Mutations Avaliable
                                </span>
                            }
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-zinc-600 text-center py-4 text-[10px]">Stable Asset / No historical mutations</div>
                    )}
                  </div>
                </div>
              </div>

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
        )}
      </DrawerContent>
    </Drawer>
  );
}