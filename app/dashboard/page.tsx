import {
  DashboardClientComponent,
} from "@/components/dashboard/dashboardComponents";

async function getLatestHosts() {
       try {
          const res = await fetch("http://localhost:8080/api/scan/last", { cache: "no-store" });
          console.log(res)
          if (!res.ok) throw new Error("Error al traer hosts");
           return res.json();
         } catch (error) {
          console.error("❌ Error en Server Side Fetch:", error);
           return [];
        }
      }

export default async function DashboardPage() {
 const initialHosts = await getLatestHosts();
  return (
    <DashboardClientComponent initialHosts={initialHosts}/>
     );
}
