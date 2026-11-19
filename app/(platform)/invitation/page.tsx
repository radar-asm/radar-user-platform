import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiUrl } from "@/helpers/dictionary";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";

interface ValidationPageProps {
    searchParams: Promise<{ token?: string | string[] }>;
}

interface VerificationResponse {
    message?: string;
    error?: string;
}

async function verifyUser(token: string): Promise<{ ok: boolean; message: string }> {
    const cookieStore = await cookies();
    const btoken = cookieStore.get("auth_token")?.value;

    try {
        const response = await fetch(
            `${apiUrl}/api/org/invite/accept?token=${encodeURIComponent(token)}`,
            {
                method: "GET",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${btoken}`,
                    Cookie: `auth_token=${btoken}`,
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
                    ? "Your email has been verified successfully."
                    : "We could not verify your email."),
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
        <main className="flex min-h-screen flex-1 items-center justify-center bg-[#f2f4f7] px-6 py-12 font-sans text-slate-700 antialiased">
            <Card className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm gap-0">
                {/* Brand Header */}
                <div className="mb-7 flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                            R
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-900">
                                RADAR
                                <span className="inline-block size-2 rounded-full bg-emerald-500" />
                            </div>
                            <div className="text-[10px] text-slate-400">
                                Attack Surface Intelligence
                            </div>
                        </div>
                    </div>

                    <Badge
                        variant="outline"
                        className="rounded-full border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600"
                    >
                        Workspace Invite
                    </Badge>
                </div>

                {/* Status Icon */}
                <div
                    className={`mb-5 flex size-12 items-center justify-center rounded-xl border ${result.ok
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-rose-200 bg-rose-50 text-rose-600"
                        }`}
                    aria-hidden="true"
                >
                    {result.ok ? (
                        <CheckCircle2 className="size-6" />
                    ) : (
                        <AlertCircle className="size-6" />
                    )}
                </div>

                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Account verification
                </p>

                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                    {result.ok ? "Email verified" : "Verification unsuccessful"}
                </h1>

                <p className="mt-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-600">
                    {result.message}
                </p>

                <Link
                    href={result.ok ? "/login" : "/"}
                    className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                    {result.ok ? "Continue to sign in" : "Return to Radar"}
                </Link>
            </Card>
        </main>
    );
}