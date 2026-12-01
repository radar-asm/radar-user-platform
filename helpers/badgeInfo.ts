import type { HostAsset } from "@/components/(platform)/dashboard/utils";
import { HTTP_STATUS_DICTIONARY } from "@/lib/utils";

const cloudProviders = [
  "cloudflare",
  "akamai",
  "fastly",
  "aws",
  "amazon",
  "google",
  "gcp",
  "azure",
  "microsoft",
  "digitalocean",
  "linode",
  "ovh",
  "hetzner",
];

export const getHttpIntel = (item: HostAsset) => {
  const intel = Array.isArray(item.http_intel)
    ? item.http_intel[0]
    : item.http_intel;
  return intel ?? null;
};

export const getStatusText = (status?: number | null) => {
  if (!status)
    return { label: "No Response", info: "No HTTP response detected." };
  return (
    HTTP_STATUS_DICTIONARY[status] ?? {
      label: "Unknown",
      info: `Status code ${String(status)}`,
    }
  );
};

export const getCloudProvider = (item: HostAsset) => {
  const intel = getHttpIntel(item);
  const { webserver } = item;
  const haystack = [webserver, intel?.server, intel?.poweredBy]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  for (const provider of cloudProviders) {
    if (haystack.includes(provider)) {
      return provider.charAt(0).toUpperCase() + provider.slice(1);
    }
  }

  return null;
};

export const getWebTechBadges = (item: HostAsset) => {
  const intel = getHttpIntel(item);
  const items = new Set<string>();

  const { webserver } = item;
  if (typeof webserver === "string" && webserver.trim()) {
    items.add(webserver);
  }
  if (intel?.server) items.add(intel.server);
  if (intel?.poweredBy) items.add(intel.poweredBy);

  return Array.from(items).filter(Boolean);
};
