"use client";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { AuthformSchema } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import type { SubmitEventHandler } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { provisionSignup, type SignupFormValues } from "./signup-actions";
import { SignupFormView } from "./signup-form-view";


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
      loading={loading}
      error={error}
      onSubmit={handleFormSubmit}
    />
  );
}
