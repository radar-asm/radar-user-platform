"use client"
import { Button } from '@/components/ui/button';
import { AuthErrorResponseSchema, GuestSessionResponseSchema } from "@/lib/auth/contracts";

import { ArrowRight } from 'lucide-react';
import { useTransition } from "react";
import { toast } from 'sonner';


export default function ContinueAsGuestButtom() {
  const [isPending, startTransition] = useTransition();


  async function onSubmit() {

    startTransition(async () => {
      try {
        const res = await fetch("/api/login/demo", { method: "POST" });

        const rawResponse: unknown = await res.json().catch(() => null);

        if (!res.ok) {
          if (res.status === 429) {
            toast.error("Too many demo sessions from your network. Please try again in a few minutes.");
            return;
          }
          const errorResponse = AuthErrorResponseSchema.safeParse(rawResponse);
          toast.error(
            errorResponse.success
              ? errorResponse.data.message || errorResponse.data.error || "The demo is not available right now"
              : "The authentication service returned an invalid error response",
          );
          return;
        }

        const sessionResponse = GuestSessionResponseSchema.safeParse(rawResponse);
        if (!sessionResponse.success) {
          toast.error("The server response does not include valid session information");
          return;
        }

        // Full navigation: a new session needs a clean load. router.replace() followed by
        // router.refresh() races two RSC streams on this dynamic page and crashes the client.
        window.location.assign(`/dashboard/${sessionResponse.data.organizationId}`);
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
