"use client";

import * as React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiUrl } from "@/helpers/api";
import { XIcon } from "lucide-react";
import { toast } from 'sonner';

interface OrgValidationModalProps {
    open: boolean;
    domain: string;
    message: string;
    onOpenChange: (open: boolean) => void;
    onValidated: () => void;
}

export default function OrgValidationModal({
    open,
    domain,
    message,
    onOpenChange,
    onValidated,
}: OrgValidationModalProps) {
    const [method, setMethod] = React.useState<"http" | "dns">("http");
    const [demoBypass, setDemoBypass] = React.useState(false);
    const [submitting, setSubmitting] = React.useState(false);
    const [error, setError] = React.useState<string>("");
    const [success, setSuccess] = React.useState<string>("");

    React.useEffect(() => {
        if (!open) {
            setMethod("http");
            setDemoBypass(false);
            setSubmitting(false);
            setError("");
            setSuccess("");
        }
    }, [open]);

    const handleSubmit = async () => {
        if (!domain) {
            setError("No se encontró el dominio a validar.");
            return;
        }

        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch("/api/validation", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    domain,
                    method,
                    demoBypass,
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                setError(data?.message || "No se pudo validar la organización.");
                return;
            }

            setSuccess(data?.message || "Validación solicitada correctamente.");
            onValidated();
            onOpenChange(false);
            toast.success("Organización validada")
        } catch (err) {
            console.error(err);
            setError("Error al enviar la validación. Intenta nuevamente.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="max-w-md">
                <SheetHeader>
                    <div className="flex items-start justify-between gap-4 bg-red-600/10 p-4 rounded-lg border-b border-zinc-800">
                        <div>
                            <SheetTitle>Validación de organización</SheetTitle>
                            <SheetDescription>{message}</SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <div className="space-y-4 px-4 ">
                    <div className="rounded-lg ">
                        <Label className="text-xs text-zinc-400 uppercase tracking-wider">
                            Dominio a validar
                        </Label>
                        <div className="mt-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100">
                            {domain || "N/A"}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs text-zinc-400 uppercase tracking-wider">Método de validación</Label>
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

                    <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                        <input
                            id="demoBypass"
                            type="checkbox"
                            checked={demoBypass}
                            onChange={(event) => setDemoBypass(event.target.checked)}
                            className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-green-400 focus:ring-green-400"
                        />
                        <div>
                            <Label htmlFor="demoBypass" className="text-sm font-medium text-zinc-200">
                                Solicitud demo
                            </Label>
                            <p className="text-xs text-zinc-500">Simular la validación para la demo (bypass de flujo).</p>
                        </div>
                    </div>

                    {error ? (
                        <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                            {error}
                        </div>
                    ) : null}
                    {success ? (
                        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                            {success}
                        </div>
                    ) : null}
                </div>

                <SheetFooter>
                    <div className="flex flex-col gap-3">
                        <Button
                            type="button"
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full bg-[#deff9a] text-black hover:bg-sky-400"
                        >
                            {submitting ? "Enviando validación..." : "Enviar validación"}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            className="w-full"
                            onClick={() => onOpenChange(false)}
                        >
                            Cerrar
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
