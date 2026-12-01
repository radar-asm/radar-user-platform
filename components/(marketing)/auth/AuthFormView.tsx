"use client";

import type { SubmitEventHandler } from "react";
import type { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { formSchema } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import PrefetchLink from "@/components/ui/link/prefetchLink";
import { KeyRound, Mail, ShieldAlert } from "lucide-react";

export type LoginFormValues = z.infer<typeof formSchema>;

interface LoginFieldsProps {
  form: UseFormReturn<LoginFormValues>;
}

function EmailField({ form }: LoginFieldsProps) {
  return (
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
          {fieldState.error ? (
            <p className="text-rose-600 text-[11px] font-medium pt-1">
              &gt; ERROR: {fieldState.error.message}
            </p>
          ) : null}
        </FormItem>
      )}
    />
  );
}

function PasswordField({ form }: LoginFieldsProps) {
  return (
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
          {fieldState.error ? (
            <p className="text-rose-600 text-[11px] font-medium pt-1">
              &gt; ERROR: {fieldState.error.message}
            </p>
          ) : null}
        </FormItem>
      )}
    />
  );
}

function ApiErrorMessage({ message }: { message: string }) {
  if (!message) return null;

  return (
    <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 rounded-xl flex items-start gap-3">
      <ShieldAlert className="size-4 text-rose-600 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold uppercase block">Authentication Failed</span>
        <span>{message}</span>
      </div>
    </div>
  );
}

interface AuthFormViewProps {
  form: UseFormReturn<LoginFormValues>;
  apiError: string;
  isPending: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
}

export function AuthFormView({
  form,
  apiError,
  isPending,
  onSubmit,
}: AuthFormViewProps) {
  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <CardContent className="space-y-4 p-0">
          <EmailField form={form} />
          <PasswordField form={form} />
          <ApiErrorMessage message={apiError} />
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
              url="/signup"
              name="Request Workspace Access"
            />
          </div>
        </CardFooter>
      </form>
    </Form>
  );
}
