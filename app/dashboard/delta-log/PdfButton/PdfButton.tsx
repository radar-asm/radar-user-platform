"use client";

import * as React from "react";

type GenerateReportButtonProps = {
    scanId: string;
    token?: string;
};

export function GenerateReportButton({
    scanId,
}: GenerateReportButtonProps) {
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");

    const generateReport = async () => {
        if (!scanId || loading) return;

        setLoading(true);
        setError("");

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
            setError(err instanceof Error ? err.message : "Error al generar el reporte.");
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
                className="inline-flex items-center gap-2 rounded-md border border-zinc-800 px-3 py-2 text-xs text-zinc-400 transition-colors hover:border-amber-500/50 hover:text-amber-400"

            >
                {loading ? "Generating..." : "Generate Report"}
            </button>
            {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        </div>
    );
}