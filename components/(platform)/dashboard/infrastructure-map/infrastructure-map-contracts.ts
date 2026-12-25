import { z } from "zod";

const CountSchema = z.number().int().nonnegative();

export const InfrastructureMapResponseSchema = z.object({
  success: z.literal(true),
  organizationId: z.number().int().positive(),
  scanId: z.number().int().positive().nullable(),
  generatedAt: z.string().min(1),
  summary: z.object({
    totalHosts: CountSchema,
    totalIPs: CountSchema,
    totalCountries: CountSchema,
    totalRegions: CountSchema,
    totalASNs: CountSchema,
    totalProviders: CountSchema,
    totalServers: CountSchema,
    enrichedIPs: CountSchema,
    nonCloudIPs: CountSchema,
    cloudIPs: CountSchema,
    hostingIPs: CountSchema,
    proxyIPs: CountSchema,
    directIPs: CountSchema,
    unknownClassificationIPs: CountSchema,
  }),
  countries: z.array(
    z.object({
      country: z.string().min(1),
      totalIPs: CountSchema,
      totalHosts: CountSchema,
      totalASNs: CountSchema,
      totalProviders: CountSchema,
      totalServers: CountSchema,
      cloudIPs: CountSchema,
      hostingIPs: CountSchema,
      proxyIPs: CountSchema,
      directIPs: CountSchema,
      unknownClassificationIPs: CountSchema,
      hostsWithFindings: CountSchema,
    }),
  ),
  regions: z.array(
    z.object({
      country: z.string().min(1),
      region: z.string().min(1),
      totalIPs: CountSchema,
      totalHosts: CountSchema,
      asns: z.array(
        z.object({
          asn: z.string().min(1),
          asnOwner: z.string().nullable(),
          asname: z.string().nullable(),
          totalIPs: CountSchema,
        }),
      ),
    }),
  ),
  asns: z.array(
    z.object({
      asn: z.string().min(1),
      asnOwner: z.string().nullable(),
      asname: z.string().nullable(),
      totalIPs: CountSchema,
      totalHosts: CountSchema,
      countries: CountSchema,
      providers: z.array(z.string()),
      cloudIPs: CountSchema,
      hostingIPs: CountSchema,
      proxyIPs: CountSchema,
    }),
  ),
  servers: z.array(
    z.object({
      fingerprint: z.string().min(1),
      totalIPs: CountSchema,
      totalHosts: CountSchema,
      countries: CountSchema,
      asns: CountSchema,
    }),
  ),
  providers: z.array(
    z.object({
      provider: z.string().min(1),
      totalIPs: CountSchema,
      totalHosts: CountSchema,
      countries: CountSchema,
      asns: CountSchema,
    }),
  ),
  ipInventory: z.object({
    items: z.array(
      z.object({
        ip: z.string().min(1),
        asn: z.string().nullable(),
        asnOwner: z.string().nullable(),
        asname: z.string().nullable(),
        org: z.string().nullable(),
        reverse: z.string().nullable(),
        country: z.string().nullable(),
        region: z.string().nullable(),
        hosting: z.boolean().nullable(),
        isCloud: z.boolean().nullable(),
        isProxy: z.boolean().nullable(),
        isEnriched: z.boolean(),
        enrichedAt: z.string().nullable(),
        hostsTotal: CountSchema,
        servers: z.array(z.string()),
      }),
    ),
    pagination: z.object({
      page: CountSchema,
      pageSize: CountSchema,
      totalItems: CountSchema,
      totalPages: CountSchema,
      hasNext: z.boolean(),
      hasPrevious: z.boolean(),
    }),
  }),
});

export type InfrastructureMapResponse = z.infer<
  typeof InfrastructureMapResponseSchema
>;

export interface InfrastructureMapFilters {
  country: string;
  asn: string;
  server: string;
}

export interface InfrastructureMapQuery {
  organizationId: number;
  page: number;
  pageSize: number;
  filters: InfrastructureMapFilters;
  key: string;
}
