import {
  AuthErrorResponseSchema,
  LoginSessionResponseSchema,
  SignupSuccessResponseSchema,
} from "@/lib/auth/contracts";
import { AuthformSchema } from "@/lib/utils";
import type { z } from "zod";

export type SignupFormValues = z.infer<typeof AuthformSchema>;
export type SignupResult =
  { kind: "success" } | { kind: "error"; message: string };

function getErrorMessage(response: unknown, fallback: string): string {
  const parsed = AuthErrorResponseSchema.safeParse(response);
  if (!parsed.success) return fallback;

  return (
    [parsed.data.error, parsed.data.message].find(
      (message) => message !== undefined && message.trim().length > 0,
    ) ?? fallback
  );
}

async function registerWorkspace(
  values: SignupFormValues,
): Promise<SignupResult> {
  const response = await fetch("/api/signup", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: values.email,
      password: values.password,
      tenantType: values.tenantType,
      companyName: values.companyName,
    }),
  });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    return {
      kind: "error",
      message: getErrorMessage(body, "Unable to register user"),
    };
  }
  if (!SignupSuccessResponseSchema.safeParse(body).success) {
    return {
      kind: "error",
      message: "The registration service returned an invalid response",
    };
  }

  return { kind: "success" };
}

async function createSession(values: SignupFormValues): Promise<SignupResult> {
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: values.email,
        password: values.password,
      }),
    });
    const body: unknown = await response.json().catch(() => null);
    const session = LoginSessionResponseSchema.safeParse(body);

    if (!response.ok || !session.success) {
      const errorResponse = AuthErrorResponseSchema.safeParse(body);
      return {
        kind: "error",
        message: errorResponse.success
          ? getErrorMessage(body, "Unable to create a session")
          : "The server response does not include valid session information",
      };
    }

    return { kind: "success" };
  } catch (error: unknown) {
    console.error(error);
    return { kind: "error", message: "Unable to connect to the server" };
  }
}

export async function provisionSignup(
  values: SignupFormValues,
): Promise<SignupResult> {
  const signup = await registerWorkspace(values);
  if (signup.kind === "error") return signup;
  return createSession(values);
}
