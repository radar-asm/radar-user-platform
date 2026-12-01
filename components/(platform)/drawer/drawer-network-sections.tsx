"use client";

import type { InfraData } from "@/app/types";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Globe } from "lucide-react";
import type { TrafficRoutingAnalysis } from "@/helpers/traficcRoutingResolver";
import { DataValue, formatDate } from "./drawer-detail-ui";

function InfrastructureValues({ infra }: { infra: InfraData }) {
  return (
    <>
      <div>
        <span className="text-slate-400 block uppercase text-[10px] font-semibold">
          ASN Org / Owner
        </span>
        <span className="text-slate-800 font-semibold block mt-0.5">
          {infra.asnOwner?.trim() ? infra.asnOwner : "N/A"}
        </span>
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
    </>
  );
}

function RoutingBadges({
  routingAnalysis,
}: {
  routingAnalysis: TrafficRoutingAnalysis;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 pt-2">
      <div>
        <span className="text-slate-400 block text-[10px] uppercase font-semibold">
          Traffic Proxy / WAF
        </span>
        <Badge
          className={`text-[10px] mt-1 font-sans px-2 py-0.5 rounded-lg border ${routingAnalysis.trafficProxy.badgeStyle}`}
        >
          {routingAnalysis.trafficProxy.label}
        </Badge>
      </div>
      <div>
        <span className="text-slate-400 block text-[10px] uppercase font-semibold">
          Infrastructure Type
        </span>
        <Badge
          title={routingAnalysis.infraType.label}
          className={`text-[10px] mt-1 truncate max-w-52 font-sans px-2 py-0.5 rounded-lg border ${routingAnalysis.infraType.badgeStyle}`}
        >
          {routingAnalysis.infraType.label}
        </Badge>
      </div>
    </div>
  );
}

function InfrastructureDetails({
  infra,
  routingAnalysis,
}: {
  infra: InfraData;
  routingAnalysis: TrafficRoutingAnalysis;
}) {
  const asn = infra.asn?.trim() ? infra.asn : "N/A";
  const country = infra.country?.trim() ? infra.country : "Global / Anywhere";
  const region = infra.region?.trim() ? `(${infra.region})` : "";

  return (
    <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 font-sans space-y-3 text-xs shadow-2xs">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <span className="text-slate-400 block uppercase text-[10px] font-semibold">
            Autonomous System
          </span>
          <span className="text-blue-700 font-mono font-bold text-sm">
            {asn}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block uppercase text-[10px] font-semibold">
            Country Location
          </span>
          <span className="text-slate-700 font-medium flex items-center gap-1">
            🌐 {country} {region}
          </span>
        </div>
      </div>
      <Separator className="bg-slate-200/80" />
      <InfrastructureValues infra={infra} />
      <RoutingBadges routingAnalysis={routingAnalysis} />
      {infra.reverse ? (
        <>
          <Separator className="bg-slate-200/80" />
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">
              Reverse DNS (PTR)
            </span>
            <span className="text-slate-700 font-mono text-xs block break-all mt-0.5 bg-white p-2 rounded-xl border border-slate-200/80">
              {infra.reverse}
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function NetworkIntelligence({
  infra,
  routingAnalysis,
}: {
  infra: InfraData | null;
  routingAnalysis: TrafficRoutingAnalysis;
}) {
  return (
    <section className="flex flex-col gap-3">
      <Label className="text-slate-400 uppercase tracking-wider font-semibold font-sans text-[11px] flex items-center gap-1.5">
        <Globe className="size-3.5 text-slate-500" /> Network Intelligence & BGP
      </Label>
      {infra ? (
        <InfrastructureDetails
          infra={infra}
          routingAnalysis={routingAnalysis}
        />
      ) : (
        <div className="text-center py-4 text-slate-400 font-sans border border-dashed border-slate-200 rounded-2xl text-xs">
          No BGP Enrichment mapped for this target.
        </div>
      )}
    </section>
  );
}
