import type {
  BypassAttempt,
  HttpIntel,
  OpenPort,
  ScanSummary,
  VulnerabilityRecord,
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

const HttpAttemptSchema = z
  .object({
    method: z.string(),
    header: z.string().nullable(),
    status: z.number(),
    size: z.number(),
    size_complete: z.boolean().optional(),
    error: z.string().optional(),
    timestamp: z.union([
      z.string(),
      z.date().transform((value) => value.toISOString()),
    ]),
  })
  .transform((attempt) => ({
    method: attempt.method,
    header: attempt.header,
    status: attempt.status,
    size: attempt.size,
    timestamp: attempt.timestamp,
    ...(attempt.size_complete !== undefined
      ? { size_complete: attempt.size_complete }
      : {}),
    ...(attempt.error !== undefined ? { error: attempt.error } : {}),
  })) satisfies z.ZodType<BypassAttempt>;

export const HttpIntelSchema = z.object({
  protocol: z.number().nullable(),
  status: z.number(),
  security: SecurityHeadersSchema,
  server: z.string().nullable(),
  poweredBy: z.string().nullable(),
  cookies: z.boolean().nullable().optional(),
  attempts: z.array(HttpAttemptSchema).optional().default([]),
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

// Host records can include additive backend metadata beyond the fields rendered by the dashboard.
export const HostAssetSchema = z
  .object({
    id: NumericIdSchema,
    scanId: NumericIdSchema,
    host: z.string(),
    status: z.string(),
    ip: z
      .string()
      .nullable()
      .optional()
      .transform((value) => value ?? "—"),
    asn: z.string().nullable().optional(),
    asname: z.string().nullable().optional(),
    priority: z
      .number()
      .nullable()
      .optional()
      .transform((value) => value ?? 0),
    webserver: z.string().nullable().optional(),
    total_stages_executed: z
      .number()
      .nullish()
      .transform((value) => value ?? 0),
    total_subdomains_found: z
      .number()
      .nullish()
      .transform((value) => value ?? 0),
    open_ports: z
      .array(OpenPortSchema)
      .nullable()
      .optional()
      .transform((value) => value ?? []),
    http_intel: z
      .union([HttpIntelSchema, z.array(HttpIntelSchema)])
      .nullable()
      .optional()
      .transform((value) => value ?? []),
    http_stack: z
      .array(z.object({ name: z.string(), version: z.string().nullable() }))
      .optional()
      .default([]),
    vulnerabilities: z.array(VulnerabilityRecordSchema).optional().default([]),
    infra_status: z.number().nullable().optional(),
    app_status: z.union([z.literal(0), z.literal(1)]).optional(),
    analysis_phase: z.union([z.literal(2), z.literal(3)]).optional(),
    analysis_state: z.enum(["partial", "complete", "failed"]).optional(),
    analysis_confidence: z.enum(["low", "medium", "high"]).optional(),
    evidence: AnalysisEvidenceSchema.optional(),
  })
  .loose();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type HostAssetSchemaOutput = z.output<typeof HostAssetSchema>;
type HostAssetKnownFields = {
  [
    Key in keyof HostAssetSchemaOutput as Key extends string
      ? string extends Key
        ? never
        : Key
      : never
  ]: HostAssetSchemaOutput[Key];
};

export type HostAsset = Omit<
  HostAssetKnownFields,
  "vulnerabilities" | "http_intel"
> & {
  vulnerabilities: VulnerabilityRecord[];
  http_intel: HttpIntel | HttpIntel[] | [];
} & Record<string, unknown>;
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

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function booleanOrNull(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function securityHeaderValue(
  security: Record<string, unknown>,
  ...keys: string[]
): boolean | null {
  for (const key of keys) {
    const value = security[key];
    if (typeof value === "boolean" || value === null) return value;
  }
  return null;
}

function parseHttpAttempts(value: unknown): HttpIntel["attempts"] {
  return Array.isArray(value) ? z.array(HttpAttemptSchema).parse(value) : [];
}

function getNormalizedHttpIntel(
  rawIntel: unknown,
  httpIntel: HttpIntel[],
): HttpIntel | HttpIntel[] | [] {
  return Array.isArray(rawIntel) ? httpIntel : (httpIntel[0] ?? []);
}

function getNormalizedVulnerabilities(
  value: Record<string, unknown>,
): unknown[] {
  const vulnerabilities = value["vulnerabilities"];
  return Array.isArray(vulnerabilities) ? vulnerabilities : [];
}

function getNormalizedHost(
  value: Record<string, unknown>,
  rawIntel: unknown,
  httpIntel: HttpIntel[],
): HostAsset {
  const host = value["host"] ?? value["target"];
  const normalizedHttpIntel = getNormalizedHttpIntel(rawIntel, httpIntel);

  const parsed = HostAssetSchema.parse({
    ...value,
    id: toNumericId(value["id"]),
    scanId: toNumericId(value["scanId"]),
    host: stringOrNull(host) ?? "",
    status: stringOrNull(value["status"]) ?? "process",
    http_intel: normalizedHttpIntel,
    vulnerabilities: getNormalizedVulnerabilities(value),
  });
  return { ...parsed, http_intel: normalizedHttpIntel };
}

function normalizeHttpIntel(entry: unknown): HttpIntel {
  const intel = isRecord(entry) ? entry : {};
  const security = isRecord(intel["security"]) ? intel["security"] : {};

  return {
    protocol: numberOrNull(intel["protocol"]),
    status: numberOrNull(intel["status"]) ?? 0,
    security: {
      hsts: securityHeaderValue(security, "hsts", "strict-transport-security"),
      csp: securityHeaderValue(security, "csp", "content-security-policy"),
      xfo: securityHeaderValue(security, "xfo", "x-frame-options"),
      nosniff: securityHeaderValue(
        security,
        "nosniff",
        "x-content-type-options",
      ),
    },
    server: stringOrNull(intel["server"]),
    poweredBy: stringOrNull(intel["poweredBy"]),
    cookies: booleanOrNull(intel["cookies"]),
    attempts: parseHttpAttempts(intel["attempts"]),
  };
}

export const parseStreamHost = (value: unknown): HostAsset => {
  if (!isRecord(value)) {
    throw new Error("Invalid host event payload");
  }

  const rawIntel = value["http_intel"];
  const intelEntries = Array.isArray(rawIntel)
    ? rawIntel
    : rawIntel
      ? [rawIntel]
      : [];
  const httpIntel = intelEntries.map(normalizeHttpIntel);
  return getNormalizedHost(value, rawIntel, httpIntel);
};
