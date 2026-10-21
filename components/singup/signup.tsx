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
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from '@/context/AuthContext';
import PrefetchLink from "../link/prefetchLink";
import { Terminal, Lock, KeyRound, ShieldAlert, Building2, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      tenantType: "company_internal",
      companyName: ""
    },
  });

  const tenantType = form.watch("tenantType");
  const isAuditor = tenantType === "mssp_auditor";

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

      {/* Glow Effect Trasero */}
      <div className="absolute w-96 h-96 bg-emerald-500/5 rounded-none blur-3xl pointer-events-none" />

      <Card className="relative z-10 w-full max-w-md border-zinc-800 bg-black text-white rounded-none shadow-[0_0_30px_rgba(0,0,0,0.9)]">

        <CardHeader className="space-y-2 pt-6">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <CardTitle className="text-lg font-bold uppercase tracking-wider text-white">
              SIGN UP
            </CardTitle>
          </div>
          <CardDescription className="text-xs text-zinc-500">
            &gt; Enter corporate credentials to register operator access.
          </CardDescription>
        </CardHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CardContent className="space-y-4">

              {/* Campo: EMAIL */}
              <FormField
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-emerald-500" />
                      // Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="operator@domain.com"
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
                          onChange={(event) => {
                            const checked = event.target.checked;
                            const newType = checked ? "mssp_auditor" : "company_internal";
                            field.onChange(newType);
                            if (checked) {
                              form.setValue("companyName", "");
                            }
                          }}
                          className="h-4 w-4 rounded-none border-zinc-700 bg-black text-emerald-500 focus:ring-emerald-500 focus:ring-offset-black accent-emerald-500 cursor-pointer"
                        />
                      </FormControl>
                      <FormLabel htmlFor="msspAuditor" className="text-xs text-zinc-300 uppercase tracking-wider cursor-pointer mb-0 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                        MSSP Auditor Role
                      </FormLabel>
                    </div>
                    <p className="text-[11px] text-zinc-500 font-mono">
                      &gt; Check to register as an external auditor. Otherwise, register your internal corporate entity.
                    </p>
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
            </CardContent>

            <CardFooter className="flex flex-col space-y-4 pt-2">
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold h-10 rounded-none uppercase tracking-wider text-xs transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] disabled:bg-zinc-800 disabled:text-zinc-600"
              >
                {loading ? "> PROVISIONING..." : "> CREATE_ACCOUNT _"}
              </Button>

              <div className="space-y-2 text-center font-mono">
                <CardDescription className="text-[11px] text-zinc-600">
                  <PrefetchLink
                    className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                    url="/terms"
                    name="By signing up, you agree to our Terms and Conditions."
                  />
                </CardDescription>
                <CardDescription className="text-xs text-zinc-600">
                  Already have an active account?{" "}
                  <PrefetchLink
                    className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                    url={"/login"}
                    name="[Login]"
                  />
                </CardDescription>
              </div>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}