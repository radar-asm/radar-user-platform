"use client";

import type { SubmitEventHandler } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Check, ShieldAlert, UserCheck } from "lucide-react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PrefetchLink from "@/components/ui/link/prefetchLink";
import type { SignupFormValues } from "./signup-actions";
import { SignupFormFields } from "./signup-form-fields";

interface RoleScopeInfoProps {
  title: string;
  badgeText: string;
  description: string;
  features: string[];
  warningText?: string;
}

const auditorScope: RoleScopeInfoProps = {
  title: "Multi-Workspace Advisory Suite",
  badgeText: "Analyst & MSSP Auditor",
  description:
    "Optimized for security consultants, managed security providers, and external auditors evaluating authorized client perimeters.",
  features: [
    "Register with your consultancy or independent practice email.",
    "Non-intrusive passive subdomain, DNS, and TLS metadata enumeration.",
    "Multi-target workspace switcher for separated client engagements.",
  ],
  warningText:
    "Active port and service probing is strictly restricted to scopes where explicit client authorization is verified.",
};

const enterpriseScope: RoleScopeInfoProps = {
  title: "Continuous Perimeter Governance",
  badgeText: "Enterprise Organization",
  description:
    "Designed for internal SecOps and engineering leadership maintaining continuous visibility over corporate digital assets.",
  features: [
    "Requires official corporate email address to establish organizational ownership.",
    "Automatic baseline asset scope derived from your root corporate domain.",
    "Scheduled exposure monitoring and executive drift reports.",
  ],
  warningText:
    "Active infrastructure probing is unlocked following DNS/HTTP domain ownership verification.",
};

function RoleScopeInfo({
  title,
  badgeText,
  description,
  features,
  warningText,
}: RoleScopeInfoProps) {
  return (
    <div className="h-full flex flex-col justify-between space-y-6 font-sans">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200/80 px-3 py-1 rounded-full text-xs font-medium">
          <UserCheck className="size-3.5" />
          <span>{badgeText}</span>
        </div>
        <h3 className="text-xl font-extrabold text-[#1a1f26] tracking-tight">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {description}
        </p>
      </div>
      <div className="space-y-4">
        <ul className="space-y-3 pt-4 border-t border-slate-100 text-xs text-slate-700">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        {warningText ? (
          <div className="bg-amber-50/80 border border-amber-200 text-amber-900 text-xs p-4 rounded-2xl flex items-start gap-3 mt-4">
            <div className="p-1.5 rounded-xl bg-amber-100 text-amber-700 shrink-0 mt-0.5">
              <ShieldAlert className="size-4" />
            </div>
            <div>
              <strong className="font-bold block text-amber-950 mb-0.5">
                Authorization Policy:
              </strong>
              <span>{warningText}</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SignupTermsFooter() {
  return (
    <CardFooter className="p-0 pt-6 flex flex-col space-y-2 text-center bg-transparent">
      <p className="text-xs text-[#73808c]">
        By creating an account, you agree to our{" "}
        <PrefetchLink
          className="text-[#2563eb] hover:text-blue-700 font-medium underline underline-offset-4 inline-block"
          url="/terms"
          name="Terms of Service & Authorization Policy."
        />
      </p>
      <p className="text-xs text-[#73808c]">
        Already have an account?{" "}
        <PrefetchLink
          className="text-[#2563eb] hover:text-blue-700 font-medium underline underline-offset-4 inline-block"
          url="/login"
          name="Sign In"
        />
      </p>
    </CardFooter>
  );
}

export function SignupFormView({
  form,
  isAuditor,
  loading,
  error,
  onSubmit,
  onTenantChange,
}: {
  form: UseFormReturn<SignupFormValues>;
  isAuditor: boolean;
  loading: boolean;
  error: string;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onTenantChange: (tenantType: SignupFormValues["tenantType"]) => void;
}) {
  const roleScope = isAuditor ? auditorScope : enterpriseScope;

  return (
    <Card className="relative z-10 w-full max-w-5xl border-slate-200/80 bg-white text-[#1a1f26] rounded-2xl shadow-xl shadow-slate-200/50 grid grid-cols-1 lg:grid-cols-2 overflow-hidden p-0 gap-0 border">
      <div className="flex flex-col justify-between p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-slate-100">
        <div>
          <CardHeader className="space-y-2 p-0 pb-6">
            <CardTitle className="text-2xl font-extrabold tracking-tight text-[#1a1f26]">
              Create your RADAR workspace
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Provision an attack surface monitoring environment tailored to
              your role.
            </CardDescription>
          </CardHeader>
          <SignupFormFields
            form={form}
            isAuditor={isAuditor}
            loading={loading}
            error={error}
            onSubmit={onSubmit}
            onTenantChange={onTenantChange}
          />
        </div>
        <SignupTermsFooter />
      </div>
      <div className="p-8 sm:p-10 bg-slate-50/50 flex flex-col justify-center">
        <RoleScopeInfo {...roleScope} />
      </div>
    </Card>
  );
}
