import {
  ChangeType,
  type AnalysisEvidence,
  type HostDetailPayload,
  type TargetData,
} from "@/app/types";
import { z } from "zod";

const AnalysisEvidenceSchema = z.object({
  dns: z.boolean(),
  asn: z.boolean(),
  http: z.boolean(),
  whois: z.boolean(),
  nmap: z.boolean(),
  whatweb: z.boolean(),
}) satisfies z.ZodType<AnalysisEvidence>;

const VulnerabilitySchema = z.object({
  cve_id: z.string(),
  severity: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"]),
  score: z.number().nullable(),
  description: z.string(),
});

const TargetDataSchema = z
  .object({
    id: z.number(),
    host: z.string(),
    ip: z.string(),
    title: z.string().nullable(),
    statusCode: z.number().nullable(),
    webserver: z.string().nullable(),
    appStatus: z.number(),
    priority: z.number(),
    cdn: z.number(),
    rootDomain: z.string(),
    hsts: z.boolean(),
    csp: z.boolean(),
    xfo: z.boolean(),
    nosniff: z.boolean(),
    analysis_phase: z.union([z.literal(2), z.literal(3)]).optional(),
    analysis_state: z.enum(["partial", "complete", "failed"]).optional(),
    analysis_confidence: z.enum(["low", "medium", "high"]).optional(),
    evidence: AnalysisEvidenceSchema.optional(),
    vulnerabilities: z.array(VulnerabilitySchema).optional(),
  })
  .transform(
    ({
      analysis_phase,
      analysis_state,
      analysis_confidence,
      evidence,
      vulnerabilities,
      ...target
    }) => ({
      ...target,
      ...(analysis_phase !== undefined ? { analysis_phase } : {}),
      ...(analysis_state !== undefined ? { analysis_state } : {}),
      ...(analysis_confidence !== undefined ? { analysis_confidence } : {}),
      ...(evidence !== undefined ? { evidence } : {}),
      ...(vulnerabilities !== undefined ? { vulnerabilities } : {}),
    }),
  ) satisfies z.ZodType<TargetData>;

const WhoisSchema = z
  .object({
    registrar: z.string().nullable(),
    creationDate: z.string().nullable(),
    expirationDate: z.string().nullable(),
    nameServers: z.array(z.string()),
    status: z.array(z.string()).optional(),
    emails: z.union([z.string(), z.array(z.string())]).nullable(),
    raw: z.string(),
  })
  .transform(({ status, ...whois }) => ({
    ...whois,
    ...(status !== undefined ? { status } : {}),
  }));

const HostDetailPayloadSchema = z.object({
  target: TargetDataSchema,
  ports: z.array(
    z.object({
      port: z.number(),
      service: z.string().nullable(),
      protocol: z.number(),
      version: z.string().nullable(),
      transport: z.number(),
    }),
  ),
  httpStack: z.array(
    z.object({
      name: z.string(),
      version: z.string().nullable(),
    }),
  ),
  infra: z
    .object({
      asn: z.string().nullable(),
      asnOwner: z.string().nullable(),
      org: z.string().nullable(),
      country: z.string().nullable(),
      asname: z.string().nullable(),
      region: z.string().nullable(),
      hosting: z.boolean().nullable(),
      isCloud: z.boolean().nullable(),
      isProxy: z.boolean().nullable(),
      reverse: z.string().nullable(),
      lastUpdated: z.string().nullable(),
      scope: z.string().nullable(),
    })
    .nullable(),
  whois: WhoisSchema.nullable(),
  recentChanges: z.array(
    z.object({
      changeType: z.union([
        z.literal(ChangeType.ADDED),
        z.literal(ChangeType.REMOVED),
        z.literal(ChangeType.MUTATION),
      ]),
      fieldChanged: z.string().nullable(),
      oldValue: z.string().nullable(),
      newValue: z.string().nullable(),
      createdAt: z.string(),
    }),
  ),
  sharedInfra: z.array(
    z.object({
      host: z.string(),
      relation: z.string(),
      dataSource: z.string(),
    }),
  ),
  proximityNotice: z.string().nullable(),
}) satisfies z.ZodType<HostDetailPayload>;

const HostDetailResponseSchema = z.object({
  success: z.boolean().optional(),
  data: z.unknown(),
});

export function parseHostDetailResponse(
  value: unknown,
): HostDetailPayload | null {
  const response = HostDetailResponseSchema.parse(value);
  if (response.success === true && response.data === null) return null;
  return HostDetailPayloadSchema.parse(response.data);
}
