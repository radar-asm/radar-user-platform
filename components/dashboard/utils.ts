import { z } from "zod";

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

export type HostAsset = z.infer<typeof HostAssetSchema>;
