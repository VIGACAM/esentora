import { createFileRoute,useRouter,useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { memberAnnouncementOptions } from "@/lib/admin/modules.functions";
import { SpaceShell } from "@/components/ecosystem/shell";
import { Button } from "@/components/ui/button";
import { GlassPanel, QuietState } from "@/components/ecosystem/workbench";
import { useState } from "react";
import { ArrowUpRight, Megaphone, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
export const Route=createFileRoute("/_authenticated/comunidade")({
 loader:({context})=>context.queryClient.ensureQueryData(memberAnnouncementOptions),
 head:()=>({meta:[{title:"Comunidade — ESENTORA"},{name:"description",content:"Comunicados da comunidade ESENTORA para seus membros."},{property:"og:title",content:"Comunidade — ESENTORA"},{property:"og:description",content:"Novidades e comunicados no seu espaço ESENTORA."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 errorComponent:({error})=>{const router=useRouter();return <SpaceShell title="Comunidade indisponível"><p role="alert">{error instanceof Error?error.message:"Não foi possível abrir a comunidade."}</p><Button onClick={()=>router.invalidate()}>Tentar novamente</Button></SpaceShell>;},
 notFoundComponent:()=> <SpaceShell title="Comunidade não encontrada"><p>Nenhum conteúdo disponível.</p></SpaceShell>,
 component:CommunityPage,
});
function CommunityPage() {
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(memberAnnouncementOptions);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const visible = data.filter(a => `${a.title} ${a.body}`.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")));
  return <SpaceShell onTab={tab => navigate({ to: "/membros", search: { tab } })} title="Presenças que se conectam." subtitle="Comunicados da comunidade ESENTORA.">
    <div className="atelier-community-layout"><aside className="atelier-community-rail"><Megaphone /><h2>Da ESENTORA<br/>para você.</h2><p>Novidades e comunicados publicados pela nossa equipe.</p><Button variant="outline" onClick={() => navigate({ to: "/membros", search: { tab: "support" } })}>Conversar com a equipe<ArrowUpRight /></Button></aside>
      <div><div className="atelier-community-search"><Search /><Input aria-label="Buscar comunicados" placeholder="Buscar comunicados…" value={search} onChange={e => setSearch(e.target.value)} /></div>
        <div className="atelier-announcements">{visible.map(a => <GlassPanel key={a.id} eyebrow={new Date(a.updated_at).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })} title={a.title} className="atelier-announcement"><p className={expanded === a.id ? "atelier-announcement-body is-expanded" : "atelier-announcement-body"}>{a.body}</p><Button variant="ghost" size="sm" aria-expanded={expanded === a.id} onClick={() => setExpanded(expanded === a.id ? null : a.id)}>{expanded === a.id ? "Recolher comunicado" : "Ler comunicado"}<ArrowUpRight /></Button></GlassPanel>)}</div>
        {!visible.length && <GlassPanel><QuietState title={search ? "Nenhum comunicado encontrado." : "Um espaço para acompanhar."}>{search ? "Busque por outro assunto." : "Os comunicados aparecerão aqui quando forem publicados."}</QuietState></GlassPanel>}
      </div>
    </div>
  </SpaceShell>;
}
