import type { DeltaPageProps, History } from "@/app/types";
import Link from 'next/link';
import { useSearchParams } from "next/navigation";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

function formatScanDate(createdAt: string) {
    const date = new Date(createdAt);
    return Number.isNaN(date.getTime()) ? "Unknown date" : dateFormatter.format(date);
}

export function ClientDeltaComponent({ history }: DeltaPageProps) {
    const searchParams = useSearchParams();
    const targetId = searchParams.get("targetId");
    const selectedId = targetId ? Number(targetId) : null;

    return (
        <div className="flex flex-wrap gap-2.5 font-sans" aria-label="Select a scan by ID and date">
            {history.map((scan: History) => {
                const isSelected = selectedId === scan.id;
                const params = new URLSearchParams(searchParams.toString());
                params.set("targetId", scan.id.toString());

                return (
                    <Link
                        href={`?${params.toString()}`}
                        key={scan.id}
                        prefetch={true}
                        aria-current={isSelected ? "page" : undefined}
                        className={`flex min-h-10 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shadow-2xs cursor-pointer ${isSelected
                            ? "border-blue-600 bg-blue-50/80 text-blue-700 shadow-xs font-medium"
                            : "border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                    >
                        <span className="font-sans text-xs font-semibold">Scan #{scan.id}</span>
                        <span className={`text-xs hidden md:flex font-normal ${isSelected ? "text-blue-600/80" : "text-slate-400"}`}>
                            {formatScanDate(scan.createdAt)}
                        </span>
                    </Link>
                );
            })}
        </div>
    );
}