import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import gsap from "gsap";
import {
  ArrowRight, ArrowUpRight, Bell, BookOpen, Camera, FileText, FolderOpen, LifeBuoy, Mic, Send, Sparkles, Users, Wand2,
} from "lucide-react";
import { PRODUCTS } from "@/components/esentora/content";
import type { SpaceTab } from "./shell";
import { CHAPTERS, chapterState, parseStory, type ChapterState } from "@/lib/trajetoria/story";
import { activeGrant } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

type Data = {
  photoUrl: string | null;
  premium: boolean;
  profile: { name: string; goal: string; professional_area: string; professional_status: string; trajectory: unknown; story?: unknown };
  grants: { product: string; expires_at: string | null; revoked_at: string | null }[];
  tickets: { id: string; subject: string; status: string; updated_at: string }[];
  notifications: { id: string; title: string; created_at: string; read_at: string | null }[];
  materials: { id: string; title: string; product: string; updated_at: string; status?: string }[];
};

const stateLabel: Record<ChapterState, string> = { vazio: "A escrever", rascunho: "Em rascunho", completo: "Pronto" };
const year = (s?: string) => { const m = (s || "").match(/(19|20)\d{2}/); return m ? Number(m[0]) : null; };

/** Spotlight: tracks the pointer to light card edges. */
function spot(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function MemberOverview({ data, onTab }: { data: Data; onTab: (t: SpaceTab) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const story = parseStory(data.profile.story);
  const first = data.profile.name.trim().split(" ")[0] || "";
  const owned = new Set(data.grants.filter((g) => activeGrant(g)).map((g) => g.product));
  const chapters = CHAPTERS.map((c) => ({ ...c, state: chapterState(story, c.id) }));
  const ready = chapters.filter((c) => c.state === "completo").length;
  const drafts = chapters.filter((c) => c.state === "rascunho").length;
  const next = chapters.find((c) => c.state !== "completo");
  const [ask, setAsk] = useState("");
  const [hoverNode, setHoverNode] = useState<number | null>(null);

  // Real milestones by year → cumulative curve.
  const curve = useMemo(() => {
    const years = [
      ...story.experiences.map((e) => year(e.start)),
      ...story.education.map((e) => year(e.start) ?? year(e.end)),
      ...story.projects.map((p) => year(p.period)),
    ].filter((y): y is number => y !== null).sort();
    if (years.length < 2) return null;
    const min = years[0]!, max = Math.max(years[years.length - 1]!, min + 1);
    const pts: { y: number; total: number }[] = [];
    let total = 0;
    for (let y = min; y <= max; y++) { total += years.filter((v) => v === y).length; pts.push({ y, total }); }
    return pts;
  }, [story]);
  const [peak, setPeak] = useState<number | null>(null);

  const activity = [
    ...data.notifications.map((n) => ({ id: `n-${n.id}`, title: n.title, date: n.created_at, icon: Bell, tab: "notifications" as const, tag: "Aviso" })),
    ...data.materials.map((m) => ({ id: `m-${m.id}`, title: m.title, date: m.updated_at, icon: FolderOpen, tab: "products" as const, tag: m.product.toUpperCase() })),
    ...data.tickets.map((t) => ({ id: `t-${t.id}`, title: t.subject, date: t.updated_at, icon: LifeBuoy, tab: "support" as const, tag: "Suporte" })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".ux-w", { y: 28, opacity: 0, scale: 0.98, duration: 0.7, ease: "power3.out", stagger: 0.07 });
      gsap.from(".ux-graph-link", { strokeDashoffset: 400, duration: 1.4, ease: "power2.out", stagger: 0.06, delay: 0.3 });
      gsap.from(".ux-curve-line", { strokeDashoffset: 1600, duration: 1.8, ease: "power2.inOut", delay: 0.4 });
      gsap.from(".ux-gauge-arc", { strokeDashoffset: 302, duration: 1.4, ease: "power3.out", delay: 0.5 });
    }, root);
    return () => ctx.revert();
  }, []);

  function submitAsk(e: FormEvent) {
    e.preventDefault();
    onTab("trajectory");
  }

  // Constellation geometry
  const W = 560, H = 360, cx = 120, cy = H / 2;
  const nodes = chapters.map((c, i) => {
    const t = (i / (chapters.length - 1)) * Math.PI * 0.9 - Math.PI * 0.45;
    return { ...c, x: cx + 250 * Math.cos(t) + 30, y: cy + 160 * Math.sin(t) };
  });

  // Curve geometry
  const CWd = 640, CHt = 220;
  const path = curve ? (() => {
    const maxT = curve[curve.length - 1]!.total || 1;
    const p = curve.map((c, i) => ({ x: (i / (curve.length - 1)) * CWd, py: CHt - 20 - (c.total / maxT) * (CHt - 50), year: c.y, total: c.total }));
    let d = `M ${p[0]!.x} ${p[0]!.py}`;
    for (let i = 1; i < p.length; i++) { const a = p[i - 1]!, b = p[i]!; const mx = (a.x + b.x) / 2; d += ` C ${mx} ${a.py}, ${mx} ${b.py}, ${b.x} ${b.py}`; }
    return { d, p };
  })() : null;
  const active = path && peak !== null ? path.p[peak] : path?.p[path.p.length - 1];

  const gaugeLen = 302;
  const gaugeVal = (ready + drafts * 0.5) / chapters.length;

  return (
    <div ref={root} className="ux-dash">
      {/* HERO */}
      <section className="ux-w ux-hero" onMouseMove={spot}>
        <div className="ux-hero-glow" aria-hidden="true"><i /><i /><i /></div>
        <div className="ux-hero-grid" aria-hidden="true" />
        <div className="ux-hero-body">
          <div className="ux-hero-id">
            <button type="button" className="ux-hero-photo" onClick={() => onTab("settings")} aria-label="Alterar minha foto">
              {data.photoUrl ? <img src={data.photoUrl} alt="Sua foto" /> : <span>{(first[0] || "E").toUpperCase()}</span>}
              <Camera />
            </button>
            <div>
              <p className="ux-chip"><span className="ux-pulse" />{data.premium ? "Membro Premium" : "Membro ESENTORA"}</p>
              <h1>Olá{first ? <>, <em>{first}</em></> : ""}.</h1>
              <p className="ux-hero-meta">{[data.profile.professional_area, data.profile.professional_status].filter(Boolean).join(" · ") || "Seu próximo capítulo começa com você"}</p>
            </div>
          </div>
          <h2>Sua história merece <em>uma presença.</em></h2>
          <form className="ux-ask" onSubmit={submitAsk}>
            <Wand2 className="ux-ask-icon" />
            <input value={ask} onChange={(e) => setAsk(e.target.value)} placeholder={next ? `Vamos escrever “${next.name}”? ${next.prompt}` : "Peça uma sugestão para revisar sua trajetória…"} aria-label="Conversar sobre minha trajetória" />
            <span className="ux-ask-mic" aria-hidden="true"><Mic /></span>
            <button type="submit" aria-label="Abrir minha trajetória"><Send /></button>
          </form>
          <div className="ux-hero-actions">
            <button type="button" className="ux-btn-primary" onClick={() => onTab("trajectory")}>{ready || drafts ? "Continuar minha trajetória" : "Começar minha trajetória"} <ArrowRight /></button>
            <button type="button" className="ux-btn-ghost" onClick={() => navigate({ to: "/curriculos" })}><FileText /> Criar um currículo</button>
          </div>
        </div>
      </section>

      {/* GAUGE */}
      <section className="ux-w ux-card ux-gauge" onMouseMove={spot}>
        <header><p className="ux-card-title">Força da história</p><span className="ux-tag">{ready} de 7 prontos</span></header>
        <div className="ux-gauge-wrap">
          <svg viewBox="0 0 220 140" aria-hidden="true">
            <defs>
              <linearGradient id="uxg" x1="0" x2="1"><stop offset="0" className="ux-stop-a" /><stop offset="1" className="ux-stop-b" /></linearGradient>
              <filter id="uxblur"><feGaussianBlur stdDeviation="5" /></filter>
            </defs>
            <path d="M 14 126 A 96 96 0 0 1 206 126" className="ux-gauge-track" />
            <path d="M 14 126 A 96 96 0 0 1 206 126" className="ux-gauge-arc ux-gauge-blur" filter="url(#uxblur)" style={{ strokeDasharray: gaugeLen, strokeDashoffset: gaugeLen * (1 - gaugeVal) }} />
            <path d="M 14 126 A 96 96 0 0 1 206 126" className="ux-gauge-arc" stroke="url(#uxg)" style={{ strokeDasharray: gaugeLen, strokeDashoffset: gaugeLen * (1 - gaugeVal) }} />
          </svg>
          <div className="ux-gauge-center">
            <strong>{ready}<small>/7</small></strong>
            <span>capítulos prontos</span>
          </div>
        </div>
        <p className="ux-gauge-note">{next ? <>Próximo: <b>{next.name}</b> · {stateLabel[next.state]}</> : "Todos os capítulos estão prontos."}</p>
        <div className="ux-segments">{chapters.map((c) => <span key={c.id} className={`is-${c.state}`} title={`${c.name}: ${stateLabel[c.state]}`} />)}</div>
      </section>

      {/* CONSTELLATION */}
      <section className="ux-w ux-card ux-graph" onMouseMove={spot}>
        <header><div><p className="ux-card-title">Constelação da sua trajetória</p><p className="ux-card-sub">Cada capítulo conectado à sua essência</p></div>
          <button type="button" className="ux-round" onClick={() => onTab("trajectory")} aria-label="Abrir minha trajetória"><ArrowUpRight /></button></header>
        <div className="ux-graph-stage">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs><radialGradient id="uxcore"><stop offset="0" className="ux-stop-b" /><stop offset="1" className="ux-stop-none" /></radialGradient></defs>
            <circle cx={cx} cy={cy} r="110" className="ux-graph-halo" />
            <circle cx={cx} cy={cy} r="78" className="ux-graph-ring" />
            {nodes.map((n, i) => (
              <path key={n.id} d={`M ${cx} ${cy} C ${cx + 120} ${cy}, ${n.x - 140} ${n.y}, ${n.x - 12} ${n.y}`}
                className={cn("ux-graph-link", `is-${n.state}`, hoverNode === i && "is-hot")} />
            ))}
            <circle cx={cx} cy={cy} r="46" fill="url(#uxcore)" className="ux-graph-core" />
          </svg>
          <div className="ux-graph-center" style={{ left: `${(cx / W) * 100}%`, top: "50%" }}>
            {data.photoUrl ? <img src={data.photoUrl} alt="" /> : <span>{(first[0] || "E").toUpperCase()}</span>}
          </div>
          {nodes.map((n, i) => (
            <button key={n.id} type="button" className={cn("ux-node", `is-${n.state}`)}
              style={{ left: `${(n.x / W) * 100}%`, top: `${(n.y / H) * 100}%` }}
              onMouseEnter={() => setHoverNode(i)} onMouseLeave={() => setHoverNode(null)} onFocus={() => setHoverNode(i)} onBlur={() => setHoverNode(null)}
              onClick={() => onTab("trajectory")}>
              <i />{n.name}<small>{stateLabel[n.state]}</small>
            </button>
          ))}
        </div>
      </section>

      {/* PEAK CURVE */}
      <section className="ux-w ux-card ux-peak" onMouseMove={spot}>
        <div className="ux-peak-field" aria-hidden="true"><i /><i /><i /></div>
        <header><div><p className="ux-card-title">Curva da sua trajetória</p><p className="ux-card-sub">Marcos registrados ao longo dos anos</p></div>
          {active && <div className="ux-peak-read"><small>{active.year}</small><strong>{active.total}</strong><span>marcos acumulados</span></div>}</header>
        {path ? (
          <div className="ux-peak-chart" onMouseLeave={() => setPeak(null)}>
            <svg viewBox={`0 0 ${CWd} ${CHt}`} preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="uxarea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="ux-stop-b" /><stop offset="1" className="ux-stop-none" /></linearGradient></defs>
              {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={CWd} y1={CHt * g} y2={CHt * g} className="ux-peak-gridline" />)}
              <path d={`${path.d} L ${CWd} ${CHt} L 0 ${CHt} Z`} fill="url(#uxarea)" className="ux-curve-area" />
              <path d={path.d} className="ux-curve-line" />
              {active && <line x1={active.x} x2={active.x} y1={active.py} y2={CHt} className="ux-peak-guide" />}
            </svg>
            {active && <span className="ux-peak-dot" style={{ left: `${(active.x / CWd) * 100}%`, top: `calc((100% - 22px) * ${active.py / CHt})` }} />}
            <div className="ux-peak-hits">{path.p.map((pt, i) => <button key={pt.year} type="button" aria-label={`${pt.year}: ${pt.total} marcos`} onMouseEnter={() => setPeak(i)} onFocus={() => setPeak(i)} />)}</div>
            <div className="ux-peak-axis">{path.p.filter((_, i, a) => a.length <= 8 || i % Math.ceil(a.length / 8) === 0).map((pt) => <span key={pt.year}>{pt.year}</span>)}</div>
          </div>
        ) : (
          <div className="ux-peak-empty">
            <svg viewBox="0 0 640 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90 C160 90 200 60 320 70 S520 40 640 50" className="ux-curve-dashed" /></svg>
            <p className="ux-display">Sua história começa aqui.</p>
            <p>Adicione experiências, formações ou projetos com o ano para ver sua curva ganhar forma.</p>
            <button type="button" className="ux-link" onClick={() => onTab("trajectory")}>Adicionar meu primeiro marco <ArrowRight /></button>
          </div>
        )}
      </section>

      {/* QUICK TILES */}
      <section className="ux-w ux-tiles">
        {[
          { label: "Minha trajetória", sub: `${ready + drafts} de 7 iniciados`, icon: BookOpen, run: () => onTab("trajectory") },
          { label: "Currículos", sub: "Cinco modelos prontos", icon: FileText, run: () => navigate({ to: "/curriculos" }) },
          { label: "Comunidade", sub: "Comunicados da ESENTORA", icon: Users, run: () => navigate({ to: "/comunidade" }) },
          { label: "Suporte", sub: data.tickets.length ? `${data.tickets.length} conversa(s)` : "Fale com a equipe", icon: LifeBuoy, run: () => onTab("support") },
        ].map((t) => (
          <button key={t.label} type="button" className="ux-tile" onMouseMove={spot} onClick={t.run}>
            <span className="ux-tile-icon"><t.icon /></span>
            <span className="ux-tile-switch" aria-hidden="true"><i /></span>
            <strong>{t.label}</strong><small>{t.sub}</small>
          </button>
        ))}
      </section>

      {/* PRODUCTS */}
      <section className="ux-w ux-card ux-products" onMouseMove={spot}>
        <header><div><p className="ux-card-title">Suas soluções</p><p className="ux-card-sub">Uma história. Muitas formas de se apresentar.</p></div>
          <button type="button" className="ux-pill" onClick={() => onTab("products")}>Ver todas</button></header>
        <div className="ux-product-grid">
          {PRODUCTS.map((p) => (
            <button key={p.id} type="button" className={cn("ux-product", owned.has(p.id) && "is-owned")} onMouseMove={spot} onClick={() => onTab("products")}>
              <span className="ux-product-mark">{p.name.slice(0, 1)}</span>
              <strong>{p.name}</strong>
              <small>{owned.has(p.id) ? "Ativo" : "Conhecer"}</small>
              <ArrowUpRight className="ux-product-arrow" />
            </button>
          ))}
        </div>
      </section>

      {/* ACTIVITY */}
      <section className="ux-w ux-card ux-activity" onMouseMove={spot}>
        <header><p className="ux-card-title">Por aqui</p><Sparkles className="ux-card-icon" /></header>
        {activity.length ? (
          <ul>{activity.map((a) => (
            <li key={a.id}><button type="button" onClick={() => onTab(a.tab)}>
              <span className="ux-act-icon"><a.icon /></span>
              <span className="ux-act-text"><strong>{a.title}</strong><small>{a.tag} · {new Date(a.date).toLocaleDateString("pt-BR")}</small></span>
              <ArrowRight />
            </button></li>
          ))}</ul>
        ) : (
          <div className="ux-act-empty"><p>Quando sua história ganhar um novo capítulo, as novidades aparecem aqui.</p></div>
        )}
        <button type="button" className="ux-btn-soft" onClick={() => onTab("support")}><LifeBuoy /> Conversar com a ESENTORA</button>
      </section>
    </div>
  );
}
