import { createFileRoute,useNavigate,useRouter } from "@tanstack/react-router";
import { MembersModule } from "@/components/admin/central/connected-modules";
import { memberFilters } from "@/lib/admin/module-data";
import { memberPageOptions } from "@/lib/admin/modules.functions";
import { Button } from "@/components/ui/button";
export const Route=createFileRoute("/_authenticated/admin/members")({
 validateSearch:(s:Record<string,unknown>):{q?:string;state?:"all"|"active"|"suspended"|"pending";page?:number;record?:string|undefined}=>memberFilters.parse(s),
 loaderDeps:({search})=>memberFilters.parse(search),
 loader:({context,deps})=>context.queryClient.ensureQueryData(memberPageOptions(deps)),
 head:()=>({meta:[{title:"Membros — Central ESENTORA"},{name:"description",content:"Gestão de membros na Central ESENTORA."},{property:"og:title",content:"Membros — ESENTORA"},{property:"og:description",content:"Central administrativa de membros."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
 errorComponent:({error})=>{const router=useRouter();return <div role="alert"><p>{error instanceof Error?error.message:"Não foi possível carregar esta área."}</p><Button onClick={()=>router.invalidate()}>Tentar novamente</Button></div>;},
 notFoundComponent:()=> <p>Membro não encontrado.</p>,
});
function Page(){const filters=memberFilters.parse(Route.useSearch());const navigate=useNavigate({from:Route.fullPath});return <MembersModule filters={filters} onChange={v=>navigate({search:v})}/>;}
