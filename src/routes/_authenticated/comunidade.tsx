import { createFileRoute,useRouter,useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { memberAnnouncementOptions } from "@/lib/admin/modules.functions";
import { SpaceShell } from "@/components/ecosystem/shell";
import { Button } from "@/components/ui/button";
export const Route=createFileRoute("/_authenticated/comunidade")({
 loader:({context})=>context.queryClient.ensureQueryData(memberAnnouncementOptions),
 head:()=>({meta:[{title:"Comunidade — ESENTORA"},{name:"description",content:"Comunicados da comunidade ESENTORA para seus membros."},{property:"og:title",content:"Comunidade — ESENTORA"},{property:"og:description",content:"Novidades e comunicados no seu espaço ESENTORA."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 errorComponent:({error})=>{const router=useRouter();return <SpaceShell title="Comunidade indisponível"><p role="alert">{error instanceof Error?error.message:"Não foi possível abrir a comunidade."}</p><Button onClick={()=>router.invalidate()}>Tentar novamente</Button></SpaceShell>;},
 notFoundComponent:()=> <SpaceShell title="Comunidade não encontrada"><p>Nenhum conteúdo disponível.</p></SpaceShell>,
 component:CommunityPage,
});
function CommunityPage(){const navigate=useNavigate();const {data}=useSuspenseQuery(memberAnnouncementOptions);return <SpaceShell onTab={(tab)=>navigate({to:"/membros",search:{tab}})} title="Comunidade" subtitle="Comunicados da ESENTORA"><div className="max-w-3xl">{data.map(a=><article key={a.id} className="border-b border-border py-7"><p className="text-xs text-muted-foreground">{new Date(a.updated_at).toLocaleDateString("pt-BR")}</p><h2 className="mt-3 font-display text-3xl">{a.title}</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{a.body}</p></article>)}{!data.length&&<p className="py-8 text-muted-foreground">Nenhum comunicado publicado.</p>}</div></SpaceShell>;}