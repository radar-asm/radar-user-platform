import { NetworkPort } from '@/app/types';
import { Badge } from "../ui/badge";



function CardDetail({ p }: { p: NetworkPort }) {
  return (
    <div className="flex flex-col gap-1.5 p-2.5 rounded-none border border-zinc-900 bg-zinc-900/20 font-mono text-[0.8em] md:text-sm">
      <div className="flex justify-between items-center">
        <span className="text-[#deff9a] font-bold">
          PORT {p.port}
        </span>
        <Badge
          variant="outline"
          className="bg-zinc-950 text-zinc-400 border-blue-800 px-1.5 py-0"
        >
          {p.service}
        </Badge>
      </div>
      <div className="flex flex-col gap-1.5 text-zinc-500 md:flex-row md:justify-between md:items-center">
        <span>Protocol: {p.protocol}</span>
        <span>Transport: {p.transport}</span>
      </div>
      {p.version && (
        <div className="text-green-200 md:text-xs   text-left overflow-x-auto whitespace-pre-wrap">
          {p.version}
        </div>
      )}
    </div>
  );
}

export default CardDetail;