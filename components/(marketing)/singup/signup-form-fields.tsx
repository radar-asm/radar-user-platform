"use client";

import type { SubmitEventHandler } from "react";
import type { UseFormReturn } from "react-hook-form";
import {
  Building2,
  KeyRound,
  Mail,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { TENANT_TYPES } from "@/helpers/dictionary";
import type { SignupFormValues } from "./signup-actions";

interface SignupFormFieldsProps {
  form: UseFormReturn<SignupFormValues>;
  isAuditor: boolean;
  loading: boolean;
  error: string;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onTenantChange: (tenantType: SignupFormValues["tenantType"]) => void;
}

function FieldErrorMessage({ message }: { message: string | undefined }) {
  if (!message) return null;

  return (
    <p className="text-rose-600 text-[11px] font-medium pt-1">
      &gt; ERROR: {message}
    </p>
  );
}

function TenantTypeSelector({
  isAuditor,
  onChange,
}: {
  isAuditor: boolean;
  onChange: SignupFormFieldsProps["onTenantChange"];
}) {
  return (
    <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200/60 mb-6 gap-1">
      <button
        type="button"
        onClick={() => {
          onChange(TENANT_TYPES.COMPANY_INTERNAL);
        }}
        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
          !isAuditor
            ? "bg-white text-[#1a1f26] shadow-sm border border-slate-200/60"
            : "text-slate-600 hover:text-[#1a1f26]"
        }`}
      >
        <Building2 className="size-4 text-blue-600" />
        <span>Enterprise Organization</span>
      </button>
      <button
        type="button"
        onClick={() => {
          onChange(TENANT_TYPES.MSSP_AUDITOR);
        }}
        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
          isAuditor
            ? "bg-white text-[#1a1f26] shadow-sm border border-slate-200/60"
            : "text-slate-600 hover:text-[#1a1f26]"
        }`}
      >
        <UserCheck className="size-4 text-blue-600" />
        <span>MSSP / External Auditor</span>
      </button>
    </div>
  );
}

function EmailField({
  form,
  isAuditor,
}: Pick<SignupFormFieldsProps, "form" | "isAuditor">) {
  return (
    <FormField
      control={form.control}
      name="email"
      render={({ field, fieldState }) => (
        <FormItem className="space-y-1.5">
          <FormLabel className="text-xs font-semibold text-[#1a1f26]">
            {isAuditor
              ? "Work or Practice Email"
              : "Corporate Email (@company.com)"}
          </FormLabel>
          <FormControl>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="size-4" />
              </span>
              <Input
                placeholder={
                  isAuditor
                    ? "analyst@securityfirm.com"
                    : "security@company.com"
                }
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
                placeholder="Minimum 12 characters"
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
            Organization / Company Name
          </FormLabel>
          <FormControl>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Building2 className="size-4" />
              </span>
              <Input
                placeholder="Acme Financial Corp."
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
  isAuditor,
  loading,
  error,
  onSubmit,
  onTenantChange,
}: SignupFormFieldsProps) {
  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <TenantTypeSelector isAuditor={isAuditor} onChange={onTenantChange} />
        <EmailField form={form} isAuditor={isAuditor} />
        <PasswordField form={form} />
        {!isAuditor ? <CompanyNameField form={form} /> : null}
        <ApiErrorMessage message={error} />
        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-medium h-11 rounded-xl text-xs transition-all shadow-sm disabled:bg-slate-200 disabled:text-slate-400 mt-2"
        >
          {loading
            ? "Provisioning Workspace..."
            : isAuditor
              ? "Create Auditor Workspace"
              : "Create Enterprise Workspace"}
        </Button>
      </form>
    </Form>
  );
}
