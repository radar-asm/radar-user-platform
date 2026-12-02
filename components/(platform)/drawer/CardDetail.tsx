import type { NetworkPort } from "@/app/types";
import { Badge } from "@/components/ui/badge";

function CardDetail({ p }: { p: NetworkPort }) {
  return (
    <div className="flex flex-col gap-2 p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 font-sans text-xs md:text-sm shadow-2xs">
      <div className="flex justify-between items-center">
        <span className="text-slate-800 font-semibold font-mono text-xs">
          PORT {p.port}
        </span>
        <Badge
          variant="outline"
          className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg font-sans text-[10px] font-medium"
        >
          {p.service}
        </Badge>
      </div>
      <div className="flex flex-col gap-1 text-slate-500 md:flex-row md:justify-between md:items-center text-xs font-sans">
        <span>
          Protocol:{" "}
          <strong className="text-slate-700 font-medium">{p.protocol}</strong>
        </span>
        <span>
          Transport:{" "}
          <strong className="text-slate-700 font-medium">{p.transport}</strong>
        </span>
      </div>
      {p.version ? (
        <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 font-mono text-[11px] text-slate-700 text-left overflow-x-auto whitespace-pre-wrap shadow-2xs">
          {p.version}
        </div>
      ) : null}
    </div>
  );
}

export default CardDetail;
