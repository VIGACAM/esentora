import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/components/esentora/content";
import { CHAPTERS, chapterState, storyCompletion, type Story } from "@/lib/trajetoria/story";
import type { SpaceTab } from "./shell";

const STATE_LABEL = { vazio: "A escrever", rascunho: "Em construção", completo: "Escrito" } as const;
const STATE_VALUE = { vazio: 0.12, rascunho: 0.55, completo: 1 } as const;

/** Intelligent widgets built only from the member's real trajectory and grants. */
export function MemberCommand({ story, name, owned, onTab }: { story: Story; name: string; owned: Set<string>; onTab: (t: SpaceTab) => void }) {
  const chapters = useMemo(() => CHAPTERS.map(c => ({ ...c, state: chapterState(story, c.id) })), [story]);
  const [focus, setFocus] = useState(() => chapters.findIndex(c => c.state !== "completo"));
  const active = chapters[focus >= 0 ? focus : 0]!;
  const completion = storyCompletion(story);
  const next = chapters.find(c => c.state !== "completo");

  // Wave chart geometry
  const W = 560, H = 190, pad = 24;
  const pts = chapters.map((c, i) => [pad + (i * (W - pad * 2)) / (chapters.length - 1), H - 26 - STATE_VALUE[c.state] * (H - 60)] as const);
  const line = pts.reduce((d, [x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = pts[i - 1]!; const mx = (px + x) / 2;
    return `${d} C${mx} ${py} ${mx} ${y} ${x} ${y}`;
  }, "");
  const area = `${line} L${W - pad} ${H} L${pad} ${H} Z`;
  const fp = pts[focus >= 0 ? focus : 0]!;

  return <section className="mc-grid" aria-label="Painel da sua trajetória">
    {/* Ask bar */}
    <form className="mc-ask mc-card" onSubmit={e => { e.preventDefault(); onTab("trajectory"); }}>
      <Sparkles className="mc-ask-icon" />
      <input aria-label="Pergunte sobre sua trajetória" placeholder={next ? `Que tal escrever "${next.name}"? ${next.prompt}` : "Sua história está escrita. Revise ou adapte para uma vaga."} />
      <Button type="submit" variant="aqua" size="sm">Escrever com apoio <ArrowRight /></Button>
    </form>

    {/* Constellation */}
    <article className="mc-card mc-constellation">
      <header className="mc-head"><div><p className="mc-kicker">CONSTELAÇÃO DA SUA HISTÓRIA</p><h3>Sete capítulos, um <em>fio.</em></h3></div><span className="mc-chip">{STATE_LABEL[active.state]}</span></header>
      <div className="mc-orbit">
        <svg viewBox="0 0 420 300" className="mc-threads" aria-hidden="true">
          {chapters.map((c, i) => { const y = 24 + i * 42; return <path key={c.id} className={`mc-thread mc-thread-${c.state} ${i === focus ? "is-focus" : ""}`} style={{ animationDelay: `${i * 90}ms` }} d={`M110 150 C200 150 200 ${y} 290 ${y}`} />; })}
        </svg>
        <div className="mc-core"><span className="mc-core-ring" /><span className="mc-core-orb" /><strong>{name.split(" ")[0] || "Você"}</strong><small>{completion ? "Sua trajetória" : "Primeiro capítulo"}</small></div>
        <ul className="mc-nodes">{chapters.map((c, i) => <li key={c.id} style={{ top: `${(24 + i * 42) / 3}%`, animationDelay: `${200 + i * 70}ms` }}>
          <button type="button" className={`mc-node mc-node-${c.state} ${i === focus ? "is-focus" : ""}`} onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)} onClick={() => onTab("trajectory")}><span className="mc-node-dot" />{c.name}</button>
        </li>)}</ul>
      </div>
      <footer className="mc-foot"><p>{active.prompt}</p><Button variant="onDeep" size="sm" onClick={() => onTab("trajectory")}>Abrir capítulo <ArrowUpRight /></Button></footer>
    </article>

    {/* Wave */}
    <article className="mc-card mc-wave">
      <header className="mc-head"><div><p className="mc-kicker">RELEVO DA SUA TRAJETÓRIA</p><h3>Onde sua história já tem <em>forma.</em></h3></div></header>
      <div className="mc-wave-plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="mc-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--aqua)" stopOpacity=".35" /><stop offset="1" stopColor="var(--aqua)" stopOpacity="0" /></linearGradient></defs>
          {[0, 1, 2, 3].map(g => <line key={g} x1={pad} x2={W - pad} y1={34 + g * 40} y2={34 + g * 40} className="mc-grid-line" />)}
          <path d={area} fill="url(#mc-fill)" className="mc-area" />
          <path d={line} className="mc-line" pathLength={1} />
          <line x1={fp[0]} x2={fp[0]} y1={fp[1]} y2={H} className="mc-cursor" />
          <circle cx={fp[0]} cy={fp[1]} r="7" className="mc-dot" />
        </svg>
        <div className="mc-tip" style={{ left: `${(fp[0] / W) * 100}%`, top: `${(fp[1] / H) * 100}%`, transform: `translate(${fp[0] > W * .7 ? "-100%" : fp[0] < W * .3 ? "0%" : "-50%"}, calc(-100% - 16px))` }}><small>{active.name}</small><strong>{STATE_LABEL[active.state]}</strong></div>
      </div>
      <div className="mc-wave-axis">{chapters.map((c, i) => <button type="button" key={c.id} className={i === focus ? "is-focus" : ""} onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)} onClick={() => setFocus(i)}>{c.name.slice(0, 4)}</button>)}</div>
    </article>

    {/* Solutions */}
    <article className="mc-card mc-solutions">
      <header className="mc-head"><div><p className="mc-kicker">SUAS FORMAS DE PRESENÇA</p><h3>Soluções</h3></div><Button variant="ghost" size="sm" onClick={() => onTab("products")}>Ver todas <ArrowRight /></Button></header>
      <div className="mc-tiles">{PRODUCTS.slice(0, 6).map((p, i) => <button type="button" key={p.id} className={`mc-tile ${owned.has(p.id) ? "is-owned" : ""}`} style={{ animationDelay: `${i * 60}ms` }} onClick={() => onTab("products")}>
        <span className="mc-tile-name">{p.name}</span><small>{owned.has(p.id) ? "Ativo no seu espaço" : "Conhecer"}</small><ArrowUpRight className="mc-tile-arrow" />
      </button>)}</div>
    </article>

    <button type="button" className="mc-card mc-search" onClick={() => onTab("support")}><Search /><span><strong>Precisa de ajuda?</strong><small>Converse com a equipe ESENTORA</small></span><ArrowRight /></button>
  </section>;
}
