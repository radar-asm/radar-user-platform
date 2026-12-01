import { z } from "zod";

const PositiveScanIdSchema = z.number().int().positive();

export const DeltaScanIdParamSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "Scan ID must be a positive integer")
  .transform(Number)
  .pipe(PositiveScanIdSchema);

export const DeltaHistoryItemSchema = z.object({
  id: PositiveScanIdSchema,
  createdAt: z.string().min(1),
  added: z.number().int().nonnegative(),
  removed: z.number().int().nonnegative(),
  mutated: z.number().int().nonnegative(),
});

export const DeltaHistoricResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(DeltaHistoryItemSchema),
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
export type DeltaDetailItem = z.infer<typeof DeltaDetailItemSchema>;
export type DeltaDetailsRequest = z.infer<typeof DeltaDetailsRequestSchema>;
