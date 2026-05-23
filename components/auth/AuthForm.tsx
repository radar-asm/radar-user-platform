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
import * as z from "zod";
import {
  FormControl,
  FormField,
  Form,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
// Importamos los componentes del Form de shadcn que instalaste

// Proveedores públicos prohibidos para el SaaS B2B
const PUBLIC_PROVIDERS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
];

const formSchema = z.object({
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

export default function AuthForm() {
  // 1. Inicializar el hook useForm con el tipado de Zod
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // 2. Handler del Submit (Acá llegará la data limpia si pasa las validaciones)
  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Data validada y limpia:", values);
    const domain = values.email.split("@")[1];
    console.log("Target domain para el SaaS:", domain);
    // El Leo del futuro meterá el fetch a la API de Bun acá
  }

  return (
    <Card className="w-full max-w-md border-zinc-800 bg-zinc-950 text-white">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Login</CardTitle>
        <CardDescription className="text-zinc-400">
          Ingresa tus credenciales corporativas para acceder.
        </CardDescription>
      </CardHeader>

      {/* 3. Envolver todo en el proveedor Context de Shadcn/React-Hook-Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CardContent className="space-y-4">
            {/* Campo: EMAIL */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-zinc-300">
                    Email Corporativo
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="tu@empresa.com"
                      type="email"
                      className="border-zinc-800 bg-zinc-900 text-white focus-visible:ring-[#deff9a]"
                      {...field}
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
                  <FormLabel className="text-zinc-300">Contraseña</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="••••••••"
                      type="password"
                      className="border-zinc-800 bg-zinc-900 text-white focus-visible:ring-[#deff9a]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400 text-xs" />
                </FormItem>
              )}
            />
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a]"
            >
              Iniciar Sesión
            </Button>
            <CardDescription className="text-center text-xs text-zinc-500">
              Protección de infraestructura en tiempo real.
            </CardDescription>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
