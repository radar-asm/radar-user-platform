import { z } from "zod";
import type { VulnerabilityRecord } from "@/app/types";

// 1. ESQUEMA DE SEGURIDAD HTTP
export const SecurityHeadersSchema = z.object({
  hsts: z.boolean(),
  csp: z.boolean(),
  nosniff: z.boolean(),
  xfo: z.boolean(),
  "strict-transport-security": z.boolean(),
  "content-security-policy": z.boolean(),
  "x-frame-options": z.boolean(),
  "x-content-type-options": z.boolean(),
});

// 2. ESQUEMA DE INTELIGENCIA HTTP
export const HttpIntelSchema = z.object({
  protocol: z.number(),
  status: z.number(),
  security: SecurityHeadersSchema,
  server: z.string(),
  poweredBy: z.string().nullable(),
});

// 3. ESQUEMA DE PUERTOS ABIERTOS (NMAP)
export const OpenPortSchema = z.object({
  port: z.number(),
  protocol: z.number(),
  service: z.string().nullable(),
  version: z.string().nullable(),
  transport: z.number(),
});

// 4. ESQUEMA CORE DEL RADAR (Mastica los eventos del Orchestrator)
export const HostAssetSchema = z.object({
  id:z.number(),
  scanId: z.number(),
  host: z.string(),
  status: z.string(),
  ip: z.string().nullable().optional().transform((val) => val ?? "—"), 
  asn: z.string().nullable().optional(),
  asname: z.string().nullable().optional(),
  
  priority: z.number().nullable().optional().transform((val) => val ?? 0),
  webserver: z.string().nullable().optional(),
  
  total_stages_executed: z.number().nullable().optional().default(0),
  total_subdomains_found: z.number().nullable().optional().default(0),

  // Arrays robustos frente a los nulls iniciales del backend
  open_ports: z
    .array(OpenPortSchema)
    .nullable()
    .optional()
    .transform((val) => val ?? []),
  http_intel: z
    .array(HttpIntelSchema)
    .nullable()
    .optional()
    .transform((val) => val ?? []),
});

export type HostAsset = Omit<z.infer<typeof HostAssetSchema>, "vulnerabilities"> & { vulnerabilities: VulnerabilityRecord[] };

export const parseStreamHost = (value: unknown): HostAsset => {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid host event payload");
  }

  const payload = value as Record<string, unknown>;
  const rawIntel = payload.http_intel;
  const intelEntries = Array.isArray(rawIntel) ? rawIntel : rawIntel ? [rawIntel] : [];
  const httpIntel = intelEntries.map((entry) => {
    const intel = entry as Record<string, unknown>;
    const security = (intel.security ?? {}) as Record<string, unknown>;
    const securityValue = (...keys: string[]) => {
      const value = keys.map((key) => security[key]).find((item) => typeof item === "boolean");
      return value ?? false;
    };

    return {
      ...intel,
      protocol: typeof intel.protocol === "number" ? intel.protocol : null,
      status: typeof intel.status === "number" ? intel.status : 0,
      security: {
        hsts: securityValue("hsts", "strict-transport-security"),
        csp: securityValue("csp", "content-security-policy"),
        nosniff: securityValue("nosniff", "x-content-type-options"),
        xfo: securityValue("xfo", "x-frame-options"),
        "strict-transport-security": securityValue("strict-transport-security", "hsts"),
        "content-security-policy": securityValue("content-security-policy", "csp"),
        "x-frame-options": securityValue("x-frame-options", "xfo"),
        "x-content-type-options": securityValue("x-content-type-options", "nosniff"),
      },
      server: typeof intel.server === "string" ? intel.server : null,
      poweredBy: typeof intel.poweredBy === "string" ? intel.poweredBy : null,
    };
  });

  const host = payload.host ?? payload.target;
  const id = Number(payload.id);
  const scanId = Number(payload.scanId);

  return HostAssetSchema.parse({
    ...payload,
    id: Number.isFinite(id) ? id : 0,
    scanId: Number.isFinite(scanId) ? scanId : 0,
    host: typeof host === "string" ? host : "",
    status: typeof payload.status === "string" ? payload.status : "process",
    http_intel: httpIntel,
  });
};
