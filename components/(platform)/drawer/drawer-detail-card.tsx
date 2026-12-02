"use client";

import {
  ChangeType,
  type HostDetailPayload,
  type VulnerabilityRecord,
} from "@/app/types";
import { Button } from "@/components/ui/button";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import resolveTrafficRouting from "@/helpers/traficcRoutingResolver";
import { CriticalVulnerabilityCards } from '../dashboard/CriticalVulnerabilityCards';
import {
  FingerprintingEvidence,
  HistoryAndCohabitation,
  MutationNotice,
  NetworkServices,
  ProximityNotice,
  ServerTechnology,
  TargetMetadata,
  WhoisRecord,
} from "./drawer-detail-sections";
import { DrawerDetailHeader } from "./drawer-detail-ui";
import { NetworkIntelligence } from "./drawer-network-sections";

interface DrawerDetailCardProps {
  payload: HostDetailPayload;
  missingHeaders: string[];
  vulnerabilities: VulnerabilityRecord[];
  affectedLabel: string;
}

export function DrawerDetailCard({
  payload,
  missingHeaders,
  vulnerabilities,
  affectedLabel,
}: DrawerDetailCardProps) {
  const { target } = payload;
  const criticalVulnerabilities = vulnerabilities.filter(
    (vulnerability) => vulnerability.severity === "CRITICAL",
  );
  const activeMutation = payload.recentChanges.find(
    (change) => change.changeType === ChangeType.MUTATION,
  );
  const routingAnalysis = resolveTrafficRouting(payload.infra, target.cdn);

  return (
    <>
      <DrawerDetailHeader target={target} missingHeaders={missingHeaders} />
      <div className="flex flex-col gap-6 overflow-y-auto p-6 flex-1 custom-scrollbar">

        <MutationNotice change={activeMutation} />
        <NetworkServices ports={payload.ports} />
        <TargetMetadata target={target} />
        <ServerTechnology target={target} httpStack={payload.httpStack} />
        <NetworkIntelligence
          infra={payload.infra}
          routingAnalysis={routingAnalysis}
        />
        <HistoryAndCohabitation
          assets={payload.sharedInfra}
          changes={payload.recentChanges}
        />
        <WhoisRecord whois={payload.whois} />
        <ProximityNotice message={payload.proximityNotice} />
        <FingerprintingEvidence evidence={target.evidence} />
        <CriticalVulnerabilityCards
          vulnerabilities={criticalVulnerabilities}
          affectedLabel={affectedLabel}
          onInspect={(vulnerability) => {
            const cveUrl = `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(vulnerability.cve_id)}`;
            window.open(cveUrl, "_blank", "noopener,noreferrer");
          }}
        />
      </div>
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
