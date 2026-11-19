import { ArrowRight, Bell, BookOpen, BriefcaseBusiness, Camera, FileText, FolderOpen, GraduationCap, LifeBuoy, PenLine, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/components/esentora/content";
import type { SpaceTab } from "./shell";
import { parseStory } from "@/lib/trajetoria/story";
import { activeGrant } from "@/lib/ecosystem";
import { useReveal } from "@/hooks/use-reveal";
import { MemberCommand } from "./member-command";

type Data = {
  photoUrl: string | null;
  premium: boolean;
  profile: { name: string; goal: string; professional_area: string; professional_status: string; trajectory: unknown; story?: unknown };
  grants: { product: string; expires_at: string | null; revoked_at: string | null }[];
  tickets: { id: string; subject: string; status: string; updated_at: string }[];
  notifications: { id: string; title: string; created_at: string; read_at: string | null }[];
  materials: { id: string; title: string; product: string; updated_at: string; status?: string }[];
};

export function MemberOverview({ data, onTab }: { data: Data; onTab: (t: SpaceTab) => void }) {
  const ref = useReveal<HTMLDivElement>({ threshold: .06 });
  const story = parseStory(data.profile.story);
  const first = data.profile.name.trim().split(" ")[0] || "";
  const started = !!(story.summary.trim() || story.experiences.length || story.education.length || story.skills.length || story.projects.length);
  const owned = new Set(data.grants.filter(g => activeGrant(g)).map(g => g.product));
  const milestones = [
    ...story.experiences.filter(e => e.role.trim() || e.company.trim()).map(e => ({ id: `e-${e.id}`, title: e.role || e.company, detail: e.company, period: e.start, type: "Experiência", current: e.current })),
    ...story.education.filter(e => e.course.trim()).map(e => ({ id: `f-${e.id}`, title: e.course, detail: e.institution, period: e.start || e.end, type: "Formação", current: false })),
    ...story.projects.filter(p => p.title.trim()).map(p => ({ id: `p-${p.id}`, title: p.title, detail: p.role, period: p.period, type: "Projeto", current: false })),
  ].slice(-3);
  const activity = [
    ...data.notifications.map(n => ({ id: `n-${n.id}`, title: n.title, date: n.created_at, icon: Bell, tab: "notifications" as const })),
    ...data.materials.map(m => ({ id: `m-${m.id}`, title: m.title, date: m.updated_at, icon: FolderOpen, tab: "products" as const })),
    ...data.tickets.map(t => ({ id: `t-${t.id}`, title: t.subject, date: t.updated_at, icon: LifeBuoy, tab: "support" as const })),
  ].sort((a,b) => b.date.localeCompare(a.date)).slice(0,3);
  const essence = [
    { title: "Experiências", icon: BriefcaseBusiness, value: story.experiences.find(e => e.role.trim())?.role, empty: "O que você viveu e construiu." },
    { title: "Formação", icon: GraduationCap, value: story.education.find(e => e.course.trim())?.course, empty: "Os aprendizados que ficaram." },
    { title: "Competências", icon: Sparkles, value: story.skills.filter(s => s.name.trim()).slice(0,3).map(s => s.name).join(" · "), empty: "O que você faz do seu jeito." },
    { title: "Projetos", icon: FolderOpen, value: story.projects.find(p => p.title.trim())?.title, empty: "As ideias que ganharam forma." },
  ];
  return <div ref={ref} className="member-home">
    <section className={`member-welcome ${started ? "member-welcome-with-preview" : ""}`}>
      <div className="member-welcome-copy">
        <div className="member-eyebrow"><span className="member-live-dot" /> SEU ESPAÇO ESENTORA</div>
        <div className="member-greeting">
          <Button variant="ghost" className="member-portrait" onClick={() => onTab("settings")} aria-label="Alterar minha foto">
            {data.photoUrl ? <img src={data.photoUrl} alt="Sua foto" /> : <span>{(first[0] || "E").toUpperCase()}</span>}
            <Camera className="member-camera" />
          </Button>
          <div><p className="member-welcome-label">Que bom ter você aqui.</p><h1>Olá{first ? `, ${first}` : ""}.</h1></div>
        </div>
        <h2>Sua história merece<br />uma <em>presença.</em></h2>
        <p className="member-welcome-description">{started ? "Cada experiência que você conta revela um pouco mais de quem você é. Continue construindo sua apresentação." : "Tudo começa com o que você viveu. Vamos transformar suas experiências em uma apresentação que tem a sua essência."}</p>
        <div className="member-welcome-actions"><Button variant="aqua" size="xl" onClick={() => onTab("trajectory")}>{started ? "Continuar minha trajetória" : "Começar minha trajetória"}<ArrowRight /></Button><Button variant="onDeep" onClick={() => onTab("products")}>Explorar soluções <ArrowRight /></Button></div>
        <p className="member-welcome-foot"><BookOpen /> {data.profile.professional_area || "Seu próximo capítulo começa com você"}{data.profile.professional_area && data.profile.professional_status ? ` · ${data.profile.professional_status}` : ""}</p>
      </div>
      {started && <div className="member-preview-scene" aria-label="Prévia das suas informações">
        <span className="member-preview-caption">SUA HISTÓRIA, EM FORMA</span>
        <div className="member-paper member-paper-back" aria-hidden="true" />
        <div className="member-paper member-paper-front">
          <div className="member-paper-heading">{data.photoUrl && <img src={data.photoUrl} alt="" />}<div><h3>{data.profile.name}</h3><p>{data.profile.professional_area}</p></div></div>
          {story.summary && <div className="member-paper-section"><h4>Apresentação</h4><p>{story.summary}</p></div>}
          {story.experiences.length > 0 && <div className="member-paper-section"><h4>Experiências</h4>{story.experiences.slice(0,2).map(e => <div key={e.id}><strong>{e.role}</strong><p>{e.company}</p><p>{e.description}</p></div>)}</div>}
          {story.education.length > 0 && <div className="member-paper-section"><h4>Formação</h4><p>{story.education[0]?.course}</p><p>{story.education[0]?.institution}</p></div>}
          {!!story.skills.length && <div className="member-paper-section"><h4>Competências</h4><p>{story.skills.map(s => s.name).filter(Boolean).join(" · ")}</p></div>}
        </div>
        <Button variant="onDeep" className="member-preview-action" onClick={() => onTab("trajectory")}><PenLine /> Revisar minha apresentação</Button>
      </div>}
      <svg className="member-welcome-thread" viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 220 C150 220 190 65 360 100 S610 230 780 90 S990 10 1040 30" /></svg>
      <span className="member-welcome-index" aria-hidden="true">01 / SUA PRESENÇA</span>
    </section>

    <MemberCommand story={story} name={data.profile.name} owned={owned} onTab={onTab} />

    <section className="member-section reveal">
      <div className="member-section-heading"><div><p className="member-kicker">O FIO QUE CONECTA SUA HISTÓRIA</p><h2>Minha <em>trajetória.</em></h2></div><Button variant="ghost" onClick={() => onTab("trajectory")}>Editar minha história <ArrowRight /></Button></div>
      {milestones.length ? <ol className="member-timeline">{milestones.map(m => <li key={m.id}><span className={`member-milestone-dot ${m.current ? "member-live-dot" : ""}`} /><span className="member-kicker">{m.period || "Período a informar"}{m.current ? " · Atual" : ""}</span><h3>{m.title}</h3>{m.detail && <p>{m.detail}</p>}<small>{m.type}</small></li>)}</ol> : <div className="member-empty-timeline"><span className="member-empty-line" /><p className="font-display text-3xl">Sua história começa aqui.</p><p>Seu primeiro capítulo pode ser uma experiência, um aprendizado ou uma ideia.</p><Button variant="link" onClick={() => onTab("trajectory")}>Adicionar meu primeiro capítulo <ArrowRight /></Button></div>}
    </section>
    <section className="member-section reveal">
      <div className="member-section-heading"><div><p className="member-kicker">O QUE FAZ VOCÊ SER VOCÊ</p><h2>Sua <em>essência.</em></h2></div><span className="member-section-note">Uma história. Muitas possibilidades.</span></div>
      <div className="member-essence">{essence.map((e,i) => <Button key={e.title} variant="ghost" className="member-essence-item" onClick={() => onTab("trajectory")}><span className="member-essence-top"><e.icon /><small>0{i+1}</small></span><h3>{e.title}</h3><p>{e.value || e.empty}</p><span className="member-essence-link">{e.value ? "Revisar" : "Adicionar"} <ArrowRight /></span></Button>)}</div>
    </section>
    <section className="member-section member-percourse reveal">
      <div><div className="member-section-heading"><div><p className="member-kicker">DA HISTÓRIA À APRESENTAÇÃO</p><h2>Seu <em>percurso.</em></h2></div><Button variant="ghost" onClick={() => onTab("products")}>Abrir materiais <ArrowRight /></Button></div>
        {data.materials.length ? <div className="member-material-list">{data.materials.map(m => <Button variant="ghost" key={m.id} className="member-material" onClick={() => onTab("products")}><FileText /><span><strong>{m.title}</strong><small>{m.product.toUpperCase()} · {m.status === "delivered" ? "Entregue" : "Rascunho privado"}</small></span><ArrowRight /></Button>)}</div> : <div className="member-material-empty"><FileText /><div><h3>Sua próxima apresentação está por vir.</h3><p>Organize sua trajetória e dê forma ao seu primeiro material.</p><Button variant="link" onClick={() => onTab("trajectory")}>Preparar minha apresentação <ArrowRight /></Button></div></div>}
      </div>
      <aside className="member-updates"><p className="member-kicker">POR AQUI</p><h3>Últimas atualizações</h3>{activity.length ? activity.map(a => <Button variant="ghost" key={a.id} className="member-update" onClick={() => onTab(a.tab)}><a.icon /><span><strong>{a.title}</strong><small>{new Date(a.date).toLocaleDateString("pt-BR")}</small></span><ArrowRight /></Button>) : <p>Quando sua história ganhar um novo capítulo, as novidades estarão aqui.</p>}<Button variant="link" onClick={() => onTab("support")}><LifeBuoy /> Conversar com a ESENTORA</Button></aside>
    </section>
    <section className="member-solutions-band reveal"><div><p className="member-kicker">AMPLIE SUA PRESENÇA</p><h2>Encontre sua próxima <em>forma de se apresentar.</em></h2></div><div className="member-solution-links">{PRODUCTS.map(p => <Button variant="ghost" key={p.id} onClick={() => onTab("products")}><span>{p.name}</span>{owned.has(p.id) ? <small>Ativo</small> : <ArrowRight />}</Button>)}</div></section>
  </div>;
}
