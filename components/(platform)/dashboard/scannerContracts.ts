import { z } from "zod";
import type {
  CurrentActiveScanResponseDTO,
  ScanFilterOptions,
  ScanPagination,
  ScanSummary,
} from "@/app/types";
import { ScanSummarySchema, parseStreamHost } from "./utils";
import type { HostAsset } from "./utils";

const PositiveIdSchema = z.number().int().positive();
const IsoDateSchema = z.iso.datetime({ offset: true });

// Backend scanner payloads may add fields; known fields stay validated and additive metadata is retained.
const HostIdentitySchema = z
  .object({
    id: PositiveIdSchema,
    scanId: PositiveIdSchema,
    host: z.string().min(1).optional(),
    target: z.string().min(1).optional(),
  })
  .loose()
  .refine((host) => Boolean(host.host ?? host.target), {
    error: "A scanner host must include host or target",
  });

export function parseScannerHost(value: unknown): HostAsset {
  HostIdentitySchema.parse(value);
  return parseStreamHost(value);
}

const ScanPaginationSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNext: z.boolean(),
  hasPrevious: z.boolean(),
}) satisfies z.ZodType<ScanPagination>;

const ScanIpGroupsDataSchema = z
  .object({
    scanId: PositiveIdSchema,
    ips: z.array(
      z.object({
        ip: z.string().min(1),
        subdomainCount: z.number().int().nonnegative(),
        asn: z.string().nullable(),
      }).loose(),
    ),
    pagination: ScanPaginationSchema,
  })
  .loose();

export type ScanIpGroup = z.infer<typeof ScanIpGroupsDataSchema>["ips"][number];


const ScanFilterOptionsSchema = z.object({
  httpStatus: z.array(z.number().int()),
  Ports: z.array(z.number().int()),
  ASN: z.array(z.string()),
  webTechStack: z.array(z.string()),
}) satisfies z.ZodType<ScanFilterOptions>;

export const InitialHostsSchema = z
  .object({
    scanId: z.number().int().nonnegative(),
    targetRoot: z.string(),
    previousAssetsCount: z.number().int().nonnegative(),
    hosts: z
      .array(z.unknown())
      .transform((hosts) => hosts.map(parseScannerHost)),
    summary: ScanSummarySchema.nullable().optional(),
    pagination: ScanPaginationSchema.optional(),
    filters: ScanFilterOptionsSchema.optional(),
  })
  .loose();

export const ScanResultsDataSchema = z
  .object({
    scanId: PositiveIdSchema,
    createdAt: IsoDateSchema,
    totalHosts: z.number().int().nonnegative(),
    summary: ScanSummarySchema.nullable(),
    filters: ScanFilterOptionsSchema,
    pagination: ScanPaginationSchema,
    hosts: z
      .array(z.unknown())
      .transform((hosts) => hosts.map(parseScannerHost)),
  })
  .loose();

export const LatestScanResponseSchema = ScanResultsDataSchema.extend({
  previousAssetsCount: z.number().int().nonnegative(),
}).loose();

export interface ParsedScanResponse {
  scanId?: number | undefined;
  previousAssetsCount: number;
  hosts: HostAsset[];
  summary: ScanSummary | null;
  pagination?: ScanPagination | undefined;
  filters?: ScanFilterOptions | undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getScanResponseData(value: unknown): unknown {
  return isRecord(value) && "data" in value ? value["data"] : value;
}

export function parseScanIpGroupsResponse(value: unknown) {
  return ScanIpGroupsDataSchema.parse(getScanResponseData(value));
}

export function parseScanResponse(value: unknown): ParsedScanResponse {
  const responseData = getScanResponseData(value);
  if (Array.isArray(responseData)) {
    return {
      previousAssetsCount: 0,
      hosts: responseData.map(parseScannerHost),
      summary: null,
    };
  }

  const initialHosts = InitialHostsSchema.safeParse(responseData);
  if (initialHosts.success) {
    return {
      scanId: initialHosts.data.scanId,
      previousAssetsCount: initialHosts.data.previousAssetsCount,
      hosts: initialHosts.data.hosts,
      summary: initialHosts.data.summary ?? null,
      ...(initialHosts.data.pagination
        ? { pagination: initialHosts.data.pagination }
        : {}),
      ...(initialHosts.data.filters
        ? { filters: initialHosts.data.filters }
        : {}),
    };
  }

  const scanResults = ScanResultsDataSchema.safeParse(responseData);
  if (scanResults.success) {
    return {
      scanId: scanResults.data.scanId,
      previousAssetsCount: 0,
      hosts: scanResults.data.hosts,
      summary: scanResults.data.summary,
      pagination: scanResults.data.pagination,
      filters: scanResults.data.filters,
    };
  }

  throw new Error("The scan response does not match the expected contract.");
}

export const ScanByIdResponseSchema = z
  .object({
    success: z.literal(true),
    data: ScanResultsDataSchema,
  })
  .loose();

export const CurrentActiveScanResponseSchema = z.object({
  success: z.literal(true),
  data: z
    .object({
      id: PositiveIdSchema,
      tenant_id: PositiveIdSchema,
      organization_id: PositiveIdSchema,
      status: z.literal("running"),
      created_at: IsoDateSchema,
      target_root: z.string().min(1),
      scanId: PositiveIdSchema,
      createdAt: IsoDateSchema,
      totalHosts: z.number().int().nonnegative(),
      summary: ScanSummarySchema.nullable(),
      filters: ScanFilterOptionsSchema,
      pagination: ScanPaginationSchema,
      hosts: z
        .array(z.unknown())
        .transform((hosts) => hosts.map(parseScannerHost)),
    })
    .loose()
    .nullable(),
}) satisfies z.ZodType<CurrentActiveScanResponseDTO>;

export const ScannerEventSchema = z
  .object({
    event: z.string().min(1),
    status: z.enum([
      "process",
      "processing",
      "success",
      "completed",
      "failed",
      "partial",
    ]),
    tenantId: PositiveIdSchema.optional(),
    userId: PositiveIdSchema.nullable().optional(),
    scanId: PositiveIdSchema.optional(),
    summary: ScanSummarySchema.optional(),
    payload: z.record(z.string(), z.unknown()),
  })
  .loose();

export const ScanStartedPayloadSchema = z
  .object({
    scanId: PositiveIdSchema,
    organizationId: PositiveIdSchema,
    targetRoot: z.string().min(1),
    status: z.literal("running"),
    createdAt: IsoDateSchema,
  })
  .loose();

export const StartScanRequestSchema = z.object({
  target: z.string().trim().min(1),
  isOsintMode: z.boolean(),
});

export const StartScanResponseSchema = z
  .object({
    status: z.literal("processing"),
    target: z.string().min(1),
    scanId: PositiveIdSchema,
    organizationId: PositiveIdSchema,
    scanStatus: z.literal("running"),
    createdAt: IsoDateSchema,
  })
  .loose();

export const StartScanErrorSchema = z
  .object({
    requiresVerification: z.boolean().optional(),
    error: z.string().optional(),
    message: z.string().optional(),
  })
  .loose();

export type ScannerEvent = z.infer<typeof ScannerEventSchema>;

export type ParsedScannerMessage =
  { kind: "connected" } | { kind: "event"; event: ScannerEvent };

function isConnectedMessage(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    "status" in value &&
    value.status === "connected"
  );
}

export function parseScannerSseMessage(data: string): ParsedScannerMessage {
  const rawMessage: unknown = JSON.parse(data);

  if (isConnectedMessage(rawMessage)) {
    return { kind: "connected" };
  }

  return {
    kind: "event",
    event: ScannerEventSchema.parse(rawMessage),
  };
}
