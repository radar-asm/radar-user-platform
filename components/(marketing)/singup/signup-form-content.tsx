"use client";

import { TENANT_TYPES } from "@/helpers/dictionary";
import { AuthformSchema } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import type { SubmitEventHandler } from "react";
import { useCallback, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useForm, useWatch } from "react-hook-form";
import { provisionSignup, type SignupFormValues } from "./signup-actions";
import { SignupFormView } from "./signup-form-view";

function useSignupTenantType(
  form: UseFormReturn<SignupFormValues>,
  router: ReturnType<typeof useRouter>,
) {
  const tenantType = useWatch({
    control: form.control,
    name: "tenantType",
  });
  const isAuditor = tenantType === TENANT_TYPES.MSSP_AUDITOR;
  const handleTenantChange = useCallback(
    (newTenantType: SignupFormValues["tenantType"]) => {
      const isAuditorTenant = newTenantType === TENANT_TYPES.MSSP_AUDITOR;
      form.setValue("tenantType", newTenantType);
      if (isAuditorTenant) form.setValue("companyName", "");

      const queryParam = isAuditorTenant ? "analyst" : "enterprise";
      router.replace(`/signup?type=${queryParam}`, { scroll: false });
    },
    [form, router],
  );

  return { isAuditor, handleTenantChange };
}

export function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const initialTenantType =
    searchParams.get("type") === "analyst"
      ? TENANT_TYPES.COMPANY_INTERNAL
      : TENANT_TYPES.COMPANY_INTERNAL;
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(AuthformSchema),
    defaultValues: {
      email: "",
      password: "",
      tenantType: initialTenantType,
      companyName: "",
    },
  });
  const { isAuditor, handleTenantChange } = useSignupTenantType(form, router);

  const submitSignup = async (values: SignupFormValues) => {
    setError("");
    setLoading(true);
    try {
      const result = await provisionSignup(values);
      if (result.kind === "error") {
        setError(result.message);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (reason: unknown) {
      console.error("Signup submission failed:", reason);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    void form
      .handleSubmit(submitSignup)(event)
      .catch((reason: unknown) => {
        console.error("Unable to process signup form:", reason);
        setError("Unable to process registration. Please try again.");
      });
  };

  return (
    <SignupFormView
      form={form}
      isAuditor={isAuditor}
      loading={loading}
      error={error}
      onSubmit={handleFormSubmit}
      onTenantChange={handleTenantChange}
    />
  );
}
