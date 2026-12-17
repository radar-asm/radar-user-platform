import { z } from "zod";

const PositiveScanIdSchema = z.number().int().positive();

export const DeltaScanIdParamSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "Scan ID must be a positive integer")
  .transform(Number)
  .pipe(PositiveScanIdSchema);

export const DeltaHistoryPeriodSchema = z.enum([
  "week",
  "last_scan",
  "month",
  "year",
]);
export type DeltaHistoryPeriod = z.infer<typeof DeltaHistoryPeriodSchema>;

const CalendarYearSchema = z
  .string()
  .regex(/^\d{4}$/)
  .refine((value) => Number(value) >= 1900 && Number(value) <= 9998);

const CalendarMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
  .refine(
    (value) =>
      Number(value.slice(0, 4)) >= 1900 && Number(value.slice(0, 4)) <= 9998,
  );

export const DeltaHistoryQuerySchema = z.discriminatedUnion("period", [
  z.object({ period: z.literal("week") }).strict(),
  z.object({ period: z.literal("last_scan") }).strict(),
  z
    .object({
      period: z.literal("month"),
      month: CalendarMonthSchema,
    })
    .strict(),
  z
    .object({
      period: z.literal("year"),
      year: CalendarYearSchema,
    })
    .strict(),
]);

export const DeltaHistoryItemSchema = z.object({
  id: PositiveScanIdSchema,
  createdAt: z.string().min(1),
  added: z.number().int().nonnegative(),
  removed: z.number().int().nonnegative(),
  mutated: z.number().int().nonnegative(),
});

export const DeltaHistoryMetaSchema = z.object({
  period: DeltaHistoryPeriodSchema,
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
  scanId: PositiveScanIdSchema.nullable().optional(),
});

export const DeltaHistoricResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(DeltaHistoryItemSchema),
  meta: DeltaHistoryMetaSchema,
});

export const DeltaSummaryChangeSchema = z.object({
  category: z.string().min(1),
  label: z.string().min(1),
  count: z.number().int().nonnegative(),
  percentage: z.number().min(0).max(100),
});

export const DeltaInfrastructureSummarySchema = z.object({
  totalScans: z.number().int().nonnegative(),
  phase3Scans: z.number().int().nonnegative(),
  totalChanges: z.number().int().nonnegative(),
  topChanges: z.array(DeltaSummaryChangeSchema).max(10),
  otherChanges: z.number().int().nonnegative(),
  otherPercentage: z.number().min(0).max(100),
});

export const DeltaSummaryResponseSchema = z.object({
  success: z.literal(true),
  data: DeltaInfrastructureSummarySchema,
  meta: DeltaHistoryMetaSchema,
});

export const DeltaChangeTypeSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);

export const DeltaDetailItemSchema = z.object({
  host: z.string().min(1),
  changeType: DeltaChangeTypeSchema,
  field: z.string().nullable(),
  oldValue: z.string().nullable(),
  newValue: z.string().nullable(),
  createdAt: z.string().min(1),
});

export const DeltaDetailsResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(DeltaDetailItemSchema),
});

export const DeltaFiltersSchema = z
  .object({
    ports: z.array(z.number().int()).optional(),
    webservers: z.array(z.string().min(1)).optional(),
    has_security_flaws: z.boolean().optional(),
    missing_headers: z
      .array(z.enum(["hsts", "csp", "xfo", "nosniff"]))
      .optional(),
    infrastructure: z
      .object({
        isCloud: z.boolean().optional(),
        isProxy: z.boolean().optional(),
        countries: z.array(z.string().min(1)).optional(),
      })
      .optional(),
    app_status: z.array(z.number().int()).optional(),
  })
  .strict();

export const DeltaDetailsRequestSchema = z
  .object({
    currentScanId: PositiveScanIdSchema,
    previousScanId: PositiveScanIdSchema.optional(),
    filters: DeltaFiltersSchema.optional(),
  })
  .strict();

export type DeltaHistoryItem = z.infer<typeof DeltaHistoryItemSchema>;
export type DeltaHistoryMeta = z.infer<typeof DeltaHistoryMetaSchema>;
export type DeltaHistoryQuery = z.infer<typeof DeltaHistoryQuerySchema>;
export type DeltaInfrastructureSummary = z.infer<
  typeof DeltaInfrastructureSummarySchema
>;
export type DeltaDetailItem = z.infer<typeof DeltaDetailItemSchema>;
export type DeltaDetailsRequest = z.infer<typeof DeltaDetailsRequestSchema>;
