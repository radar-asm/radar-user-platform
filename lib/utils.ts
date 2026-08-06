import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import * as z from "zod";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface InitialData {
  id: number;
  url: string;
  ipAddress: string;
  status: "Clean" | "Vulnerable" | "Scanning";
  ports: string;
  vulnerabilities: number;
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
    .email("Ingresa un correo electrónico válido")
    .min(5, "El correo es demasiado corto")
    .max(90, "El correo no puede superar los 50 caracteres")
    .refine(
      (val) => {
        const domain = val.split("@")[1];
        if (!domain) return false;
        return !PUBLIC_PROVIDERS.includes(domain.toLowerCase());
      },
      {
        message:
          "Se requiere un correo corporativo. Proveedores gratuitos no permitidos.",
      },
    ),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(32, "La contraseña no puede superar los 32 caracteres"),
});

export const AuthformSchema = z.object({
  email: z
    .string()
    .email("Ingresa un correo electrónico válido")
    .min(5, "El correo es demasiado corto")
    .max(90, "El correo no puede superar los 50 caracteres")
    .refine(
      (val) => {
        const domain = val.split("@")[1];
        if (!domain) return false;
        return !PUBLIC_PROVIDERS.includes(domain.toLowerCase());
      },
      {
        message:
          "Se requiere un correo corporativo. Proveedores gratuitos no permitidos.",
      },
    ),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(32, "La contraseña no puede superar los 32 caracteres"),
  tenantType: z.enum(["company_internal", "mssp_auditor"]),
  companyName: z.string().max(32, "El nombre no puede superar los 32 carateres"),
}).superRefine((data, ctx) => {
  if (data.tenantType === "company_internal" && !data.companyName?.trim()) {
    ctx.addIssue({
      path: ["companyName"],
      code: z.ZodIssueCode.custom,
      message: "El nombre de la compañía es requerido para clientes internos",
    });
  }
});
