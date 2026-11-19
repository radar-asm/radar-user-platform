"use client";

import * as React from "react";
import { toast } from 'sonner';

type GenerateReportButtonProps = {
    scanId: string;
    token?: string;
};

export function GenerateReportButton({
    scanId,
}: GenerateReportButtonProps) {
    const [loading, setLoading] = React.useState(false);
    const generateReport = async () => {
        if (!scanId || loading) return;

        setLoading(true);

        try {
            const response = await fetch(
                `/api/scan/report?scanId=${encodeURIComponent(scanId)}`,
                {
                    method: "GET",
                    credentials: "include"
                },
            );

            if (!response.ok) {
                throw new Error("No se pudo generar el reporte.");
            }

            const pdf = await response.blob();
            const url = URL.createObjectURL(pdf);
            const link = document.createElement("a");

            link.href = url;
            link.download = `scan-${scanId}-report.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            toast.error("Something went wrong generating report")
            console.log(err)
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <button
                type="button"
                onClick={generateReport}
                disabled={!scanId || loading}
                className="inline-flex items-center gap-2 rounded-none border border-zinc-800 px-3 py-2 text-xs text-black transition-colors hover:border-emerald-500/50  bg-emerald-500 cursor-pointer"

            >
                {loading ? "Generating..." : "Generate Report"}
            </button>

        </div>
    );
}