"use client";
import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from 'sonner';
import { OrgValidationModalProps } from '@/app/types';



export default function OrgValidationModal({
    open,
    domain,
    message,
    onOpenChange,
    onValidated,
}: OrgValidationModalProps) {
    const [method, setMethod] = React.useState<"http" | "dns">("http");
    const [submitting, setSubmitting] = React.useState(false);
    const [token, setToken] = React.useState<string>("");
    const [tokenError, setTokenError] = React.useState<string>("");
    const [error, setError] = React.useState<string>("");
    const [success, setSuccess] = React.useState<string>("");
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();
    const tokenLoading = open && !token && !tokenError;

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            setMethod("http");
            setSubmitting(false);
            setToken("");
            setTokenError("");
            setError("");
            setSuccess("");
        }
        onOpenChange(nextOpen);
    };


    React.useEffect(() => {
        if (!open || !domain) return;

        // 1. Evitar mutar la URL si el parámetro 'org' ya está seteado con este dominio
        const currentOrgParam = searchParams.get("org");
        if (currentOrgParam !== domain) {
            const params = new URLSearchParams(searchParams.toString());
            params.set("org", domain);
            router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        }

        let cancelled = false;

        // 2. Fetch del token
        fetch(`/api/organization/token?org=${encodeURIComponent(domain)}`)
            .then(async (response) => {
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data?.message || data?.error || "Unable to retrieve the validation token.");
                }
                return data?.data?.verification_token;
            })
            .then((verificationToken) => {
                if (!cancelled) {
                    if (!verificationToken) {
                        throw new Error("The backend did not return a validation token.");
                    }
                    setTokenError("");
                    setToken(verificationToken);
                }
            })
            .catch((tokenFetchError: unknown) => {
                if (!cancelled) {
                    setTokenError(
                        tokenFetchError instanceof Error
                            ? tokenFetchError.message
                            : "Unable to retrieve the validation token."
                    );
                }
            });

        return () => {
            cancelled = true;
        };

    }, [domain, open, pathname, router]);

    const handleSubmit = async () => {
        console.log("modal de validacion")
        if (!domain) {
            setError("The domain to validate was not found.");
            return;
        }

        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch("/api/organization/validation", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    domain,
                    method,
                }),
            });

            const data = await response.json().catch(() => ({}))
            if (!response.ok) {
                setError(data.message || "The organization could not be validated.");
                toast.error(error)
                return;
            }

            setSuccess(data?.message || "Validation requested successfully.");
            onValidated();
            onOpenChange(false);
            toast.success("Organization validated")
        } catch (err) {
            console.error(err);
            setError("Error sending validation request. Please try again.");
            toast.error(error)
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetContent side="right" className="max-w-md">
                <SheetHeader>
                    <div className="flex items-start justify-between gap-4 bg-red-600/10 p-4 rounded-lg border-b border-zinc-800">
                        <div>
                            <SheetTitle>Organization Validation</SheetTitle>
                            <SheetDescription>{message}</SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <div className="space-y-4 px-4 ">
                    <div className="rounded-lg ">
                        <Label className="text-xs text-zinc-400 uppercase tracking-wider">
                            Domain to Validate
                        </Label>
                        <div className="mt-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100">
                            {domain || "N/A"}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs text-zinc-400 uppercase tracking-wider">Validation Method</Label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setMethod("http")}
                                className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${method === "http" ? "border-green-500 bg-green-500/10 text-green-200" : "border-zinc-800 bg-zinc-900 text-zinc-300"}`}
                            >
                                HTTP
                            </button>
                            <button
                                type="button"
                                onClick={() => setMethod("dns")}
                                className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${method === "dns" ? "border-green-500 bg-green-500/10 text-green-200" : "border-zinc-800 bg-zinc-900 text-zinc-300"}`}
                            >
                                DNS
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs text-zinc-400 uppercase tracking-wider">Validation Token</Label>
                        <pre className="overflow-x-auto rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100">
                            {tokenLoading ? "Loading token..." : tokenError || token || "No token available"}
                        </pre>
                    </div>

                    <div className="rounded-md border border-zinc-800 bg-zinc-900/60 px-3 py-3 text-sm text-zinc-300">
                        {method === "http" ? (
                            <>
                                <p className="font-medium text-zinc-100">HTTP verification</p>
                                <p className="mt-1">Create a plain-text file at <code className="text-zinc-100">https://{domain}/.well-known/radar.txt</code> and put only the validation token above in it.</p>
                            </>
                        ) : (
                            <>
                                <p className="font-medium text-zinc-100">DNS verification</p>
                                <p className="mt-1">Create a DNS TXT record for <code className="text-zinc-100">{domain}</code> and set its value to the validation token above. The record must contain the token exactly, without extra text.</p>
                            </>
                        )}
                    </div>

                    {success && (
                        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                            {success}
                        </div>
                    )}
                </div>

                <SheetFooter>
                    <div className="flex flex-col gap-3">
                        <Button
                            type="button"
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full bg-[#deff9a] text-black hover:bg-sky-400"
                        >
                            {submitting ? "Validating" : "Validate"}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            className="w-full"
                            onClick={() => handleOpenChange(false)}
                        >
                            Close
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
