import Link from "next/link";
import { cookies } from "next/headers";
import { apiUrl } from '@/helpers/dictionary';
import {
    InvitationAcceptQuerySchema,
    InvitationAcceptResponseSchema,
    getOrganizationErrorMessage,
} from '@/lib/organizations/contracts';

import { Suspense } from "react";

interface ValidationPageProps {
    searchParams: Promise<{ token?: string | string[] }>;
}

async function verifyUser(token: string): Promise<{ ok: boolean; message: string }> {
    try {
        const cookieStore = await cookies();
        const authToken = cookieStore.get("auth_token")?.value;

        const response = await fetch(
            `${apiUrl}/api/org/invite/accept?token=${encodeURIComponent(token)}`,
            {
                method: "GET",
                headers: {
                    Accept: "application/json",
                    ...(authToken ? { Authorization: `Bearer ${authToken}`, Cookie: `auth_token=${authToken}` } : {}),
                },
                cache: "no-store",
            },
        );

        const data: unknown = await response.json().catch(() => null);

        if (!response.ok) {
            return {
                ok: false,
                message: getOrganizationErrorMessage(data, "The invitation could not be processed."),
            };
        }

        const parsedResponse = InvitationAcceptResponseSchema.safeParse(data);
        if (!parsedResponse.success || !parsedResponse.data.data) {
            return {
                ok: false,
                message: "The invitation service returned an invalid acceptance response.",
            };
        }

        return {
            ok: true,
            message: parsedResponse.data.message,
        };
    } catch (e) {
        console.error("[verifyUser Error]:", e);
        return {
            ok: false,
            message: "The verification service is temporarily unavailable.",
        };
    }
}

export default async function ValidationPage({ searchParams }: ValidationPageProps) {
    const params = await searchParams;
    const parsedQuery = InvitationAcceptQuerySchema.safeParse({
        token: params.token,
    });

    const result = parsedQuery.success
        ? await verifyUser(parsedQuery.data.token)
        : {
            ok: false,
            message: "The invitation link does not contain a valid token.",
        };

    return (
        <Suspense fallback={<div className="p-8 text-zinc-500 font-mono text-sm">Loading delta analytics...</div>}>
            <main className="flex min-h-screen flex-1 items-center justify-center bg-black px-6 py-12 text-zinc-100">
                <section className="w-full max-w-md rounded-none border border-zinc-800 bg-zinc-950 p-8 shadow-2xl shadow-black/40">
                    <div className="mb-8 flex items-center gap-3">
                        <div className="size-3 rounded-none border-2 border-amber-400 bg-amber-400/20" />
                        <span className="text-sm font-bold tracking-[0.3em] text-amber-400">RADAR</span>
                    </div>

                    <div
                        className={`mb-6 flex size-12 items-center justify-center rounded-none border text-xl ${result.ok
                            ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                            : "border-red-400/40 bg-red-400/10 text-red-300"
                            }`}
                        aria-hidden="true"
                    >
                        {result.ok ? "✓" : "!"}
                    </div>

                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                        Organization Invitation
                    </p>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {result.ok ? "Invitation Accepted" : "Acceptance Error"}
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-zinc-400">{result.message}</p>

                    <Link
                        href={result.ok ? "/dashboard" : "/"}
                        className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-none bg-[#deff9a] px-4 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
                    >
                        {result.ok ? "Go to Dashboard" : "Return to Radar"}
                    </Link>
                </section>
            </main>
        </Suspense>
    );
}
