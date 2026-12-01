import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiUrl } from "@/helpers/dictionary";
import {
    InvitationAcceptQuerySchema,
    InvitationAcceptResponseSchema,
    getOrganizationErrorMessage,
} from "@/lib/organizations/contracts";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";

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
                    ...(authToken
                        ? { Authorization: `Bearer ${authToken}`, Cookie: `auth_token=${authToken}` }
                        : {}),
                },
                cache: "no-store",
            },
        );

        const data: unknown = await response.json().catch(() => null);
        if (!response.ok) {
            return {
                ok: false,
                message: getOrganizationErrorMessage(data, "We could not verify this invitation."),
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
    } catch (error) {
        console.error("[Invitation verification error]:", error);
        return {
            ok: false,
            message: "The verification service is temporarily unavailable. Please try again later.",
        };
    }
}

function InvitationVerificationResult({
    result,
}: {
    result: { ok: boolean; message: string };
}) {
    return (
        <main className="flex min-h-screen flex-1 items-center justify-center bg-[#f2f4f7] px-6 py-12 font-sans text-slate-700 antialiased">
            <Card className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm gap-0">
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
                <InvitationStatusIcon ok={result.ok} />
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

function InvitationStatusIcon({ ok }: { ok: boolean }) {
    return (
        <div
            className={`mb-5 flex size-12 items-center justify-center rounded-xl border ${ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-200 bg-rose-50 text-rose-600"
                }`}
            aria-hidden="true"
        >
            {ok ? <CheckCircle2 className="size-6" /> : <AlertCircle className="size-6" />}
        </div>
    );
}

export default async function ValidationPage({ searchParams }: ValidationPageProps) {
    const params = await searchParams;
    const parsedQuery = InvitationAcceptQuerySchema.safeParse({ token: params.token });
    const result = parsedQuery.success
        ? await verifyUser(parsedQuery.data.token)
        : {
            ok: false,
            message: "This verification link is missing a valid token.",
        };

    return <InvitationVerificationResult result={result} />;
}