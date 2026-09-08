"use client";

import * as React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiUrl } from "@/helpers/api";
import { XIcon } from "lucide-react";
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
    const [error, setError] = React.useState<string>("");
    const [success, setSuccess] = React.useState<string>("");

    React.useEffect(() => {
        if (!open) {
            setMethod("http");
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
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                setError(data?.message || "No se pudo validar la organización.");
                toast.error(error)
                return;
            }

            setSuccess(data?.message || "Validación solicitada correctamente.");
            onValidated();
            onOpenChange(false);
            toast.success("Organización validada")
        } catch (err) {
            console.error(err);
            setError("Error al enviar la validación. Intenta nuevamente.");
            toast.error(error)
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

                    {success ?? (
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
