import { ArrowRight, CircleCheck, Lightbulb, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QualityReport } from "@/lib/trajetoria/quality";
import { reviewStory } from "@/lib/trajetoria/recruitment";
import type { ChapterId, Story } from "@/lib/trajetoria/story";

/** Recruiter-style review: priorities first, then transparent criteria. */
export function QualityPanel({ report, story, onGo }: { report: QualityReport; story?: Story; onGo?: (c: ChapterId) => void }) {
  const issues = story ? reviewStory(story) : [];
  return (
    <section className="atelier-panel">
      <header className="recruit-review-head">
        <div><p className="atelier-eyebrow">REVISÃO PROFISSIONAL</p><h2>O que uma recrutadora leria primeiro.</h2><p>Prioridades práticas a partir do que você registrou. É uma referência de qualidade, nunca uma garantia de contratação.</p></div>
        <div className="recruit-score"><strong>{report.total}</strong><span>de 100 pontos</span></div>
      </header>
      {story && (
        <div className="recruit-priorities">
          <p className="atelier-eyebrow">PRÓXIMAS AÇÕES</p>
          {issues.length ? issues.slice(0, 6).map(i => (
            <article key={i.id} className="recruit-issue"><ScanSearch /><div><h3>{i.title}</h3><p>{i.detail}</p></div>{onGo && <Button variant="ghost" onClick={() => onGo(i.chapter)}>Revisar<ArrowRight className="size-4" /></Button>}</article>
          )) : <p className="atelier-caption">Nenhuma pendência estrutural encontrada. Revise o conteúdo antes de enviar.</p>}
        </div>
      )}
      <div className="recruit-criteria">
        {report.criteria.map(c => (
          <article key={c.id} className="recruit-criterion">
            <header><h3>{c.name}</h3><span>{c.score}/{c.max}</span></header>
            <div className="recruit-meter"><div style={{ width: `${(c.score / c.max) * 100}%` }} /></div>
            <p>{c.justification}</p>
            <ul>{c.recommendations.length ? c.recommendations.map(r => <li key={r}><Lightbulb />{r}</li>) : <li><CircleCheck />Nada a ajustar neste critério.</li>}</ul>
          </article>
        ))}
      </div>
    </section>
  );
}
