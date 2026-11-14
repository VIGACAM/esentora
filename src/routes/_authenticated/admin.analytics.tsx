import { createFileRoute,useNavigate,useRouter } from "@tanstack/react-router";
import { OperationalReport } from "@/components/admin/central/connected-modules";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { reportOptions } from "@/lib/admin/modules.functions";
const today=()=>new Date().toISOString().slice(0,10);
export const Route=createFileRoute("/_authenticated/admin/analytics")({
 validateSearch:(s:Record<string,unknown>):{from?:string;to?:string;record?:string|undefined}=>({from:z.string().date().catch(new Date(Date.now()-29*86400000).toISOString().slice(0,10)).parse(s["from"]),to:z.string().date().catch(today()).parse(s["to"]),record:typeof s["record"]==="string"?s["record"]:undefined}),
 loaderDeps:({search})=>({from:(search.from??today())+"T00:00:00.000Z",to:(search.to??today())+"T23:59:59.999Z"}),
 loader:({context,deps})=>context.queryClient.ensureQueryData(reportOptions("analytics",deps)),
 head:()=>({meta:[{title:"Dados e relatórios — Central ESENTORA"},{name:"description",content:"Gestão de dados e relatórios na Central ESENTORA."},{property:"og:title",content:"Dados e relatórios — ESENTORA"},{property:"og:description",content:"Central administrativa de dados e relatórios."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
 errorComponent:({error})=>{const router=useRouter();return <div role="alert"><p>{error instanceof Error?error.message:"Não foi possível carregar esta área."}</p><Button onClick={()=>router.invalidate()}>Tentar novamente</Button></div>;},
 notFoundComponent:()=> <p>Relatórios não encontrados.</p>,
});
function Page(){const s=Route.useSearch();const navigate=useNavigate({from:Route.fullPath});const period={from:(s.from??today())+"T00:00:00.000Z",to:(s.to??today())+"T23:59:59.999Z"};return <OperationalReport period={period} onPeriod={v=>navigate({search:prev=>({...prev,from:v.from.slice(0,10),to:v.to.slice(0,10)})})}/>;}