import type {
  HttpIntel,
  OpenPort,
  ScanSummary,
  VulnerabilityRecord
} from "@/app/types";
import { z } from "zod";

const NumericIdSchema = z.union([z.number(), z.bigint()]);

export const ScanSummarySchema = z.object({
  globalRiskScore: z.enum(["HIGH", "SAFE"]),
  totalAssets: z.number().int().nonnegative(),
  criticalHosts: z.number().int().nonnegative(),
  totalVulnerabilities: z.number().int().nonnegative(),
  verifiedServers: z.number().int().nonnegative(),
}) satisfies z.ZodType<ScanSummary>;

export const SecurityHeadersSchema = z.object({
  hsts: z.boolean().nullable(),
  csp: z.boolean().nullable(),
  xfo: z.boolean().nullable(),
  nosniff: z.boolean().nullable(),
  "strict-transport-security": z.boolean().nullable().optional(),
  "content-security-policy": z.boolean().nullable().optional(),
  "x-frame-options": z.boolean().nullable().optional(),
  "x-content-type-options": z.boolean().nullable().optional(),
});

export const HttpIntelSchema = z.object({
  protocol: z.number().nullable(),
  status: z.number(),
  security: SecurityHeadersSchema,
  server: z.string().nullable(),
  poweredBy: z.string().nullable(),
  cookies: z.boolean().nullable().optional(),
  attempts: z.array(z.object({
    method: z.string(),
    header: z.string().nullable(),
    status: z.number(),
    size: z.number(),
    size_complete: z.boolean().optional(),
    error: z.string().optional(),
    timestamp: z.union([z.string(), z.date()]),
  })).optional().default([]),
  headers: z.record(z.string(), z.string()).optional(),
  error: z.string().nullable().optional(),
});

export const OpenPortSchema = z.object({
  port: z.number(),
  service: z.string().nullable(),
  protocol: z.number(),
  version: z.string().nullable(),
  transport: z.number(),
}) satisfies z.ZodType<OpenPort>;

const VulnerabilityRecordSchema = z.object({
  cve_id: z.string(),
  severity: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"]),
  score: z.number().nullable(),
  description: z.string(),
});

const AnalysisEvidenceSchema = z.object({
  dns: z.boolean(),
  asn: z.boolean(),
  http: z.boolean(),
  whois: z.boolean(),
  nmap: z.boolean(),
  whatweb: z.boolean(),
});

export const HostAssetSchema = z.object({
  id: NumericIdSchema,
  scanId: NumericIdSchema,
  host: z.string(),
  status: z.string(),
  ip: z.string().nullable().optional().transform((value) => value ?? "—"),
  asn: z.string().nullable().optional(),
  asname: z.string().nullable().optional(),
  priority: z.number().nullable().optional().transform((value) => value ?? 0),
  webserver: z.string().nullable().optional(),
  total_stages_executed: z.number().nullish().transform((value) => value ?? 0),
  total_subdomains_found: z.number().nullish().transform((value) => value ?? 0),
  open_ports: z.array(OpenPortSchema).nullable().optional().transform((value) => value ?? []),
  http_intel: z.union([HttpIntelSchema, z.array(HttpIntelSchema)]).nullable().optional().transform((value) => value ?? []),
  http_stack: z.array(z.object({ name: z.string(), version: z.string().nullable() })).optional().default([]),
  vulnerabilities: z.array(VulnerabilityRecordSchema).optional().default([]),
  infra_status: z.number().nullable().optional(),
  app_status: z.union([z.literal(0), z.literal(1)]).optional(),
  analysis_phase: z.union([z.literal(2), z.literal(3)]).optional(),
  analysis_state: z.enum(["partial", "complete", "failed"]).optional(),
  analysis_confidence: z.enum(["low", "medium", "high"]).optional(),
  evidence: AnalysisEvidenceSchema.optional(),
}).passthrough();


function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export type HostAsset = Omit<z.infer<typeof HostAssetSchema>, "vulnerabilities" | "http_intel"> & {
  vulnerabilities: VulnerabilityRecord[];
  http_intel: HttpIntel | HttpIntel[] | [];
};
function toNumericId(raw: unknown): number | bigint {
  if (typeof raw === "bigint") return raw;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  if (typeof raw === "string" && raw.trim() !== "") {
    const asNum = Number(raw);
    if (Number.isSafeInteger(asNum)) return asNum;
    try {
      return BigInt(raw);
    } catch {
      return 0;
    }
  }
  return 0;
}

export const parseStreamHost = (value: unknown): HostAsset => {
  if (!isRecord(value)) {
    throw new Error("Invalid host event payload");
  }

  const rawIntel = value.http_intel;
  const intelEntries = Array.isArray(rawIntel) ? rawIntel : rawIntel ? [rawIntel] : [];
  const httpIntel: HttpIntel[] = intelEntries.map((entry) => {
    const intel = isRecord(entry) ? entry : {};
    const security = isRecord(intel.security) ? intel.security : {};
    const securityValue = (...keys: string[]): boolean | null => {
      const candidate = keys
        .map((key) => security[key])
        .find((item) => typeof item === "boolean" || item === null);
      return typeof candidate === "boolean" || candidate === null ? candidate : null;
    };

    return {
      protocol: typeof intel.protocol === "number" ? intel.protocol : null,
      status: typeof intel.status === "number" ? intel.status : 0,
      security: {
        hsts: securityValue("hsts", "strict-transport-security"),
        csp: securityValue("csp", "content-security-policy"),
        xfo: securityValue("xfo", "x-frame-options"),
        nosniff: securityValue("nosniff", "x-content-type-options"),
      },
      total_stages_executed: typeof value.total_stages_executed === "number" ? value.total_stages_executed : 0,
      total_subdomains_found: typeof value.total_subdomains_found === "number" ? value.total_subdomains_found : 0,
      server: typeof intel.server === "string" ? intel.server : null,
      poweredBy: typeof intel.poweredBy === "string" ? intel.poweredBy : null,
      cookies: typeof intel.cookies === "boolean" ? intel.cookies : null,
      attempts: Array.isArray(intel.attempts) ? (intel.attempts as HttpIntel["attempts"]) : [],
    };
  });

  const host = value.host ?? value.target;

  const parsed = HostAssetSchema.parse({
    ...value,
    id: toNumericId(value.id),
    scanId: toNumericId(value.scanId),
    host: typeof host === "string" ? host : "",
    status: typeof value.status === "string" ? value.status : "process",
    http_intel: Array.isArray(rawIntel) ? httpIntel : httpIntel[0] ?? [],
    vulnerabilities: Array.isArray(value.vulnerabilities) ? value.vulnerabilities : [],
  });

  return {
    ...parsed,
    http_intel: Array.isArray(rawIntel) ? httpIntel : httpIntel[0] ?? [],
  };
};