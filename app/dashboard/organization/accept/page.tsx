import Link from "next/link";
import { cookies } from "next/headers";
import { apiUrl } from "@/helpers/api";
import { Suspense } from "react";

interface ValidationPageProps {
    searchParams: Promise<{ token?: string | string[] }>;
}

interface VerificationResponse {
    message?: string;
    error?: string;
}

async function verifyUser(token: string): Promise<{ ok: boolean; message: string }> {
    try {
        // Obtenemos la cookie de autenticación para pasársela al backend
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

        const data = (await response.json().catch(() => ({}))) as VerificationResponse;

        return {
            ok: response.ok,
            message:
                data.message ||
                data.error ||
                (response.ok
                    ? "You have joined the organization successfully."
                    : "The invitation could not be processed."),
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
    const tokenValue = params.token;
    const token = Array.isArray(tokenValue) ? tokenValue[0] : tokenValue;

    const result = token
        ? await verifyUser(token)
        : {
            ok: false,
            message: "The invitation link does not contain a valid token.",
        };

    return (
        <Suspense fallback={<div className="p-8 text-zinc-500 font-mono text-sm">Loading delta analytics...</div>}>
            <main className="flex min-h-screen flex-1 items-center justify-center bg-black px-6 py-12 text-zinc-100">
                <section className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-8 shadow-2xl shadow-black/40">
                    <div className="mb-8 flex items-center gap-3">
                        <div className="size-3 rounded-full border-2 border-amber-400 bg-amber-400/20" />
                        <span className="text-sm font-bold tracking-[0.3em] text-amber-400">RADAR</span>
                    </div>

                    <div
                        className={`mb-6 flex size-12 items-center justify-center rounded-full border text-xl ${result.ok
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
                        className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-md bg-[#deff9a] px-4 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
                    >
                        {result.ok ? "Go to Dashboard" : "Return to Radar"}
                    </Link>
                </section>
            </main>
        </Suspense>
    );
}