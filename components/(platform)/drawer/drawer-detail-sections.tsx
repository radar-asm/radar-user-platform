"use client";

import {
  ChangeType,
  type AnalysisEvidence,
  type NetworkPort,
  type RecentChange,
  type SharedAsset,
  type TargetData,
  type TechStackItem,
  type WhoisIntel,
} from "@/app/types";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Activity, Globe, Server, ShieldAlert, Users } from "lucide-react";
import CardDetail from "./CardDetail";
import { DataValue, Field, formatDate, handleCopy } from "./drawer-detail-ui";

export function MutationNotice({
  change,
}: {
  change: RecentChange | undefined;
}) {
  if (change?.changeType !== ChangeType.MUTATION) return null;

  const oldValue =
    change.oldValue && change.oldValue.length > 0 ? change.oldValue : "N/A";

  return (
    <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 p-3.5 rounded-2xl font-sans text-xs text-amber-800 shadow-2xs">
      <Activity className="size-4 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold text-amber-900 uppercase text-[10px] block mb-0.5 tracking-wider">
          Live Delta Mutation Detected
        </span>
        Field{" "}
        <span className="font-mono font-semibold text-slate-800 bg-white px-1 py-0.5 rounded border border-amber-200">
          {change.fieldChanged}
        </span>{" "}
        shifted from{" "}
        <span className="text-rose-600 font-bold line-through">{oldValue}</span>{" "}
        &rarr;{" "}
        <span className="text-emerald-700 font-bold">{change.newValue}</span>
      </div>
    </div>
  );
}

export function NetworkServices({ ports }: { ports: NetworkPort[] }) {
  return (
    <section className="flex flex-col gap-3">
      <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
        <Server className="size-3.5 text-slate-500" /> Detected Network Services
        ({ports.length})
      </Label>
      {ports.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
          {ports.map((port) => (
            <CardDetail
              p={port}
              key={`${String(port.port)}:${String(port.transport)}`}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-slate-400 font-sans border border-dashed border-slate-200 rounded-2xl text-xs">
          No open ports mapped yet for this scope.
        </div>
      )}
    </section>
  );
}

export function TargetMetadata({ target }: { target: TargetData }) {
  return (
    <section className="flex flex-col gap-3">
      <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
        <Globe className="size-3.5 text-emerald-600" /> Target Metadata
      </Label>
      <div className="grid grid-cols-3 gap-3 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans text-xs shadow-2xs">
        <DataValue label="Analysis Phase" value={target.analysis_phase} />
        <DataValue label="Analysis State" value={target.analysis_state} />
        <DataValue
          label="Analysis Confidence"
          value={target.analysis_confidence}
        />
      </div>
    </section>
  );
}

export function ServerTechnology({
  target,
  httpStack,
}: {
  target: TargetData;
  httpStack: TechStackItem[];
}) {
  const serverBanner =
    target.webserver && target.webserver !== "Desconocido"
      ? target.webserver
      : "Unk / Obfuscated";

  return (
    <>
      <Field
        label="Server Banner"
        value={serverBanner}
        icon={<Server className="size-3.5 text-slate-400" />}
      />
      <section className="flex flex-col gap-2">
        <Label className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider font-sans">
          Software Stack
        </Label>
        <div className="flex flex-wrap gap-1.5 border border-slate-200/80 bg-slate-50/70 p-3 rounded-2xl min-h-[36px] items-center shadow-2xs">
          {httpStack.length > 0 ? (
            httpStack.map((technology) => (
              <Badge
                key={`${technology.name}:${technology.version ?? ""}`}
                className="bg-white text-slate-700 border border-slate-200 text-xs font-sans py-0.5 px-2 rounded-lg cursor-pointer hover:bg-slate-100 shadow-2xs transition-colors font-medium"
                onClick={() => {
                  const value = technology.version
                    ? `${technology.name} ${technology.version}`
                    : technology.name;
                  void handleCopy(value);
                }}
                title="Copy"
              >
                {technology.name}{" "}
                {technology.version ? `v${technology.version}` : ""}
              </Badge>
            ))
          ) : (
            <span className="text-slate-400 text-xs font-sans pl-1">
              Generic HTTP Framework
            </span>
          )}
        </div>
      </section>
    </>
  );
}

function SharedAssets({ assets }: { assets: SharedAsset[] }) {
  return (
    <section className="flex flex-col gap-2">
      <Label className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider font-sans flex items-center gap-1">
        <Users className="size-3.5 text-slate-500" /> Co-Habitation (
        {assets.length})
      </Label>
      <div className="border border-slate-200/80 bg-slate-50/70 rounded-2xl p-3 max-h-[140px] overflow-y-auto font-sans text-xs space-y-2 shadow-2xs">
        {assets.length > 0 ? (
          assets.map((asset) => (
            <div
              key={`${asset.host}:${asset.relation}:${asset.dataSource}`}
              className="text-slate-600 border-b border-slate-200/60 pb-1.5 last:border-0"
            >
              <div className="truncate font-mono font-medium text-blue-700 text-xs">
                {asset.host}
              </div>
              <div className="text-[10px] text-slate-400">
                {asset.relation} / {asset.dataSource}
              </div>
            </div>
          ))
        ) : (
          <div className="text-slate-400 text-center py-4 text-xs font-sans">
            Isolated Asset IP
          </div>
        )}
      </div>
    </section>
  );
}

function RecentChanges({ changes }: { changes: RecentChange[] }) {
  return (
    <section className="flex flex-col gap-2">
      <Label className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider font-sans flex items-center gap-1">
        <Activity className="size-3.5 text-slate-500" /> Historical Delta Logs
      </Label>
      <div className="border border-slate-200/80 bg-slate-50/70 rounded-2xl p-3 max-h-[140px] overflow-y-auto font-sans text-xs space-y-2 shadow-2xs">
        {changes.length > 0 ? (
          changes.map((change, index) => (


            <div
              key={`${change.createdAt}:${change.fieldChanged ?? "unknown"}:${String(index)}`}
              className="text-slate-600 "
            >
              {change.fieldChanged &&
                <div className="border-b border-slate-200/60  pb-2 space-y-0.5 last:border-0">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-400 ">
                    <span>
                      FIELD: {change.fieldChanged?.toUpperCase() ?? "Unknown"}
                    </span>
                    <span>{change.createdAt.split(" ")[0]}</span>
                  </div>
                  <div className="truncate font-mono text-[11px]">
                    {change.newValue && (
                      <>
                        <span className="text-rose-600 line-through">
                          {change.oldValue && change.oldValue.length > 0
                            ? change.oldValue
                            : "N/A"}
                        </span>{" "}
                        &rarr;{" "}
                        <span className="text-emerald-700 font-medium">
                          {change.newValue}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              }
            </div>
          ))
        ) : (
          <div className="text-slate-400 text-center py-4 text-xs font-sans">
            Stable Asset / No historical mutations
          </div>
        )}
      </div>
    </section>
  );
}

export function HistoryAndCohabitation({
  assets,
  changes,
}: {
  assets: SharedAsset[];
  changes: RecentChange[];
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SharedAssets assets={assets} />
      <RecentChanges changes={changes} />
    </div>
  );
}

export function WhoisRecord({ whois }: { whois: WhoisIntel | null }) {
  const contact: string | null = whois
    ? Array.isArray(whois.emails)
      ? whois.emails.join(", ")
      : whois.emails
    : null;

  return (
    <section className="flex flex-col gap-3">
      <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
        <Globe className="size-3.5 text-slate-500" /> WHOIS Record
      </Label>
      <div className="grid grid-cols-2 gap-3 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans text-xs shadow-2xs">
        {whois ? (
          <>
            <DataValue label="Registrar" value={whois.registrar} />
            <DataValue
              label="Creation Date"
              value={formatDate(whois.creationDate)}
            />
            <DataValue
              label="Expiration Date"
              value={formatDate(whois.expirationDate)}
            />
            <DataValue
              label="Name Servers"
              value={whois.nameServers.join(", ")}
            />
            <DataValue label="Status" value={whois.status?.join(", ")} />
            <button
              type="button"
              onClick={() => {
                void handleCopy(whois.emails);
              }}
              title="Copy contact"
              className="cursor-pointer text-left"
            >
              <DataValue label="Contact" value={contact ?? "None Detected"} />
            </button>
          </>
        ) : (
          <span className="col-span-2 text-slate-400 text-xs">
            No WHOIS data available.
          </span>
        )}
      </div>
    </section>
  );
}

export function ProximityNotice({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div className="border border-amber-200 bg-amber-50 rounded-2xl p-4 text-amber-800 font-sans text-xs shadow-2xs">
      {message}
    </div>
  );
}

export function FingerprintingEvidence({
  evidence,
}: {
  evidence: AnalysisEvidence | undefined;
}) {
  if (!evidence) return null;

  return (
    <section className="flex flex-col gap-3 py-2">
      <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
        <ShieldAlert className="size-3.5 text-slate-500" /> Fingerprinting
        Evidence Pipeline
      </Label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans shadow-2xs">
        {Object.entries(evidence).map(([engine, isActive]) => (
          <div
            key={engine}
            className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs"
          >
            <span className="text-[11px] font-medium text-slate-700 uppercase">
              {engine}
            </span>
            <Badge
              className={
                isActive
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 h-5 text-[10px] font-semibold rounded-lg"
                  : "bg-slate-100 text-slate-400 border border-slate-200 text-[10px] px-2 py-0.5 h-5 font-medium rounded-lg"
              }
            >
              {isActive ? "PASSED" : "PENDING"}
            </Badge>
          </div>
        ))}
      </div>
    </section>
  );
}
