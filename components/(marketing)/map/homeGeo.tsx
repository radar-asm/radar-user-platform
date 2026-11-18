// "use client"
// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// // The package does not currently ship TypeScript declarations.
// // @ts-expect-error Missing declaration file for react-simple-maps.
// import { ComposableMap, Geographies, Geography } from "react-simple-maps";

// const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// export interface CountryTargetMetric {
//     country: string;
//     totalTargets: number;
//     proxyTargets: number;
// }

// export type CountryTargetMetricList = CountryTargetMetric[];

// export function GeoDistributionSection({ geoData, isLoading }: { geoData: CountryTargetMetric[], isLoading: boolean }) {
//     const targetCountries = new Set(geoData.map((d) => d.country));

//     return (
//         <section className="w-full max-w-6xl mx-auto py-8 px-4 font-mono">

//             <div className="space-y-1">
//                 <p className="text-xs text-emerald-500 uppercase tracking-widest">geographic_telemetry</p>
//             </div>

//             <Card className="bg-black border-zinc-800 rounded-none overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.8)]">
//                 <CardHeader className="border-b border-zinc-800 bg-black py-4">
//                     <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
//                         <div>
//                             <CardTitle className="text-sm font-bold text-white uppercase tracking-wider">
//                                 [LOC_GEO] // Geographic Infrastructure Deployment
//                             </CardTitle>
//                             <p className="text-xs text-zinc-500 mt-1">Physical location observed across analyzed surface</p>
//                         </div>
//                         <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/10 text-[10px] rounded-none w-fit">
//                             {geoData.length} Countries Detected
//                         </Badge>
//                     </div>
//                 </CardHeader>

//                 <CardContent className="p-0 grid grid-cols-1 lg:grid-cols-3 bg-black">
//                     {/* Mapa interactivo */}
//                     <div className="lg:col-span-2 p-4 bg-[#020202] border-r border-zinc-900 flex items-center justify-center min-h-[300px]">
//                         {isLoading ? (
//                             <span className="text-xs text-zinc-500 animate-pulse">&gt; INITIALIZING_GEO_GRID...</span>
//                         ) : (
//                             <ComposableMap projectionConfig={{ scale: 140 }}>
//                                 <Geographies geography={GEO_URL}>
//                                     {({ geographies }: { geographies: any[] }) =>
//                                         geographies?.map((geo) => {
//                                             const isTarget = targetCountries.has(geo.properties.name);
//                                             return (
//                                                 <Geography
//                                                     key={geo.rsmKey}
//                                                     geography={geo}
//                                                     fill={isTarget ? "#10b981" : "#121212"}
//                                                     stroke="#1f2937"
//                                                     strokeWidth={0.4}
//                                                     style={{
//                                                         default: { outline: "none" },
//                                                         hover: { fill: isTarget ? "#059669" : "#27272a", outline: "none" },
//                                                         pressed: { outline: "none" },
//                                                     }}
//                                                 />
//                                             );
//                                         })
//                                     }
//                                 </Geographies>
//                             </ComposableMap>
//                         )}
//                     </div>

//                     {/* Lista lateral de concentración por región */}
//                     <div className="p-4 border-t lg:border-t-0 border-zinc-800 space-y-3 bg-black flex flex-col justify-between">
//                         <div>
//                             <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">
//                                 // CONCENTRATION BY REGION
//                             </div>
//                             <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
//                                 {geoData.map((item) => (
//                                     <div key={item?.country} className="flex items-center justify-between p-2 rounded-none bg-zinc-950 border border-zinc-900 hover:border-emerald-500/40 transition-colors">
//                                         <span className="text-xs text-zinc-300 font-mono">&gt; {item?.country}</span>
//                                         <div className="flex items-center gap-2 font-mono text-xs">
//                                             <span className="text-emerald-400 font-bold">{item?.totalTargets} targets</span>
//                                             {item?.proxyTargets > 0 && (
//                                                 <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[9px] px-1 py-0 rounded-none">
//                                                     {item?.proxyTargets} proxy
//                                                 </Badge>
//                                             )}
//                                         </div>
//                                     </div>
//                                 ))}
//                             </div>
//                         </div>
//                         <div className="pt-3 border-t border-zinc-900 text-[10px] text-zinc-600">
//                             STATUS: ROUTING TABLE SYNCHRONIZED
//                         </div>
//                     </div>
//                 </CardContent>
//             </Card>
//         </section>
//     );
// }