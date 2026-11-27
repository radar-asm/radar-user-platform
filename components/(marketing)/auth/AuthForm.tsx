"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { formSchema } from "@/lib/utils";
import { AuthErrorResponseSchema, LoginSessionResponseSchema } from "@/lib/auth/contracts";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import * as z from "zod";

import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import PrefetchLink from '@/components/ui/link/prefetchLink';
import { KeyRound, Lock, Mail, ShieldAlert } from "lucide-react";

export default function AuthForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [apiError, setApiError] = useState("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setApiError("");
    startTransition(async () => {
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

        const rawResponse: unknown = await res.json().catch(() => null);

        if (!res.ok) {
          const errorResponse = AuthErrorResponseSchema.safeParse(rawResponse);
          setApiError(
            errorResponse.success
              ? errorResponse.data.message || errorResponse.data.error || "Invalid credentials"
              : "The authentication service returned an invalid error response",
          );
          return;
        }

        const sessionResponse = LoginSessionResponseSchema.safeParse(rawResponse);
        if (!sessionResponse.success) {
          setApiError("The server response does not include valid session information");
          return;
        }

        router.push("/dashboard");
        router.refresh();
      } catch (e) {
        setApiError("Unable to connect to the server");
        console.error(e);
      }
    });
  }

  return (
    <div className="relative min-h-[calc(100vh-8rem)] w-full flex items-center justify-center p-4 bg-[#f2f4f7] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]">

      <Card className="relative z-10 w-full max-w-md border-slate-200/80 bg-white text-[#1a1f26] rounded-2xl shadow-xl shadow-slate-200/50 p-6 sm:p-8">

        <CardHeader className="space-y-3 pb-6 text-center">
          <div className="mx-auto size-12 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#2563eb] shadow-sm">
            <Lock className="size-5" />
          </div>
          <div>
            <CardTitle className="text-2xl font-extrabold tracking-tight text-[#1a1f26]">
              Sign in to RADAR
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed">
              Enter your corporate credentials to access your workspace.
            </CardDescription>
          </div>
        </CardHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CardContent className="space-y-4 p-0">

              <FormField
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-semibold text-[#1a1f26]">
                      Corporate Email
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                          <Mail className="size-4" />
                        </span>
                        <Input
                          placeholder="name@company.com"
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

              <FormField
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <FormItem className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-xs font-semibold text-[#1a1f26]">
                        Password
                      </FormLabel>
                      <PrefetchLink
                        url="/login"
                        name="Forgot password?"
                        className="text-xs text-[#2563eb] hover:underline font-medium"
                      />
                    </div>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                          <KeyRound className="size-4" />
                        </span>
                        <Input
                          placeholder="••••••••••••"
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

              {apiError && (
                <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 rounded-xl flex items-start gap-3">
                  <ShieldAlert className="size-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase block">Authentication Failed</span>
                    <span>{apiError}</span>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 p-0 pt-6 bg-transparent">
              <Button
                type="submit"
                disabled={isPending}
                className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-medium h-11 rounded-xl text-xs transition-all shadow-sm disabled:bg-slate-200 disabled:text-slate-400"
              >
                {isPending ? "Authenticating..." : "Sign In"}
              </Button>

              <div className="text-center text-xs text-[#73808c] font-sans w-full">
                Don&apos;t have an organization workspace yet?{" "}
                <PrefetchLink
                  className="text-[#2563eb] hover:text-blue-700 font-medium underline underline-offset-4 inline-block"
                  url={"/signup"}
                  name="Request Workspace Access"
                />
              </div>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}