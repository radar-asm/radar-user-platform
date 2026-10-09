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
import { AuthformSchema as formSchema } from "@/lib/utils";
import * as z from "zod";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiUrl } from '@/helpers/api';
import { useAuth } from '@/context/AuthContext';

export default function SignupForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [sucess, setSuccess] = useState(false)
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
    setError("")

    try {
      setLoading(true)
      const url = `${apiUrl}/api/user/signup`
      const data = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, password: values.password, tenantType: values.tenantType, companyName: values.companyName })
      })
      const resData = await data.json().catch(() => null);
      console.log(resData)
      if (resData.status === "success") {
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
      /* handle error */
      setError("Something went wrong")
      console.error(e)
    }
    finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-zinc-800 bg-zinc-950 text-white">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Registration</CardTitle>
        <CardDescription className="text-zinc-400">
          Enter your corporate credentials to sign up.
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
                      placeholder="you@company.com"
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
            <FormField
              control={form.control}
              name="tenantType"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <div className="flex items-center gap-3">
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
                        className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[#deff9a] focus:ring-[#deff9a]"
                      />
                    </FormControl>
                    <FormLabel htmlFor="msspAuditor" className="text-zinc-300 cursor-pointer mb-0">
                      MSSP Auditor
                    </FormLabel>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Check to register as an MSSP auditor. Otherwise, register your internal company
                  </p>
                  <FormMessage className="text-red-400 text-xs" />
                </FormItem>
              )}
            />
            {!isAuditor && (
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
            )}
            {sucess && (
              <div className="mx-auto w-full rounded-md border border-green-500/30 bg-green-950/30 px-4 py-3 text-center text-sm font-medium text-green-300 shadow-sm shadow-green-950/20">
                Registration successful! Please check your email to verify your account.
              </div>
            )}
            {error && error && (
              <div className="mx-auto w-full rounded-md border border-red-500/30 bg-red-950/30 px-4 py-3 text-center text-sm font-medium text-red-300 shadow-sm shadow-red-950/20">
                {error}
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full bg-[#deff9a] font-bold text-black hover:bg-[#c6f37a]"
            >
              {loading ? "Loading..." : "Sign Up"}
            </Button>
            <CardDescription className="text-center text-xs text-zinc-500">

              <Link href="/terms" className="text-[#deff9a] hover:underline">By signing up, you agree to our Terms and Conditions.</Link>
            </CardDescription>
            <CardDescription className="text-center text-xs text-zinc-500">
              Already have an account? <Link href="/login" className="text-[#deff9a] hover:underline">Login</Link>
            </CardDescription>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
