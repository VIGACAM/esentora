import { createFileRoute,useNavigate,useRouter } from "@tanstack/react-router";
import { CommunityModule } from "@/components/admin/central/connected-modules";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { catalogOptions,announcementOptions,reportOptions } from "@/lib/admin/modules.functions";
const today=()=>new Date().toISOString().slice(0,10);
export const Route=createFileRoute("/_authenticated/admin/community")({
 validateSearch:(s:Record<string,unknown>):{from?:string;to?:string;record?:string}=>({from:z.string().date().catch(new Date(Date.now()-29*86400000).toISOString().slice(0,10)).parse(s["from"]),to:z.string().date().catch(today()).parse(s["to"]),record:typeof s["record"]==="string"?s["record"]:undefined}),
 loaderDeps:({search})=>({from:(search.from??today())+"T00:00:00.000Z",to:(search.to??today())+"T23:59:59.999Z"}),
 loader:({context,deps})=>Promise.all([context.queryClient.ensureQueryData(announcementOptions),context.queryClient.ensureQueryData(reportOptions("community",deps))]),
 head:()=>({meta:[{title:"Comunidade — Central ESENTORA"},{name:"description",content:"Gestão de comunidade na Central ESENTORA."},{property:"og:title",content:"Comunidade — ESENTORA"},{property:"og:description",content:"Central administrativa de comunidade."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
 errorComponent:({error})=>{const router=useRouter();return <div role="alert"><p>{error.message}</p><Button onClick={()=>router.invalidate()}>Tentar novamente</Button></div>;},
 notFoundComponent:()=> <p>Comunidade não encontrados.</p>,
});
function Page(){const s=Route.useSearch();const navigate=useNavigate({from:Route.fullPath});const period={from:(s.from??today())+"T00:00:00.000Z",to:(s.to??today())+"T23:59:59.999Z"};return <CommunityModule period={period}/>;}