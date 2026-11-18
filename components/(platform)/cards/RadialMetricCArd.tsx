// import { ShieldAlert } from 'lucide-react';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';;
// import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts';

// export default function RadialMetricCard({ data, percentage, info, description }: { data: any, percentage: number, info: number, description: string }) {
//     return (
//         <Card className="bg-black border-zinc-800 rounded-none hover:border-zinc-700 transition-colors">
//             <CardHeader className="pb-0 border-b border-zinc-900 py-3">
//                 <CardTitle className="text-[10px] font-bold text-rose-400 uppercase tracking-widest flex justify-between items-center">
//                             // INSECURE_HEAD_ERR
//                     <ShieldAlert className="h-4 w-4 text-rose-500" />
//                 </CardTitle>
//             </CardHeader>
//             <CardContent className="flex flex-col items-center justify-center pt-4 pb-4">
//                 <div className="h-32 w-32 relative flex items-center justify-center">
//                     <ResponsiveContainer width="100%" height="100%">
//                         <RadialBarChart
//                             cx="50%"
//                             cy="50%"
//                             innerRadius="80%"
//                             outerRadius="100%"
//                             barSize={8}
//                             data={data}
//                             startAngle={90}
//                             endAngle={-270}
//                         >
//                             <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
//                             <RadialBar background={{ fill: "#121212" }} dataKey="value" cornerRadius={0} />
//                         </RadialBarChart>
//                     </ResponsiveContainer>
//                     <div className="absolute inset-0 flex flex-col items-center justify-center">
//                         <span className="text-2xl font-black text-white font-mono">
//                             {percentage}%
//                         </span>
//                     </div>
//                 </div>
//                 <p className="text-[11px] text-zinc-500 text-center mt-3 font-mono">
//                     &gt; {info} {description}
//                 </p>
//             </CardContent>
//         </Card>
//     )
// }
