"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type MetricCard = {
  id: number
  title: string
  bigNumber: number | string
  greyText: string
}
const CARDS_INFO_MOCK: MetricCard[] = [
  {
    id:1,
    title:"global risk score",
    bigNumber:74,
    greyText:"+12% from last scan"
  }, {
    id:2,
    title:"total assets discovered",
    bigNumber:1234,
    greyText:"+12% from last scan"
  }, {
    id:3,
    title:"critical vulnerabilities",
    bigNumber:18,
    greyText:"+12% from last scan"
  }, {
    id:4,
    title:"server identity verification",
    bigNumber:74,
    greyText:"+12% from last scan"
  },
]

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      {/* El Grid contenedor que maneja la responsividad */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {CARDS_INFO_MOCK.map((item) => (
          <Card key={item.id} className="bg-zinc-950 border-zinc-800">
            {/* Shadcn exige CardHeader para separar semánticamente el título */}
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {item.title}
              </CardTitle>
            </CardHeader>
            
            {/* El CardContent aloja el impacto visual del número */}
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-white flex flex-row items-center justify-between space-y-0">
              <div >
                {item.bigNumber}
                </div>
                <span>*</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {item.greyText}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card  className="bg-zinc-950 border-zinc-800 ">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
      ACTIVE SCAN CONTROL PANEL
     
      </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
       <Card>
       <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
             SCAN INITIATION
             </CardTitle>
             <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
             60%
             </CardTitle>
       </CardHeader>
      <CardContent className="space-y-4">
       <Card>
       empresa.com
       </Card>
       <Button className="w-full">START SURFACE SCAN</Button>
       <div className="space-y-4">
       <div>
       Phase1:Domain Ingest
       </div>
 <div>
       Phase2:DNS Map
       </div>
 <div>
       Phase3:Network Fingerprinting
       </div>
       </div>
       </CardContent>
       </Card>
       <Card>
<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
             SCAN SCHEDULER
             </CardTitle>
       </CardHeader>
      
       </Card>
      </CardContent>
      </Card>
    </section>
  )
}
