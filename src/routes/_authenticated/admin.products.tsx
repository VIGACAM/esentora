import { createFileRoute,useNavigate,useRouter } from "@tanstack/react-router";
import { ProductsModule } from "@/components/admin/central/connected-modules";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { catalogOptions,announcementOptions,reportOptions } from "@/lib/admin/modules.functions";
const today=()=>new Date().toISOString().slice(0,10);
export const Route=createFileRoute("/_authenticated/admin/products")({
 validateSearch:(s:Record<string,unknown>):{from?:string;to?:string;record?:string}=>({from:z.string().date().catch(new Date(Date.now()-29*86400000).toISOString().slice(0,10)).parse(s["from"]),to:z.string().date().catch(today()).parse(s["to"]),record:typeof s["record"]==="string"?s["record"]:undefined}),
 loaderDeps:({search})=>({from:(search.from??today())+"T00:00:00.000Z",to:(search.to??today())+"T23:59:59.999Z"}),
 loader:({context,deps})=>Promise.all([context.queryClient.ensureQueryData(catalogOptions),context.queryClient.ensureQueryData(reportOptions("products",deps))]),
 head:()=>({meta:[{title:"Produtos — Central ESENTORA"},{name:"description",content:"Gestão de produtos na Central ESENTORA."},{property:"og:title",content:"Produtos — ESENTORA"},{property:"og:description",content:"Central administrativa de produtos."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
 errorComponent:({error})=>{const router=useRouter();return <div role="alert"><p>{error.message}</p><Button onClick={()=>router.invalidate()}>Tentar novamente</Button></div>;},
 notFoundComponent:()=> <p>Produtos não encontrados.</p>,
});
function Page(){const s=Route.useSearch();const navigate=useNavigate({from:Route.fullPath});const period={from:(s.from??today())+"T00:00:00.000Z",to:(s.to??today())+"T23:59:59.999Z"};return <ProductsModule period={period}/>;}