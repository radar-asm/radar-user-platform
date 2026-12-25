"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  getOrganizationErrorMessage,
  OrganizationValidationResponseSchema,
} from "@/lib/organizations/contracts";

export type OrganizationValidationMethod = "http" | "dns";

interface UseOrganizationValidationOptions {
  domain: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onValidated: () => void;
}

async function sendValidationRequest(
  domain: string,
  method: OrganizationValidationMethod,
): Promise<string> {
  const response = await fetch("/api/organization/validation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ domain, method }),
  });
  const rawData: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      getOrganizationErrorMessage(
        rawData,
        "The organization could not be validated.",
      ),
    );
  }

  const parsedResponse =
    OrganizationValidationResponseSchema.safeParse(rawData);
  if (!parsedResponse.success) {
    console.error(
      "[ORGANIZATION VALIDATION] Invalid response contract:",
      parsedResponse.error.issues,
    );
    throw new Error(
      "The organization service returned an invalid validation response.",
    );
  }

  return parsedResponse.data.message;
}

export function useOrganizationValidation({
  domain,
  onOpenChange,
  onValidated,
}: UseOrganizationValidationOptions) {
  const [method, setMethod] =
    React.useState<OrganizationValidationMethod>("http");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  const submit = async () => {
    if (!domain) {
      setError("The domain to validate was not found.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const message = await sendValidationRequest(domain, method);
      setSuccess(message);
      onValidated();
      onOpenChange(false);
      toast.success("Organization validated");
    } catch (validationError: unknown) {
      console.error(validationError);
      const errorMessage =
        validationError instanceof Error
          ? validationError.message
          : "Error sending validation request. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setMethod("http");
    setSubmitting(false);
    setError("");
    setSuccess("");
  };

  return {
    method,
    setMethod,
    submitting,
    error,
    success,
    reset,
    submit: () => {
      void submit();
    },
  };
}
