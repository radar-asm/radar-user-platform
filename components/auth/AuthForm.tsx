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
  FormMessage,
} from "../ui/form";
import { formSchema } from "@/lib/utils";
import * as z from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from '@/context/AuthContext';
import PrefetchLink from '../link/prefetchLink';

export default function AuthForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { login } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit", // Revalida en el Submit para asegurar que Zod capture los errores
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
        setApiError(data.error || "Invalid credentials");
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
    <Card className="w-full max-w-md border-zinc-800 bg-zinc-950 text-white">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Login</CardTitle>
        <CardDescription className="text-zinc-400">
          Enter your corporate credentials to access your account.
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
                <FormItem className="space-y-1">
                  <FormLabel className="text-zinc-300">Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="tu@empresa.com"
                      type="email"
                      className="border-zinc-800 bg-zinc-900 text-white focus-visible:ring-[#deff9a]"
                      {...field}
                    />
                  </FormControl>
                  {/* Forzamos el render explícito del mensaje de error de Zod */}
                  {fieldState.error && (
                    <p className="text-red-400 text-xs font-semibold pt-1">
                      {fieldState.error.message}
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
                <FormItem className="space-y-1">
                  <FormLabel className="text-zinc-300">Password</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="**************"
                      type="password"
                      className="border-zinc-800 bg-zinc-900 text-white focus-visible:ring-[#deff9a]"
                      {...field}
                    />
                  </FormControl>
                  {fieldState.error && (
                    <p className="text-red-400 text-xs font-semibold pt-1">
                      {fieldState.error.message}
                    </p>
                  )}
                </FormItem>
              )}
            />

            {apiError && (
              <div className="mx-auto w-full rounded-md border border-red-500/30 bg-red-950/30 px-4 py-3 text-center text-sm font-medium text-red-300 shadow-sm shadow-red-950/20">
                {apiError}
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
            >
              {loading ? "Loading..." : "Log In"}
            </Button>
            <CardDescription className="text-center text-xs text-zinc-500">
              <PrefetchLink className="text-[#deff9a] hover:underline" url={"/signup"} name='Click here to Sign Up' children={null} />
            </CardDescription>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}