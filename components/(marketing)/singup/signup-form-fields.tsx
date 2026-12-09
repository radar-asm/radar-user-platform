"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Building2, KeyRound, Mail, ShieldAlert } from "lucide-react";
import type { SubmitEventHandler } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { SignupFormValues } from "./signup-actions";

interface SignupFormFieldsProps {
  form: UseFormReturn<SignupFormValues>;
  loading: boolean;
  error: string;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
}

function FieldErrorMessage({ message }: { message: string | undefined }) {
  if (!message) return null;

  return (
    <p className="text-rose-600 text-[11px] font-medium pt-1">
      &gt; ERROR: {message}
    </p>
  );
}

function EmailField({ form }: Pick<SignupFormFieldsProps, "form">) {
  return (
    <FormField
      control={form.control}
      name="email"
      render={({ field, fieldState }) => (
        <FormItem className="space-y-1.5">
          <FormLabel className="text-xs font-semibold text-[#1a1f26]">
            Email
          </FormLabel>
          <FormControl>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="size-4" />
              </span>
              <Input
                placeholder={"security@company.com"}
                type="email"
                className="pl-9 border-slate-300 bg-white text-[#1a1f26] rounded-xl text-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 h-11"
                {...field}
              />
            </div>
          </FormControl>
          <FieldErrorMessage message={fieldState.error?.message} />
        </FormItem>
      )}
    />
  );
}

function PasswordField({ form }: Pick<SignupFormFieldsProps, "form">) {
  return (
    <FormField
      control={form.control}
      name="password"
      render={({ field, fieldState }) => (
        <FormItem className="space-y-1.5">
          <FormLabel className="text-xs font-semibold text-[#1a1f26]">
            Password
          </FormLabel>
          <FormControl>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <KeyRound className="size-4" />
              </span>
              <Input
                placeholder="Minimum 8 characters"
                type="password"
                className="pl-9 border-slate-300 bg-white text-[#1a1f26] rounded-xl text-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 h-11"
                {...field}
              />
            </div>
          </FormControl>
          <FieldErrorMessage message={fieldState.error?.message} />
        </FormItem>
      )}
    />
  );
}

function CompanyNameField({ form }: Pick<SignupFormFieldsProps, "form">) {
  return (
    <FormField
      control={form.control}
      name="companyName"
      render={({ field, fieldState }) => (
        <FormItem className="space-y-1.5">
          <FormLabel className="text-xs font-semibold text-[#1a1f26]">
            Company Name
          </FormLabel>
          <FormDescription className="text-[11px] text-slate-500">
            Names the workspace on the first sign-up. Later accounts join the
            existing workspace.
          </FormDescription>
          <FormControl>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Building2 className="size-4" />
              </span>
              <Input
                placeholder="Acme Inc."
                type="text"
                className="pl-9 border-slate-300 bg-white text-[#1a1f26] rounded-xl text-xs focus-visible:ring-blue-600 focus-visible:border-blue-600 placeholder:text-slate-400 h-11"
                {...field}
              />
            </div>
          </FormControl>
          <FieldErrorMessage message={fieldState.error?.message} />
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
        <span className="font-bold uppercase block">Provisioning Failed</span>
        <span>{message}</span>
      </div>
    </div>
  );
}

export function SignupFormFields({
  form,
  loading,
  error,
  onSubmit,
}: SignupFormFieldsProps) {
  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <EmailField form={form} />
        <PasswordField form={form} />
        <CompanyNameField form={form} />
        <ApiErrorMessage message={error} />
        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-medium h-11 rounded-xl text-xs transition-all shadow-sm disabled:bg-slate-200 disabled:text-slate-400 mt-2"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </Button>
      </form>
    </Form>
  );
}
