"use client"
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
// The package does not currently ship TypeScript declarations.
// @ts-expect-error Missing declaration file for react-simple-maps.
import { ComposableMap, Geographies, Geography } from "react-simple-maps";

// TopoJSON simplificado del mundo
const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
export interface CountryTargetMetric {
    country: string;
    totalTargets: number;
    proxyTargets: number;
}

export type CountryTargetMetricList = CountryTargetMetric[];
export function GeoDistributionSection({ geoData, isLoading }: { geoData: CountryTargetMetric[], isLoading: false }) {
    console.log(isLoading, geoData)
    const targetCountries = new Set(geoData.map((d) => d.country));


    return (
        <section className="w-full max-w-6xl mx-auto py-8 px-4">
            <div className="space-y-2 text-center md:text-left">
                <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-950/20 px-3 py-1 text-xs">
                    Public Network Telemetry
                </Badge>
            </div>
            <Card className="bg-[#0b0f17] border-zinc-800/80 overflow-hidden">
                <CardHeader className="border-b border-zinc-800/50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div>
                            <CardTitle className="text-base font-semibold text-white">Geographic Infrastructure Deployment</CardTitle>
                            <p className="text-xs text-zinc-400 mt-1">Physical location observed across analyzed surface</p>
                        </div>
                        <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-950/20 text-xs w-fit">
                            {geoData.length} Countries Detected
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="p-0 grid grid-cols-1 lg:grid-cols-3">
                    <div className="lg:col-span-2 p-4 bg-[#08090a] flex items-center justify-center min-h-[300px]">
                        {isLoading ? <>asdadsaasd</> :
                            <ComposableMap projectionConfig={{ scale: 140 }}>
                                <Geographies geography={GEO_URL}>
                                    {({ geographies }: { geographies: CountryTargetMetric[] }) =>
                                        geographies?.map((geo: any) => {
                                            const isTarget = targetCountries.has(geo.properties.name);
                                            return (
                                                <Geography
                                                    key={geo.rsmKey}
                                                    geography={geo}
                                                    fill={isTarget ? "#00e699" : "#1a202c"}
                                                    stroke="#0d1117"
                                                    strokeWidth={0.5}
                                                    style={{
                                                        default: { outline: "none" },
                                                        hover: { fill: isTarget ? "#10b981" : "#2d3748", outline: "none" },
                                                        pressed: { outline: "none" },
                                                    }}
                                                />
                                            );
                                        })
                                    }
                                </Geographies>
                            </ComposableMap>
                        }
                    </div>

                    <div className="p-4 border-t lg:border-t-0 lg:border-l border-zinc-800/80 space-y-3 bg-[#0b0f17]">
                        <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                            CONCENTRATION BY REGION
                        </div>
                        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                            {geoData.map((item) => (
                                <div key={item?.country} className="flex items-center justify-between p-2 rounded-md bg-[#08090a] border border-zinc-800/50">
                                    <span className="text-xs text-zinc-200 font-medium">{item?.country}</span>
                                    <div className="flex items-center gap-2 font-mono text-xs">
                                        <span className="text-white font-bold">{item?.totalTargets} targets</span>
                                        {item?.proxyTargets > 0 && (
                                            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] px-1.5 py-0">
                                                {item?.proxyTargets} proxy
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}