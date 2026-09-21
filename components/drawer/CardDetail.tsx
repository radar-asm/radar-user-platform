import { NetworkPort } from '@/app/types';
import { Badge } from "../ui/badge";



function CardDetail({ p }: { p: NetworkPort }) {
  return (
    <div className="flex flex-col gap-1.5 p-2.5 rounded-lg border border-zinc-900 bg-zinc-900/20 font-mono text-xs">
      <div className="flex justify-between items-center">
        <span className="text-[#deff9a] font-bold text-[11px]">
          PORT {p.port}
        </span>
        <Badge
          variant="outline"
          className="bg-zinc-950 text-zinc-400 border-zinc-800 px-1.5 py-0 text-[10px]"
        >
          {p.service}
        </Badge>
      </div>
      <div className="grid grid-cols-2 gap-x-2 text-[10px] text-zinc-500">
        <span>Protocol: {p.protocol}</span>
        <span>Transport: {p.transport}</span>
      </div>
      {p.version && (
        <div className="text-zinc-500 text-[10px] bg-zinc-950/60 p-1.5 rounded border border-zinc-900/40 text-left overflow-x-auto whitespace-pre-wrap">
          {p.version}
        </div>
      )}
    </div>
  );
}

export default CardDetail;