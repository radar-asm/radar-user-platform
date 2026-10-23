import Link from 'next/link';
import { useSearchParams } from "next/navigation";
import type { History, DeltaPageProps } from "@/app/types";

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
        <div className="flex flex-wrap gap-2" aria-label="Select a scan by ID and date">
            {history.map((scan: History) => {
                const isSelected = selectedId === scan.id;
                const params = new URLSearchParams(searchParams.toString());
                params.set("targetId", scan.id.toString());

                return (

                    <Link href={`?${params.toString()}`}
                        key={scan.id}
                        aria-current={isSelected ? "page" : undefined}
                        className={`flex min-h-10 items-center gap-2 rounded-none border px-3 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${isSelected
                            ? "border-emerald-500/60 bg-zinc-900/50 text-emerald-300 "
                            : "border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-900 "
                            }`} >
                        <> <span className="font-mono text-xs font-semibold w-15">Scan #{scan.id}</span>
                            <span className="text-xs text-zinc-500 hidden md:flex">{formatScanDate(scan.createdAt)}</span>
                        </>
                    </Link>

                );
            })}
        </div>

    )
}