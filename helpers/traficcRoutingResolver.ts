// @/helpers/traficcRoutingResolver.ts
import { HostDetailPayload } from '@/app/types';

export interface TrafficRoutingAnalysis {
  // Estado para la badge de Traffic Proxy / WAF
  trafficProxy: {
    label: string;
    isProxied: boolean;
    badgeStyle: string;
  };
  // Estado para la badge de Infrastructure Type
  infraType: {
    label: string;
    isCloud: boolean;
    badgeStyle: string;
  };
}

export default function resolveTrafficRouting(
  infra?: HostDetailPayload["infra"], 
  cdnFlag?: number
): TrafficRoutingAnalysis {
  const providerName = infra?.org || infra?.asnOwner || infra?.asname || "Unknown Provider";

  // Default fallback si no hay datos de infraestructura
  if (!infra) {
    return {
      trafficProxy: {
        label: "Direct Routing",
        isProxied: false,
        badgeStyle: "bg-zinc-900 text-[#deff9a] border-zinc-800",
      },
      infraType: {
        label: "Unknown Infrastructure",
        isCloud: false,
        badgeStyle: "bg-zinc-900 text-zinc-500 border-zinc-800",
      },
    };
  }

  const cdnVendors = [
    "akamai", "cloudflare", "fastly", "incapsula", 
    "imperva", "cloudfront", "sucuri", "edgecast", "limelight"
  ];

  const asnOwner = (infra.asnOwner || "").toLowerCase();
  const asName = (infra.asname || "").toLowerCase();
  const org = (infra.org || "").toLowerCase();
  const reverseDns = (infra.reverse || "").toLowerCase();

  // Es un proveedor CDN/Edge conocido por BGP o PTR
  const isCdnVendor = cdnVendors.some(
    (v) => asnOwner.includes(v) || asName.includes(v) || org.includes(v) || reverseDns.includes(v)
  );

  // La IP es de Data Center / Hosting según la API
  const isHostingOrCloud = Boolean(infra.hosting || infra.isCloud);

  // 1. CASO: WAF / PROXY EN LA NUBE (Cloud CDN Edge)
  // Ej: IP de Cloudflare/Akamai directa (isCdnVendor || isProxy)
  if (isCdnVendor || infra.isProxy) {
    return {
      trafficProxy: {
        label: "🛡️ Cloud WAF / CDN Edge",
        isProxied: true,
        badgeStyle: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      },
      infraType: {
        label: `Cloud CDN (${providerName})`,
        isCloud: true,
        badgeStyle: "bg-sky-500/10 text-sky-400 border-sky-500/20",
      },
    };
  }

  // 2. CASO: WAF ON-PREMISE / APPLIANCE
  // Ej: Caso Santander. cdnFlag viene en 1 (por headers/behavior), PERO hosting es false y la IP es del banco
  if (cdnFlag === 1 && !isHostingOrCloud) {
    return {
      trafficProxy: {
        label: "🛡️ On-Premise WAF / Appliance",
        isProxied: false,
        badgeStyle: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      },
      infraType: {
        label: `On-Premise (${providerName})`,
        isCloud: false,
        badgeStyle: "bg-zinc-900 text-zinc-400 border-zinc-800",
      },
    };
  }

  // 3. CASO: CLOUD DIRECTO (Sin CDN intermediario)
  // Ej: Linode, AWS EC2, DigitalOcean directo a la IP pública
  if (isHostingOrCloud) {
    return {
      trafficProxy: {
        label: "Direct Routing",
        isProxied: false,
        badgeStyle: "bg-zinc-900 text-[#deff9a] border-zinc-800",
      },
      infraType: {
        label: providerName,
        isCloud: true,
        badgeStyle: "bg-sky-500/10 text-sky-400 border-sky-500/20",
      },
    };
  }

  // 4. CASO: ON-PREMISE DIRECTO (Sin WAF ni Cloud)
  return {
    trafficProxy: {
      label: "Direct Routing",
      isProxied: false,
      badgeStyle: "bg-zinc-900 text-[#deff9a] border-zinc-800",
    },
    infraType: {
      label: `On-Premise (${providerName})`,
      isCloud: false,
      badgeStyle: "bg-zinc-900 text-zinc-400 border-zinc-800",
    },
  };
}