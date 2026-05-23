import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface InitialData{id:number,url:string,ipAddress:string,status:"Clean"|"Vulnerable"|"Scanning",ports:string,vulnerabilities:number}

export const initialData:InitialData[]=[
  { id: 1, url: "api.empresa.com", ipAddress: "192.168.1.45", status: "Clean" as const, ports: "80, 443", vulnerabilities: 0 },
  { id: 2, url: "staging.empresa.com", ipAddress: "192.168.1.99", status: "Vulnerable" as const, ports: "22, 8080, 27017", vulnerabilities: 2 },
  { id: 3, url: "dev.empresa.com", ipAddress: "192.168.2.11", status: "Scanning" as const, ports: "80, 443, 9000", vulnerabilities: 0 },
  { id: 4, url: "api.empresa.com", ipAddress: "192.168.1.45", status: "Clean" as const, ports: "80, 443", vulnerabilities: 0 },
  { id: 5, url: "staging.empresa.com", ipAddress: "192.168.1.99", status: "Vulnerable" as const, ports: "22, 8080, 27017", vulnerabilities: 2 },
  { id: 6, url: "dev.empresa.com", ipAddress: "192.168.2.11", status: "Scanning" as const, ports: "80, 443, 9000", vulnerabilities: 0 }
]
