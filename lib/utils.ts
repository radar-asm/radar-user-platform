import { InitialData } from '@/app/types';
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import * as z from "zod";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


export const initialData: InitialData[] = [
  {
    id: 1,
    url: "api.empresa.com",
    ipAddress: "192.168.1.45",
    status: "Clean" as const,
    ports: "80, 443",
    vulnerabilities: 0,
  },
  {
    id: 2,
    url: "staging.empresa.com",
    ipAddress: "192.168.1.99",
    status: "Vulnerable" as const,
    ports: "22, 8080, 27017",
    vulnerabilities: 2,
  },
  {
    id: 3,
    url: "dev.empresa.com",
    ipAddress: "192.168.2.11",
    status: "Scanning" as const,
    ports: "80, 443, 9000",
    vulnerabilities: 0,
  },
  {
    id: 4,
    url: "api.empresa.com",
    ipAddress: "192.168.1.45",
    status: "Clean" as const,
    ports: "80, 443",
    vulnerabilities: 0,
  },
  {
    id: 5,
    url: "staging.empresa.com",
    ipAddress: "192.168.1.99",
    status: "Vulnerable" as const,
    ports: "22, 8080, 27017",
    vulnerabilities: 2,
  },
  {
    id: 6,
    url: "dev.empresa.com",
    ipAddress: "192.168.2.11",
    status: "Scanning" as const,
    ports: "80, 443, 9000",
    vulnerabilities: 0,
  },
];

// Proveedores públicos prohibidos para el SaaS B2B
const PUBLIC_PROVIDERS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
];

export const formSchema = z.object({
  email: z
    .string()
    .email("Enter a valid email address")
    .min(5, "Email is too short")
    .max(90, "Email cannot exceed 90 characters")
    .refine(
      (val) => {
        const domain = val.split("@")[1];
        if (!domain) return false;
        return !PUBLIC_PROVIDERS.includes(domain.toLowerCase());
      },
      {
        message:
          "A corporate email address is required. Free email providers are not allowed.",
      },
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(32, "Password cannot exceed 32 characters"),
});

export const AuthformSchema = z.object({
  email: z
    .string()
    .email("Enter a valid email address")
    .min(5, "Email is too short")
    .max(90, "Email cannot exceed 90 characters")
    .refine(
      (val) => {
        const domain = val.split("@")[1];
        if (!domain) return false;
        return !PUBLIC_PROVIDERS.includes(domain.toLowerCase());
      },
      {
        message:
          "A corporate email address is required. Free email providers are not allowed.",
      },
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(32, "Password cannot exceed 32 characters"),
  tenantType: z.enum(["company_internal", "mssp_auditor"]),
  companyName: z.string().max(32, "Name cannot exceed 32 characters"),
}).superRefine((data, ctx) => {
  if (data.tenantType === "company_internal" && !data.companyName?.trim()) {
    ctx.addIssue({
      path: ["companyName"],
      code: z.ZodIssueCode.custom,
      message: "Company name is required for internal customers",
    });
  }
});
