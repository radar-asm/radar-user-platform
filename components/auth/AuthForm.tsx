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
import Link from 'next/link';

export default function AuthForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { login } = useAuth();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setError("");
    setLoading(true);

    try {
      // 1. Petición HTTP al Route Handler de Next.js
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
        setError(data.error || "Credenciales inválidas");
        setLoading(false);
        return;
      }
      if (!data.user || !data.token) {
        setError("La respuesta del servidor no incluye información de sesión válida");
        setLoading(false);
        return;
      }
      login(data.user, data.token);
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError("Error al conectar con el servidor");
      setLoading(false);
      console.error(e);
    }
  }

  return (
    <Card className="w-full max-w-md border-zinc-800 bg-zinc-950 text-white">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Login</CardTitle>
        <CardDescription className="text-zinc-400">
          Ingresa tus credenciales corporativas para acceder.
        </CardDescription>
      </CardHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CardContent className="space-y-4">
            {/* Campo: EMAIL */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-zinc-300">Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="tu@empresa.com"
                      type="email"
                      className="border-zinc-800 bg-zinc-900 text-white focus-visible:ring-[#deff9a]"
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        setError("");
                      }}
                    />
                  </FormControl>
                  {/* FormMessage renderiza automáticamente el string de error de Zod si falla */}
                  <FormMessage className="text-red-400 text-xs" />
                </FormItem>
              )}
            />

            {/* Campo: PASSWORD */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-zinc-300">Password</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="**************"
                      type="password"
                      className="border-zinc-800 bg-zinc-900 text-white focus-visible:ring-[#deff9a]"
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        setError("");
                      }}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400 text-xs" />
                </FormItem>
              )}
            />
            {error && (
              <div className="mx-auto w-full rounded-md border border-red-500/30 bg-red-950/30 px-4 py-3 text-center text-sm font-medium text-red-300 shadow-sm shadow-red-950/20">
                {error}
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
              <Link href="/signup" className="text-[#deff9a] hover:underline">Click here to Sign Up</Link>
            </CardDescription>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
