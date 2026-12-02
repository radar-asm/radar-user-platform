import type { HostDetailPayload } from "@/app/types";

export interface TrafficRoutingAnalysis {
  trafficProxy: {
    label: string;
    isProxied: boolean;
    badgeStyle: string;
  };
  infraType: {
    label: string;
    isCloud: boolean;
    badgeStyle: string;
  };
}

type RoutingKind =
  "unknown" | "cloud-edge" | "on-premise-waf" | "cloud" | "on-premise";

const cdnVendors = [
  "akamai",
  "cloudflare",
  "fastly",
  "incapsula",
  "imperva",
  "cloudfront",
  "sucuri",
  "edgecast",
  "limelight",
];

function getProviderName(
  infra: NonNullable<HostDetailPayload["infra"]>,
): string {
  return (
    [infra.org, infra.asnOwner, infra.asname].find(
      (value) => value !== null && value.trim() !== "",
    ) ?? "Unknown Provider"
  );
}

function hasKnownCdnVendor(
  infra: NonNullable<HostDetailPayload["infra"]>,
): boolean {
  const infrastructureValues = [
    infra.asnOwner,
    infra.asname,
    infra.org,
    infra.reverse,
  ]
    .filter((value): value is string => value !== null)
    .map((value) => value.toLowerCase());

  return cdnVendors.some((vendor) =>
    infrastructureValues.some((value) => value.includes(vendor)),
  );
}

function getRoutingKind(
  infra: HostDetailPayload["infra"] | undefined,
  cdnFlag: number | undefined,
): RoutingKind {
  if (!infra) return "unknown";
  if (infra.isProxy || hasKnownCdnVendor(infra)) return "cloud-edge";

  const isHostingOrCloud = infra.hosting || infra.isCloud;
  if (cdnFlag === 1 && !isHostingOrCloud) return "on-premise-waf";
  if (isHostingOrCloud) return "cloud";
  return "on-premise";
}

function getTrafficProxy(
  kind: RoutingKind,
): TrafficRoutingAnalysis["trafficProxy"] {
  if (kind === "cloud-edge") {
    return {
      label: "🛡️ Cloud WAF / CDN Edge",
      isProxied: true,
      badgeStyle: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    };
  }

  if (kind === "on-premise-waf") {
    return {
      label: "🛡️ On-Premise WAF / Appliance",
      isProxied: false,
      badgeStyle: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    };
  }

  return {
    label: "Direct Routing",
    isProxied: false,
    badgeStyle: "bg-zinc-900 text-[#deff9a] border-zinc-800",
  };
}

function getInfrastructureType(
  kind: RoutingKind,
  providerName: string,
): TrafficRoutingAnalysis["infraType"] {
  if (kind === "unknown") {
    return {
      label: "Unknown Infrastructure",
      isCloud: false,
      badgeStyle: "bg-zinc-900 text-zinc-500 border-zinc-800",
    };
  }

  if (kind === "cloud-edge") {
    return {
      label: `Cloud CDN (${providerName})`,
      isCloud: true,
      badgeStyle: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    };
  }

  const isCloud = kind === "cloud";
  return {
    label: isCloud ? providerName : `On-Premise (${providerName})`,
    isCloud,
    badgeStyle: isCloud
      ? "bg-sky-500/10 text-sky-400 border-sky-500/20"
      : "bg-zinc-900 text-zinc-400 border-zinc-800",
  };
}

export default function resolveTrafficRouting(
  infra?: HostDetailPayload["infra"],
  cdnFlag?: number,
): TrafficRoutingAnalysis {
  const kind = getRoutingKind(infra, cdnFlag);
  const providerName = infra ? getProviderName(infra) : "Unknown Provider";

  return {
    trafficProxy: getTrafficProxy(kind),
    infraType: getInfrastructureType(kind, providerName),
  };
}
