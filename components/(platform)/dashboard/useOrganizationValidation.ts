"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  getOrganizationErrorMessage,
  OrganizationTokenResponseSchema,
  OrganizationValidationResponseSchema,
} from "@/lib/organizations/contracts";

export type OrganizationValidationMethod = "http" | "dns";

interface UseOrganizationValidationOptions {
  domain: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onValidated: () => void;
}

async function fetchValidationToken(domain: string): Promise<string> {
  const response = await fetch(
    `/api/organization/token?org=${encodeURIComponent(domain)}`,
  );
  const rawData: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      getOrganizationErrorMessage(
        rawData,
        "Unable to retrieve the validation token.",
      ),
    );
  }

  const parsedResponse = OrganizationTokenResponseSchema.safeParse(rawData);
  if (!parsedResponse.success) {
    console.error(
      "[ORGANIZATION TOKEN] Invalid response contract:",
      parsedResponse.error.issues,
    );
    throw new Error(
      "The organization service returned an invalid token response.",
    );
  }

  const token = parsedResponse.data.data.verification_token;
  if (!token) {
    throw new Error("The backend did not return a validation token.");
  }
  return token;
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
  open,
  onOpenChange,
  onValidated,
}: UseOrganizationValidationOptions) {
  const validationToken = useValidationToken(domain, open);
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
    validationToken.reset();
  };

  return {
    method,
    setMethod,
    submitting,
    ...validationToken,
    error,
    success,
    reset,
    submit: () => {
      void submit();
    },
  };
}

function useValidationToken(domain: string, open: boolean) {
  const [token, setToken] = React.useState("");
  const [tokenError, setTokenError] = React.useState("");

  React.useEffect(() => {
    if (!open || !domain) return;

    let cancelled = false;
    void fetchValidationToken(domain)
      .then((validationToken) => {
        if (cancelled) return;
        setTokenError("");
        setToken(validationToken);
      })
      .catch((tokenFetchError: unknown) => {
        if (cancelled) return;
        setTokenError(
          tokenFetchError instanceof Error
            ? tokenFetchError.message
            : "Unable to retrieve the validation token.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [domain, open]);

  const reset = () => {
    setToken("");
    setTokenError("");
  };

  return {
    token,
    tokenError,
    tokenLoading: open && !token && !tokenError,
    reset,
  };
}
