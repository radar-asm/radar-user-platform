import { z } from "zod";

const PaginationSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive().max(10),
  totalItems: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNext: z.boolean(),
  hasPrevious: z.boolean(),
});

export const ActionableFindingsResponseSchema = z.object({
  success: z.literal(true),
  organizationId: z.number().int().positive(),
  scanId: z.number().int().positive().nullable(),
  summary: z.object({
    exposedSubdomainsTotal: z.number().int().nonnegative(),
    exposedServicesTotal: z.number().int().nonnegative(),
    uniqueCvesTotal: z.number().int().nonnegative(),
    totalIps: z.number().int().nonnegative(),
    relevantChangesTotal: z.number().int().nonnegative(),
  }),
  exposedSubdomains: z
    .array(
      z.object({
        subdomainId: z.number().int().positive(),
        hostname: z.string().min(1),
        ports: z
          .array(
            z.object({
              port: z.number().int().min(1).max(65535),
              protocol: z.number().int().nullable(),
              service: z.string().nullable(),
              version: z.string().nullable(),
            }),
          )
          .max(10),
      }),
    )
    .max(10),
  exposedSubdomainsPagination: PaginationSchema,
  exposedPorts: z
    .array(
      z.object({
        port: z.number().int().min(1).max(65535),
        protocol: z.number().int().nullable(),
        service: z.string().nullable(),
        affectedSubdomains: z.number().int().nonnegative(),
      }),
    )
    .max(10),
  exposedPortsPagination: PaginationSchema,
  cves: z
    .array(
      z.object({
        cveId: z.string().min(1),
        severity: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"]),
        score: z.number().min(0).max(10).nullable(),
        affectedSubdomains: z.number().int().nonnegative(),
      }),
    )
    .max(3),
  ipDistribution: z
    .array(
      z.object({
        ip: z.string().min(1),
        subdomainsTotal: z.number().int().nonnegative(),
        subdomainsWithFindings: z.number().int().nonnegative(),
        delta: z.object({
          added: z.number().int().nonnegative(),
          removed: z.number().int().nonnegative(),
        }),
      }),
    )
    .max(10),
  ipDistributionPagination: PaginationSchema,
  changes: z
    .array(
      z.object({
        hostname: z.string().min(1),
        subdomainId: z.number().int().positive().nullable(),
        changeType: z.union([z.literal(1), z.literal(2), z.literal(3)]),
        field: z.string().nullable(),
        previousValue: z.string().nullable(),
        newValue: z.string().nullable(),
      }),
    )
    .max(10),
  changesPagination: PaginationSchema,
});

export type ActionableFindingsResponse = z.infer<
  typeof ActionableFindingsResponseSchema
>;
export type ActionablePagination = z.infer<typeof PaginationSchema>;
