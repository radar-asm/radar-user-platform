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
import { AuthformSchema  as formSchema} from "@/lib/utils";
import * as z from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupForm() {
  const router=useRouter()
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState("")
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      tenantType:"mssp_auditor",
      companyName:""
    },
  });

 async function onSubmit(values: z.infer<typeof formSchema>) {
   setLoading(false)
   setError("")
    console.log("Data validada y limpia:", values);
try {
  setLoading(true)
    const url="http://localhost:8080/api/user/signup"
    const data= await fetch(url,{
      method: "POST",
      credentials: "include",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({email:values.email,password:values.password,tenantType:values.tenantType,companyName:values.companyName})
    })
   
    if (data.ok) {
        const loginurl="http://localhost:8080/api/user/login"
    const login= await fetch(loginurl,{
      method: "POST",
      credentials: "include",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({email:values.email,password:values.password})
    })

    if (login.ok) {
      
        router.push("/dashboard");
    }else{
       setLoading(false)
      setError("Fallo el intento de inicio de sesión")
    }
      } else {
         setLoading(false)
        setError("Credenciales inválidas");
      }
       setLoading(false)
} catch (e) {
  /* handle error */
  setError("Algo Salio mal")
  setLoading(false)
  console.error(e)
}
  }

  return (
    <Card className="w-full max-w-md border-zinc-800 bg-zinc-950 text-white">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Registro</CardTitle>
        <CardDescription className="text-zinc-400">
          Ingresa tus credenciales corporativas para registrarte.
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
                    />
                  </FormControl>
                  <FormMessage className="text-red-400 text-xs" />
                </FormItem>
              )}
            />
                        {/* Campo: PASSWORD */}
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-zinc-300">Company Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="My Company Name SRL"
                      type="text"
                      className="border-zinc-800 bg-zinc-900 text-white focus-visible:ring-[#deff9a]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400 text-xs" />
                </FormItem>
              )}
            />
          </CardContent>
          {error && error}
          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a]"
            >
            {loading? "Loading...":  "Log In"}
            </Button>
            <CardDescription className="text-center text-xs text-zinc-500">
              Al registrarse acepta nuestros terminos y condiciones.
            </CardDescription>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
