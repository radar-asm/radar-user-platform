"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TENANT_TYPES } from '@/helpers/dictionary';
import { AuthformSchema as formSchema } from "@/lib/utils";
import { AuthErrorResponseSchema, LoginSessionResponseSchema, SignupSuccessResponseSchema } from "@/lib/auth/contracts";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Check, KeyRound, Mail, ShieldAlert, UserCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "../../ui/form";
import PrefetchLink from "../../ui/link/prefetchLink";

interface RoleScopeInfoProps {
  title: string;
  badgeText: string;
  description: string;
  features: string[];
  warningText?: string;
}

function RoleScopeInfo({ title, badgeText, description, features, warningText }: RoleScopeInfoProps) {
  return (
    <div className="h-full flex flex-col justify-between space-y-6 font-sans">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200/80 px-3 py-1 rounded-full text-xs font-medium">
          <UserCheck className="size-3.5" />
          <span>{badgeText}</span>
        </div>
        <h3 className="text-xl font-extrabold text-[#1a1f26] tracking-tight">{title}</h3>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        <ul className="space-y-3 pt-4 border-t border-slate-100 text-xs text-slate-700">
          {features.map((feat, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
        {warningText && (
          <div className="bg-amber-50/80 border border-amber-200 text-amber-900 text-xs p-4 rounded-2xl flex items-start gap-3 mt-4">
            <div className="p-1.5 rounded-xl bg-amber-100 text-amber-700 shrink-0 mt-0.5">
              <ShieldAlert className="size-4" />
            </div>
            <div>
              <strong className="font-bold block text-amber-950 mb-0.5">Authorization Policy:</strong>
              <span>{warningText}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const urlType = searchParams.get("type");
  const initialTenantType = urlType === "analyst" ? TENANT_TYPES.MSSP_AUDITOR : TENANT_TYPES.COMPANY_INTERNAL;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      tenantType: initialTenantType,
      companyName: ""
    },
  });

  const tenantType = form.watch("tenantType");
  const isAuditor = tenantType === TENANT_TYPES.MSSP_AUDITOR;

  const handleTenantChange = (newType: string) => {
    const isAuditorsMode = newType === TENANT_TYPES.MSSP_AUDITOR;
    form.setValue("tenantType", newType as "company_internal" | "mssp_auditor");

    if (isAuditorsMode) {
      form.setValue("companyName", "");
    }

    const queryParam = isAuditorsMode ? "analyst" : "enterprise";
    router.replace(`/signup?type=${queryParam}`, { scroll: false });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setError("");

    try {
      setLoading(true);
      const data = await fetch("/api/signup", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          tenantType: values.tenantType as "company_internal" | "mssp_auditor", // <-- Casteo explícito aquí
          companyName: values.companyName
        })
      });
      const rawSignupResponse: unknown = await data.json().catch(() => null);

      if (!data.ok) {
        const errorResponse = AuthErrorResponseSchema.safeParse(rawSignupResponse);
        setError(
          errorResponse.success
            ? errorResponse.data.error || errorResponse.data.message || "Unable to register user"
            : "The registration service returned an invalid error response",
        );
        return;
      }

      const signupResponse = SignupSuccessResponseSchema.safeParse(rawSignupResponse);
      if (!signupResponse.success) {
        setError("The registration service returned an invalid response");
        return;
      }

      try {
          const res = await fetch("/api/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: values.email,
              password: values.password,
            }),
          });

          const rawLoginResponse: unknown = await res.json().catch(() => null);
          const loginResponse = LoginSessionResponseSchema.safeParse(rawLoginResponse);
          if (!res.ok || !loginResponse.success) {
            const errorResponse = AuthErrorResponseSchema.safeParse(rawLoginResponse);
            setError(
              errorResponse.success
                ? errorResponse.data.error || errorResponse.data.message || "Unable to create a session"
                : "The server response does not include valid session information",
            );
            return;
          }
          router.push("/dashboard");
          router.refresh();
        } catch (e) {
          setError("Unable to connect to the server");
          setLoading(false);
          console.error(e);
        }
    } catch (e) {
      setError("Something went wrong");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="relative z-10 w-full max-w-5xl border-slate-200/80 bg-white text-[#1a1f26] rounded-2xl shadow-xl shadow-slate-200/50 grid grid-cols-1 lg:grid-cols-2 overflow-hidden p-0 gap-0 border">

      {/* COLUMNA IZQUIERDA: FORMULARIO */}
      <div className="flex flex-col justify-between p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-slate-100">
        <div>
          <CardHeader className="space-y-2 p-0 pb-6">
            <CardTitle className="text-2xl font-extrabold tracking-tight text-[#1a1f26]">
              Create your RADAR workspace
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Provision an attack surface monitoring environment tailored to your role.
            </CardDescription>
          </CardHeader>

          {/* SELECTOR TIPO DE TENANT (TABS INTERACTIVAS) */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200/60 mb-6 gap-1">
            <button
              type="button"
              onClick={() => handleTenantChange(TENANT_TYPES.COMPANY_INTERNAL)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${!isAuditor
                ? "bg-white text-[#1a1f26] shadow-sm border border-slate-200/60"
                : "text-slate-600 hover:text-[#1a1f26]"
                }`}
            >
              <Building2 className="size-4 text-blue-600" />
              <span>Enterprise Organization</span>
            </button>
            <button
              type="button"
              onClick={() => handleTenantChange(TENANT_TYPES.MSSP_AUDITOR)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${isAuditor
                ? "bg-white text-[#1a1f26] shadow-sm border border-slate-200/60"
                : "text-slate-600 hover:text-[#1a1f26]"
                }`}
            >
              <UserCheck className="size-4 text-blue-600" />
              <span>MSSP / External Auditor</span>
            </button>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

              {/* Campo: EMAIL */}
              <FormField
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-semibold text-[#1a1f26]">
                      {isAuditor ? "Work or Practice Email" : "Corporate Email (@company.com)"}
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                          <Mail className="size-4" />
                        </span>
                        <Input
                          placeholder={isAuditor ? "analyst@securityfirm.com" : "security@company.com"}
                          type="email"
                          className="pl-9 border-slate-300 bg-white text-[#1a1f26] rounded-xl text-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 h-11"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    {fieldState.error && (
                      <p className="text-rose-600 text-[11px] font-medium pt-1">
                        &gt; ERROR: {fieldState.error.message}
                      </p>
                    )}
                  </FormItem>
                )}
              />

              {/* Campo: PASSWORD */}
              <FormField
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-semibold text-[#1a1f26]">
                      Password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                          <KeyRound className="size-4" />
                        </span>
                        <Input
                          placeholder="Minimum 12 characters"
                          type="password"
                          className="pl-9 border-slate-300 bg-white text-[#1a1f26] rounded-xl text-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 h-11"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    {fieldState.error && (
                      <p className="text-rose-600 text-[11px] font-medium pt-1">
                        &gt; ERROR: {fieldState.error.message}
                      </p>
                    )}
                  </FormItem>
                )}
              />

              {/* Campo: COMPANY NAME (Condicional para Enterprise) */}
              {!isAuditor && (
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field, fieldState }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-xs font-semibold text-[#1a1f26]">
                        Organization / Company Name
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Building2 className="size-4" />
                          </span>
                          <Input
                            placeholder="Acme Financial Corp."
                            type="text"
                            className="pl-9 border-slate-300 bg-white text-[#1a1f26] rounded-xl text-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 h-11"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      {fieldState.error && (
                        <p className="text-rose-600 text-[11px] font-medium pt-1">
                          &gt; ERROR: {fieldState.error.message}
                        </p>
                      )}
                    </FormItem>
                  )}
                />
              )}

              {/* API ERROR BOX */}
              {error && (
                <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 rounded-xl flex items-start gap-3">
                  <ShieldAlert className="size-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase block">Provisioning Failed</span>
                    <span>{error}</span>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-medium h-11 rounded-xl text-xs transition-all shadow-sm disabled:bg-slate-200 disabled:text-slate-400 mt-2"
              >
                {loading ? "Provisioning Workspace..." : isAuditor ? "Create Auditor Workspace" : "Create Enterprise Workspace"}
              </Button>
            </form>
          </Form>
        </div>
        <CardFooter className="p-0 pt-6 flex flex-col space-y-2 text-center bg-transparent">
          <p className="text-xs text-[#73808c]">
            By creating an account, you agree to our{" "}
            <PrefetchLink
              className="text-[#2563eb] hover:text-blue-700 font-medium underline underline-offset-4 inline-block"
              url="/terms"
              name="Terms of Service & Authorization Policy."
            />
          </p>
          <p className="text-xs text-[#73808c]">
            Already have an account?{" "}
            <PrefetchLink
              className="text-[#2563eb] hover:text-blue-700 font-medium underline underline-offset-4 inline-block"
              url={"/login"}
              name="Sign In"
            />
          </p>
        </CardFooter>
      </div>

      {/* COLUMNA DERECHA: PANEL DE INFORMACIÓN */}
      <div className="p-8 sm:p-10 bg-slate-50/50 flex flex-col justify-center">
        {isAuditor ? (
          <RoleScopeInfo
            title="Multi-Workspace Advisory Suite"
            badgeText="Analyst & MSSP Auditor"
            description="Optimized for security consultants, managed security providers, and external auditors evaluating authorized client perimeters."
            features={[
              "Register with your consultancy or independent practice email.",
              "Non-intrusive passive subdomain, DNS, and TLS metadata enumeration.",
              "Multi-target workspace switcher for separated client engagements."
            ]}
            warningText="Active port and service probing is strictly restricted to scopes where explicit client authorization is verified."
          />
        ) : (
          <RoleScopeInfo
            title="Continuous Perimeter Governance"
            badgeText="Enterprise Organization"
            description="Designed for internal SecOps and engineering leadership maintaining continuous visibility over corporate digital assets."
            features={[
              "Requires official corporate email address to establish organizational ownership.",
              "Automatic baseline asset scope derived from your root corporate domain.",
              "Scheduled exposure monitoring and executive drift reports."
            ]}
            warningText="Active infrastructure probing is unlocked following DNS/HTTP domain ownership verification."
          />
        )}
      </div>

    </Card>
  );
}


function SignupFallback() {
  return (
    <div className="w-full max-w-5xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500 rounded-2xl shadow-sm">
      &gt; INITIALIZING_PROVISIONING_SCOPE...
    </div>
  );
}


export default function SignupForm() {
  return (
    <div className="relative min-h-[calc(100vh-8rem)] w-full flex items-center justify-center p-4 bg-[#f2f4f7] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]">
      <Suspense fallback={<SignupFallback />}>
        <SignupFormContent />
      </Suspense>
    </div>
  );
}