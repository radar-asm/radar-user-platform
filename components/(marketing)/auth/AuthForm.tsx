"use client";

import type { SubmitEventHandler } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formSchema } from "@/lib/utils";
import {
  AuthErrorResponseSchema,
  LoginSessionResponseSchema,
} from "@/lib/auth/contracts";
import { AuthFormView } from "./AuthFormView";
import type { LoginFormValues } from "./AuthFormView";
import { Lock } from "lucide-react";

type LoginResult = { kind: "success" } | { kind: "error"; message: string };

function getLoginErrorMessage(response: unknown): string {
  const parsed = AuthErrorResponseSchema.safeParse(response);
  if (!parsed.success) {
    return "The authentication service returned an invalid error response";
  }

  return (
    [parsed.data.message, parsed.data.error].find(
      (message) => message !== undefined && message.trim() !== "",
    ) ?? "Invalid credentials"
  );
}

async function loginWithCredentials(
  values: LoginFormValues,
): Promise<LoginResult> {
  const response = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: values.email, password: values.password }),
  });
  const rawResponse: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    return { kind: "error", message: getLoginErrorMessage(rawResponse) };
  }

  if (!LoginSessionResponseSchema.safeParse(rawResponse).success) {
    return {
      kind: "error",
      message: "The server response does not include valid session information",
    };
  }

  return { kind: "success" };
}

export default function AuthForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [apiError, setApiError] = useState("");
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    defaultValues: { email: "", password: "" },
  });

  const submitCredentials = (values: LoginFormValues) => {
    setApiError("");
    startTransition(async () => {
      try {
        const result = await loginWithCredentials(values);
        if (result.kind === "error") {
          setApiError(result.message);
          return;
        }

        router.push("/dashboard");
        router.refresh();
      } catch (error) {
        setApiError("Unable to connect to the server");
        console.error(error);
      }
    });
  };

  const handleFormSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    void form
      .handleSubmit(submitCredentials)(event)
      .catch((error: unknown) => {
        console.error("Login form submission failed:", error);
        setApiError("Unable to process credentials. Please try again.");
      });
  };

  return (
    <div className="relative min-h-[calc(100vh-8rem)] w-full flex items-center justify-center p-4 bg-[#f2f4f7] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]">
      <Card className="relative z-10 w-full max-w-md border-slate-200/80 bg-white text-[#1a1f26] rounded-2xl shadow-xl shadow-slate-200/50 p-6 sm:p-8 has-data-[slot=card-footer]:pb-6 sm:has-data-[slot=card-footer]:pb-8">
        <CardHeader className="space-y-3 pb-6 text-center">
          <div className="mx-auto size-12 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#2563eb] shadow-sm">
            <Lock className="size-5" />
          </div>
          <div>
            <CardTitle className="text-2xl font-extrabold tracking-tight text-[#1a1f26]">
              Sign in to RADAR
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed">
              Enter your credentials to access your workspace.
            </CardDescription>
          </div>
        </CardHeader>
        <AuthFormView
          form={form}
          apiError={apiError}
          isPending={isPending}
          onSubmit={handleFormSubmit}
        />
      </Card>
    </div>
  );
}
