import type { AttentionCve } from "@/components/(platform)/dashboard/middleDashboardPanel";
import type { CveInventoryItem } from "@/lib/organizations/cve-inventory-contracts";
import { cookies } from "next/headers";
import { loadCveInventory } from "./cve-inventory/data";

const MAX_ATTENTION_CVES = 3;
const CVE_ID_PATTERN = /^CVE-\d{4}-\d{4,}$/;

function toAttentionCve(item: CveInventoryItem): AttentionCve {
  return {
    vulnerability: {
      cve_id: item.cveId,
      severity: item.severity,
      score: item.score,
      description: item.description ?? "",
    },
    affectedLabel: `${String(item.affectedSubdomainsCount)} affected assets`,
  };
}

export async function loadAttentionRequiredCves(
  organizationId: number,
): Promise<AttentionCve[] | null> {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;

  const result = await loadCveInventory(
    organizationId,
    { page: 1, pageSize: MAX_ATTENTION_CVES },
    token,
  );
  if (result.kind !== "success") return null;

  return result.inventory.data
    .filter((item) => CVE_ID_PATTERN.test(item.cveId))
    .slice(0, MAX_ATTENTION_CVES)
    .map(toAttentionCve);
}
