import { z } from "zod";

const EnvironmentSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url().optional(),
  RADAR_API_URL: z.url().optional(),
  NEXT_PUBLIC_CALENDLY_EMAIL: z.string().optional(),
  RADAR_DEMO_USER_EMAIL: z.string().optional(),
  RADAR_DEMO_USER_PASSWORD: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  NODE_ENV: z.enum(["development", "production", "test"]).optional(),
  VERCEL: z.string().optional(),
});

const runtimeEnv = {
  VERCEL: process.env["VERCEL"],
  NEXT_PUBLIC_API_URL: process.env["NEXT_PUBLIC_API_URL"],
  NEXT_PUBLIC_CALENDLY_EMAIL: process.env["NEXT_PUBLIC_CALENDLY_EMAIL"],
  RADAR_API_URL: process.env["RADAR_API_URL"],
  RADAR_DEMO_USER_EMAIL: process.env["RADAR_DEMO_USER_EMAIL"],
  RADAR_DEMO_USER_PASSWORD: process.env["RADAR_DEMO_USER_PASSWORD"],
  JWT_SECRET: process.env["JWT_SECRET"],
  NODE_ENV: process.env.NODE_ENV,
};

export const env = EnvironmentSchema.parse(runtimeEnv);
