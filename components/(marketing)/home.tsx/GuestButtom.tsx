"use client"
import { Button } from '@/components/ui/button';
import { AuthErrorResponseSchema, LoginSessionResponseSchema } from "@/lib/auth/contracts";

import { ArrowRight } from 'lucide-react';
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from 'sonner';


export default function ContinueAsGuestButtom() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();


  async function onSubmit() {

    startTransition(async () => {
      try {
        const res = await fetch("/api/login/demo", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });

        const rawResponse: unknown = await res.json().catch(() => null);

        if (!res.ok) {
          const errorResponse = AuthErrorResponseSchema.safeParse(rawResponse);
          toast.error(
            errorResponse.success
              ? errorResponse.data.message || errorResponse.data.error || "Invalid credentials"
              : "The authentication service returned an invalid error response",
          );
          return;
        }

        const sessionResponse = LoginSessionResponseSchema.safeParse(rawResponse);
        if (!sessionResponse.success) {
          toast.error("The server response does not include valid session information");
          return;
        }

        router.replace("/dashboard");
        router.refresh();
      } catch (e) {
        toast.error("Unable to connect to the server");
        console.error(e);
      }
    });
  }
  return (
    <Button
      onClick={onSubmit}
      disabled={isPending}
      className="inline-flex h-11 w-full items-center justify-center gap-2 cursor-pointer rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto"
    >
      {isPending ? "Connecting..." : "Continue as Guest"}
      <ArrowRight className="size-4" />
    </Button>
  )
}
