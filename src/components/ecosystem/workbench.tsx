import { useId, useMemo, useState, type ReactNode } from "react";
import { ArrowUpRight, CalendarDays, Check, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAPTERS, chapterState, type ChapterId, type Story } from "@/lib/trajetoria/story";

export function GlassPanel({ title, eyebrow, action, children, className = "" }: { title?: string; eyebrow?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`atelier-panel ${className}`}>
    {(title || eyebrow || action) && <header className="atelier-panel-head"><div>{eyebrow && <p className="atelier-eyebrow">{eyebrow}</p>}{title && <h2>{title}</h2>}</div>{action}</header>}
    {children}
  </section>;
}

export function QuietState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="atelier-empty"><CircleDashed aria-hidden="true" /><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>;
}

export function ChapterRail({ story, active, onSelect }: { story: Story; active: string; onSelect: (id: ChapterId) => void }) {
  return <nav className="atelier-chapters" aria-label="Seções do currículo">{CHAPTERS.map((chapter, index) => {
    const state = chapterState(story, chapter.id);
    return <Button key={chapter.id} variant="ghost" className={`atelier-chapter ${active === chapter.id ? "is-active" : ""}`} aria-current={active === chapter.id ? "step" : undefined} onClick={() => onSelect(chapter.id)}>
      <span className={`atelier-chapter-index is-${state}`}>{state === "completo" ? <Check /> : String(index + 1).padStart(2, "0")}</span><span><strong>{chapter.name}</strong><small>{state === "completo" ? "Preenchido" : state === "rascunho" ? "Em edição" : "Adicionar informações"}</small></span><ArrowUpRight />
    </Button>;
  })}</nav>;
}

/** Counts actual dated records, never converts personal history into a score. */
export function CareerGraph({ story }: { story: Story }) {
  const id = useId();
  const [focus, setFocus] = useState<number | null>(null);
  const entries = useMemo(() => {
    const records = [
      ...story.experiences.filter(e => e.company || e.role).map(e => ({ date: e.start, title: e.role || e.company, detail: e.company, kind: "Experiência" })),
      ...story.education.filter(e => e.course || e.institution).map(e => ({ date: e.start, title: e.course || e.institution, detail: e.institution, kind: "Formação" })),
      ...story.projects.filter(e => e.title).map(e => ({ date: e.period, title: e.title, detail: e.role, kind: "Projeto" })),
    ];
    return records.flatMap(r => { const year = r.date.match(/(?:19|20)\d{2}/)?.[0]; return year ? [{ ...r, year: Number(year) }] : []; }).sort((a, b) => a.year - b.year);
  }, [story]);
  const groups = [...new Set(entries.map(e => e.year))].map(year => ({ year, records: entries.filter(e => e.year === year) }));
  const selected = groups[focus ?? groups.length - 1];
  const max = Math.max(1, ...groups.map(g => g.records.length));
  const points = groups.map((g, i) => ({ x: groups.length === 1 ? 300 : 24 + i * 552 / (groups.length - 1), y: 154 - g.records.length / max * 110 }));
  const path = points.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
  return <GlassPanel title="O desenho da sua trajetória" eyebrow="Experiências · formação · projetos" className="atelier-career">
    {groups.length ? <><div className="atelier-career-read"><CalendarDays /><span>{selected?.year}</span><p>{selected?.records.map(r => r.title).join(" · ")}</p></div>
      <svg viewBox="0 0 600 190" role="img" aria-label="Registros da trajetória por ano"><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--aqua)" stopOpacity=".25"/><stop offset="1" stopColor="var(--aqua)" stopOpacity="0"/></linearGradient></defs>{[44, 99, 154].map(y => <line key={y} x1="24" x2="576" y1={y} y2={y} className="atelier-chart-grid"/>)}<path d={`${path} L${points.at(-1)?.x ?? 300},180 L${points[0]?.x ?? 300},180 Z`} fill={`url(#${id})`}/><path d={path} className="atelier-chart-line" pathLength="1"/>{points.map((p,i) => <circle key={groups[i]?.year} cx={p.x} cy={p.y} r={selected?.year === groups[i]?.year ? 6 : 3} className="atelier-chart-point"/>)}</svg>
      <div className="atelier-chart-axis">{groups.map((g,i) => <Button key={g.year} variant="ghost" size="sm" aria-pressed={selected?.year === g.year} onClick={() => setFocus(i)}>{g.year}</Button>)}</div><p className="atelier-caption">Registros com data informada. A altura indica a quantidade de registros, não desempenho.</p></>
      : <QuietState title="Sua história começa aqui.">Adicione uma experiência, formação ou projeto com data para desenhar sua trajetória.</QuietState>}
  </GlassPanel>;
}