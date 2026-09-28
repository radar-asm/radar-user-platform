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

const PUBLIC_PROVIDERS = [
  "yahoo.com",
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

export interface HttpStatusInfo {
  label: string;
  info: string;
}

export const HTTP_STATUS_DICTIONARY: Record<number, HttpStatusInfo> = {
  100: { label: "Continue", info: "Server received initial request headers; client should proceed to send the body." },
  101: { label: "Switching Protocols", info: "Target is upgrading connection protocol (e.g., HTTP to WebSocket)." },
  102: { label: "Processing", info: "Server is processing request but no response is available yet." },

  200: { label: "OK", info: "Target is live and publicly accessible." },
  201: { label: "Created", info: "Request succeeded and a new resource was created on the server." },
  202: { label: "Accepted", info: "Request accepted for processing, but execution is incomplete." },
  204: { label: "No Content", info: "Server processed request successfully but returned no body content." },

  301: { label: "Moved Permanently", info: "Resource permanently redirected (e.g., HTTP to HTTPS enforcement)." },
  302: { label: "Found", info: "Temporary redirect active; target forwards traffic to another URL." },
  303: { label: "See Other", info: "Redirects client to retrieve resource from a different URI using GET." },
  304: { label: "Not Modified", info: "Resource unchanged since last request; cached version used." },
  307: { label: "Temporary Redirect", info: "Temporary redirect preserving original HTTP method and body." },
  308: { label: "Permanent Redirect", info: "Permanent redirect preserving original HTTP method and body." },

  400: { label: "Bad Request", info: "Server cannot process request due to malformed syntax or client error." },
  401: { label: "Unauthorized", info: "Authentication required to access endpoint exposure." },
  403: { label: "Forbidden", info: "Access restricted by server policy, WAF, or IP access rules." },
  404: { label: "Not Found", info: "Endpoint inactive or missing. Check for potential Subdomain Takeover." },
  408: { label: "Request Timeout", info: "Server timed out waiting for the client HTTP request." },
  429: { label: "Too Many Requests", info: "Rate limiting active; server is throttling incoming traffic." },

  500: { label: "Internal Server Error", info: "Application error on target; may leak unhandled stack traces." },
  502: { label: "Bad Gateway", info: "Upstream proxy or server returned an invalid response." },
  503: { label: "Service Unavailable", info: "Target overloaded or down for maintenance." },
  504: { label: "Gateway Timeout", info: "Upstream server failed to respond within expected timeframe." },
};