import { env as runtimeEnv } from "node:process";
import { z } from "zod";

const EnvironmentSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url().optional(),
  NEXT_PUBLIC_CALENDLY_EMAIL: z.string().optional(),
  RADAR_DEMO_USER_EMAIL: z.string().optional(),
  RADAR_DEMO_USER_PASSWORD: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  NODE_ENV: z.enum(["development", "production", "test"]).optional(),
});

export const env = EnvironmentSchema.parse(runtimeEnv);
