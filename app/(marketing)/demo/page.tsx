"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PrefetchLink from "@/components/ui/link/prefetchLink";
import {
  AuthErrorResponseSchema,
  LoginSessionResponseSchema,
} from "@/lib/auth/contracts";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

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

async function loginWithCredentials(): Promise<LoginResult> {
  const response = await fetch("/api/login/demo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "isnotyourbussiness",
      password: "thisisnotyourfuckingbussines",
    }),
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

export default function DemoForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [apiError, setApiError] = useState("");

  const handleDemoLogin = () => {
    setApiError("");
    startTransition(async () => {
      try {
        const result = await loginWithCredentials();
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

  return (
    <div className="relative min-h-[calc(100vh-8rem)] w-full flex items-center justify-center p-4 bg-[#f2f4f7] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]">
      <Card className="relative z-10 w-full max-w-md border-slate-200/80 bg-white text-[#1a1f26] rounded-2xl shadow-xl shadow-slate-200/50 p-6 sm:p-8">
        <CardHeader className="space-y-3 pb-6 text-center">
          <div className="mx-auto size-12 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#2563eb] shadow-sm">
            <Lock className="size-5" />
          </div>
          <div>
            <CardTitle className="text-2xl font-extrabold tracking-tight text-[#1a1f26]">
              Sign in to RADAR WITH A DEMO USER
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed">
              This is a demo user, you can use it to explore the features of the
              application. For a personalized experience, consider creating your
              own account.
            </CardDescription>
          </div>
        </CardHeader>

        <div className="space-y-4">
          <Button
            type="button"
            disabled={isPending}
            onClick={handleDemoLogin}
            className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-medium h-11 rounded-xl text-xs transition-all shadow-sm disabled:bg-slate-200 disabled:text-slate-400"
          >
            {isPending ? "Authenticating..." : "Sign In as Demo User"}
          </Button>
          <div className="text-center text-xs text-[#73808c] font-sans w-full">
            Don&apos;t have an organization workspace yet?{" "}
            <PrefetchLink
              className="text-[#2563eb] hover:text-blue-700 font-medium underline underline-offset-4 inline-block"
              url="/signup"
              name="Request Workspace Access"
            />
          </div>
        </div>

        {apiError ? (
          <div className="mt-4 text-sm text-red-600 text-center">
            {apiError}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
