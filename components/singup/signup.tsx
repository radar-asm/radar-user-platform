"use client";

import { Input } from "@/components/ui/input";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  FormControl,
  FormField,
  Form,
  FormItem,
  FormLabel,
} from "../ui/form";
import { AuthformSchema as formSchema } from "@/lib/utils";
import * as z from "zod";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from '@/context/AuthContext';
import PrefetchLink from "../link/prefetchLink";
import { Terminal, Lock, KeyRound, ShieldAlert, Building2, UserCheck, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// ==========================================
// COMPONENTE PLANO PARA LAS DESCRIPCIONES DE ROL
// ==========================================
interface RoleScopeInfoProps {
  title: string;
  badgeText: string;
  description: string;
  features: string[];
  warningText?: string;
}

function RoleScopeInfo({ title, badgeText, description, features, warningText }: RoleScopeInfoProps) {
  return (
    <div className="h-full flex flex-col justify-between space-y-4 font-mono text-xs">
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-emerald-400 font-bold uppercase">&gt; {title}</span>
          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/5 text-[10px] rounded-none">
            {badgeText}
          </Badge>
        </div>
        <p className="text-zinc-400 text-[11px] leading-relaxed">
          {description}
        </p>
      </div>

      <div className="space-y-3">
        <ul className="space-y-2 pt-3 border-t border-zinc-900 text-[11px] text-zinc-300">
          {features.map((feat, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className="size-3 text-emerald-500 shrink-0 mt-0.5" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
        {warningText && (
          <div className="text-amber-400/90 text-[10px] pt-3 flex items-start gap-1.5 border-t border-zinc-900">
            <ShieldAlert className="size-3 text-amber-500 shrink-0 mt-0.5" />
            <span>{warningText}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  // Lee la query de la URL al iniciar
  const urlType = searchParams.get("type");
  const initialTenantType = urlType === "analyst" ? "mssp_auditor" : "company_internal";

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
  const isAuditor = tenantType === "mssp_auditor";

  // Sincroniza el cambio del checkbox con la URL en tiempo real
  const handleTenantChange = (checked: boolean) => {
    const newType = checked ? "mssp_auditor" : "company_internal";
    form.setValue("tenantType", newType);
    if (checked) {
      form.setValue("companyName", "");
    }
    // Actualiza la query string sin recargar la página
    const queryParam = checked ? "analyst" : "enterprise";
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
          tenantType: values.tenantType,
          companyName: values.companyName
        })
      });
      const resData = await data.json().catch(() => null);

      if (resData?.status === "success") {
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

          const logindata = await res.json();
          if (!logindata.user || !logindata.token) {
            setError("The server response does not include valid session information");
            setLoading(false);
            return;
          }
          login(logindata.user, logindata.token);
          router.push("/dashboard");
          router.refresh();
        } catch (e) {
          setError("Unable to connect to the server");
          setLoading(false);
          console.error(e);
        }
      } else {
        setError(resData?.error || resData?.message || "Unable to register user");
      }
    } catch (e) {
      setError("Something went wrong");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full flex items-center justify-center p-4 bg-[#050505] bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] font-mono selection:bg-emerald-500 selection:text-black">
      <Card className="relative z-10 w-full max-w-3xl border-zinc-800 bg-black text-white rounded-none shadow-[0_0_30px_rgba(0,0,0,0.9)] grid grid-cols-1 md:grid-cols-2 overflow-hidden">

        {/* COLUMNA IZQUIERDA: FORMULARIO */}
        <div className="flex flex-col justify-between p-6 border-b md:border-b-0 md:border-r border-zinc-800">
          <div>
            <CardHeader className="space-y-2 p-0 pb-6">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-400" />
                <CardTitle className="text-lg font-bold uppercase tracking-wider text-white">
                  SIGN UP
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-zinc-500">
                &gt; Enter credentials to provision scope.
              </CardDescription>
            </CardHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                {/* Campo: EMAIL */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field, fieldState }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-emerald-500" />
                        // Email {isAuditor ? "(Any)" : "(@company.com)"}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={isAuditor ? "analyst@domain.com" : "security@company.com"}
                          type="email"
                          className="border-zinc-800 bg-zinc-950 text-white rounded-none font-mono text-xs focus-visible:ring-emerald-500 focus-visible:border-emerald-500 placeholder:text-zinc-700 h-10"
                          {...field}
                        />
                      </FormControl>
                      {fieldState.error && (
                        <p className="text-rose-500 text-[11px] font-mono pt-1">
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
                      <FormLabel className="text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                        <KeyRound className="w-3 h-3 text-emerald-500" />
                        // Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="••••••••••••"
                          type="password"
                          className="border-zinc-800 bg-zinc-950 text-white rounded-none font-mono text-xs focus-visible:ring-emerald-500 focus-visible:border-emerald-500 placeholder:text-zinc-700 h-10"
                          {...field}
                        />
                      </FormControl>
                      {fieldState.error && (
                        <p className="text-rose-500 text-[11px] font-mono pt-1">
                          &gt; ERROR: {fieldState.error.message}
                        </p>
                      )}
                    </FormItem>
                  )}
                />

                {/* Campo: TENANT TYPE (MSSP AUDITOR CHECKBOX) */}
                <FormField
                  control={form.control}
                  name="tenantType"
                  render={({ field }) => (
                    <FormItem className="space-y-2 pt-1">
                      <div className="flex items-center gap-3 border border-zinc-800 bg-zinc-950 p-3 rounded-none">
                        <FormControl>
                          <input
                            id="msspAuditor"
                            type="checkbox"
                            checked={field.value === "mssp_auditor"}
                            onChange={(event) => handleTenantChange(event.target.checked)}
                            className="h-4 w-4 rounded-none border-zinc-700 bg-black text-emerald-500 focus:ring-emerald-500 focus:ring-offset-black accent-emerald-500 cursor-pointer"
                          />
                        </FormControl>
                        <FormLabel htmlFor="msspAuditor" className="text-xs text-zinc-300 uppercase tracking-wider cursor-pointer mb-0 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                          MSSP Auditor Role
                        </FormLabel>
                      </div>
                    </FormItem>
                  )}
                />

                {/* Campo: COMPANY NAME (Condicional) */}
                {!isAuditor && (
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field, fieldState }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Building2 className="w-3 h-3 text-emerald-500" />
                          // Company Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="My Company Name SRL"
                            type="text"
                            className="border-zinc-800 bg-zinc-950 text-white rounded-none font-mono text-xs focus-visible:ring-emerald-500 focus-visible:border-emerald-500 placeholder:text-zinc-700 h-10"
                            {...field}
                          />
                        </FormControl>
                        {fieldState.error && (
                          <p className="text-rose-500 text-[11px] font-mono pt-1">
                            &gt; ERROR: {fieldState.error.message}
                          </p>
                        )}
                      </FormItem>
                    )}
                  />
                )}

                {/* API ERROR BOX */}
                {error && (
                  <div className="border border-rose-500/40 bg-rose-950/20 px-3 py-2 text-xs text-rose-400 font-mono flex items-start gap-2 rounded-none">
                    <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-rose-500 uppercase block">[PROVISIONING_FAILED]</span>
                      <span>{error}</span>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold h-10 rounded-none uppercase tracking-wider text-xs transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] disabled:bg-zinc-800 disabled:text-zinc-600 mt-2"
                >
                  {loading ? "> PROVISIONING..." : "> CREATE_ACCOUNT _"}
                </Button>
              </form>
            </Form>
          </div>

          <CardFooter className="p-0 pt-6 flex flex-col space-y-2 text-center font-mono bg-black">
            <CardDescription className="text-[11px] text-zinc-600">
              <PrefetchLink
                className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                url="/terms"
                name="By signing up, you agree to our Terms."
              />
            </CardDescription>
            <CardDescription className="text-xs text-zinc-600">
              Already have an account?{" "}
              <PrefetchLink
                className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                url={"/login"}
                name="[Login]"
              />
            </CardDescription>
          </CardFooter>
        </div>

        {/* COLUMNA DERECHA: PANEL DE INFORMACIÓN PLANO (OCUPA TODO EL ALTO) */}
        <div className="p-6 bg-black/60 flex flex-col justify-center">
          {isAuditor ? (
            <RoleScopeInfo
              title="ANALYST & AUDITOR"
              badgeText="ANY EMAIL"
              description="Optimized for security researchers, bounty hunters, and external auditors performing multi-target passive reconnaissance."
              features={[
                "Register with any email provider.",
                "Global passive subdomain & DNS enumeration.",
                "Multi-target workspace array."
              ]}
              warningText="Active probing (Nmap) restricted strictly to explicitly invited scopes."
            />
          ) : (
            <RoleScopeInfo
              title="ENTERPRISE ORG"
              badgeText="WORK EMAIL"
              description="Designed for internal SecOps teams managing corporate asset baselines and continuous perimeter surveillance."
              features={[
                "Requires official corporate email (@company.com).",
                "Automatic target scope derived from your domain.",
                "Continuous cronjobs & automated monitoring."
              ]}
              warningText="Nmap active scanning unlocked via Ownership Challenge."
            />
          )}
        </div>

      </Card>
    </div>
  );
}