import Link from "next/link";
import { apiUrl } from '@/helpers/dictionary';


interface ValidationPageProps {
    searchParams: Promise<{ token?: string | string[] }>;
}

interface VerificationResponse {
    message?: string;
    error?: string;
}

function isVerificationResponse(value: unknown): value is VerificationResponse {
    return typeof value === "object"
        && value !== null
        && (!("message" in value) || typeof value.message === "string")
        && (!("error" in value) || typeof value.error === "string");
}

function getVerificationMessage(data: VerificationResponse, responseOk: boolean): string {
    if (data.message) return data.message;
    if (data.error) return data.error;

    return responseOk
        ? "Your email has been verified successfully."
        : "We could not verify your email.";
}

async function verifyUser(token: string): Promise<{ ok: boolean; message: string }> {
    try {
        const response = await fetch(
            `${apiUrl}/api/user/verify?token=${encodeURIComponent(token)}`,
            {
                method: "GET",
                headers: { Accept: "application/json" },
                cache: "no-store",
            },
        );
        const payload: unknown = await response.json().catch(() => ({}));
        const data = isVerificationResponse(payload) ? payload : {};

        return {
            ok: response.ok,
            message: getVerificationMessage(data, response.ok),
        };
    } catch {
        return {
            ok: false,
            message: "The verification service is temporarily unavailable. Please try again later.",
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
            message: "This verification link is missing its token.",
        };

    return (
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
                    Account verification
                </p>
                <h1 className="text-2xl font-semibold tracking-tight">
                    {result.ok ? "Email verified" : "Verification unsuccessful"}
                </h1>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{result.message}</p>

                <Link
                    href={result.ok ? "/login" : "/"}
                    className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-none bg-[#deff9a] px-4 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
                >
                    {result.ok ? "Continue to sign in" : "Return to Radar"}
                </Link>
            </section>
        </main>
    );
}
