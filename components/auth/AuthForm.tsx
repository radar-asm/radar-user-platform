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
import { formSchema } from "@/lib/utils";
import * as z from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import PrefetchLink from "../link/prefetchLink";
import { Terminal, Lock, KeyRound, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AuthForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { login } = useAuth();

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
    setLoading(true);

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

      const data = await res.json();

      if (!res.ok) {
        setApiError(data.message || "Invalid credentials");
        setLoading(false);
        return;
      }
      if (!data.user || !data.token) {
        setApiError("The server response does not include valid session information");
        setLoading(false);
        return;
      }
      login(data.user, data.token);
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setApiError("Unable to connect to the server");
      setLoading(false);
      console.error(e);
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full flex items-center justify-center p-4 bg-[#050505] bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] font-mono selection:bg-emerald-500 selection:text-black">

      {/* Glow Effect Trasero */}
      <div className="absolute w-96 h-96 bg-emerald-500/5 rounded-none blur-3xl pointer-events-none" />

      <Card className="relative z-10 w-full max-w-md border-zinc-800 bg-black text-white rounded-none shadow-[0_0_30px_rgba(0,0,0,0.9)]">

        {/* Barra Superior estilo Consola */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5 bg-zinc-950">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5 items-center">
              <div className="w-2 h-2 rounded-none bg-red-500/80" />
              <div className="w-2 h-2 rounded-none bg-yellow-500/80" />
              <div className="w-2 h-2 rounded-none bg-emerald-500/80" />
            </div>
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest ml-2">
              AUTH_GATEWAY // SECURE_PORTAL
            </span>
          </div>
          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/5 text-[9px] rounded-none px-1.5 py-0">
            TLS_1.3
          </Badge>
        </div>

        <CardHeader className="space-y-2 pt-6">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <CardTitle className="text-lg font-bold uppercase tracking-wider text-white">
              System Access
            </CardTitle>
          </div>
          <CardDescription className="text-xs text-zinc-500">
            &gt; Enter corporate credentials to initiate operator session.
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
                      // User_Identity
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
                      // Access_Key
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

              {/* API ERROR BOX */}
              {apiError && (
                <div className="border border-rose-500/40 bg-rose-950/20 px-3 py-2 text-xs text-rose-400 font-mono flex items-start gap-2 rounded-none">
                  <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-rose-500 uppercase block">[AUTH_FAILED]</span>
                    <span>{apiError}</span>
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
                {loading ? "> AUTHENTICATING..." : "> INITIALIZE_SESSION _"}
              </Button>

              <CardDescription className="text-center text-xs text-zinc-600 font-mono">
                No identity established?{" "}
                <PrefetchLink
                  className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                  url={"/signup"}
                  name="[Request Access]"
                />
              </CardDescription>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}