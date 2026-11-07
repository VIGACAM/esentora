import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Film, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "./button";
import { wrapIndex, stepDirection, type Project } from "@/lib/authorial-projects";

export function ProjectOrbitCarousel({ projects }: { projects: Project[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [tab, setTab] = useState("overview");
  const [failed, setFailed] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const direction = useRef<1 | -1>(1);
  const previous = useRef(-1);
  const reduced = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const select = (i: number) => {
    const next = wrapIndex(i, projects.length);
    direction.current = stepDirection(current.current, next, projects.length);
    current.current = next; setIndex(next); setPaused(reduced.current); setFailed(null);
  };
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reduced.current = mq.matches; setPaused(mq.matches); };
    update(); mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    // Browser-only animation modules never enter the server import graph.
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed || !root.current || !stage.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const trigger = ScrollTrigger.create({ trigger: root.current, start: "top 88px", end: "bottom bottom", onUpdate: self => {
          const next = Math.round(self.progress * (projects.length - 1));
          if (next !== current.current) select(next);
        } });
        return () => trigger.kill();
      });
      cleanup = () => mm.revert();
    });
    return () => { disposed = true; cleanup(); };
  }, [projects.length]);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    let disposed = false;
    let cleanup = () => {};
    import("gsap").then(({ gsap }) => {
      if (disposed) return;
      const media = node.querySelectorAll(".project-orbit-item");
      const from = previous.current;
      gsap.set(media, { autoAlpha: 0, rotation: 0 });
      const incoming = media[index];
      if (!incoming) return;
      const tl = gsap.timeline();
      if (from < 0 || reduced.current) tl.set(incoming, { autoAlpha: 1 });
      else {
        const outgoing = media[from];
        if (outgoing) tl.fromTo(outgoing, { autoAlpha: 1, rotation: 0 }, { rotation: 50 * direction.current, autoAlpha: 0, duration: .55, ease: "power2.in" }, 0);
        tl.fromTo(incoming, { autoAlpha: 1, rotation: -50 * direction.current }, { rotation: 0, duration: .9, ease: "power3.out" }, .2);
        tl.fromTo(node.querySelector(".project-orbit-title"), { clipPath: "inset(0 100% 0 0)", y: 8 }, { clipPath: "inset(0 0% 0 0)", y: 0, duration: .7 }, .25);
      }
      previous.current = index;
      cleanup = () => { tl.progress(1).kill(); };
    });
    return () => { disposed = true; cleanup(); };
  }, [index]);
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      v.muted = muted;
      if (i === index && !paused) v.play().catch(() => { if (i === current.current) setPaused(true); });
      else v.pause();
    });
  }, [index, paused, muted]);
  const project = projects[index];
  if (!project) return null;
  return (
    <div ref={root} className="project-orbit-scroll" style={{ "--project-count": projects.length } as React.CSSProperties}>
      <div ref={stage} className="project-orbit-stage" data-accent={project.accent} role="region" aria-roledescription="carrossel" aria-label="Projetos autorais" tabIndex={0}
        onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); select(index + (e.key === "ArrowRight" ? 1 : -1)); } }}>
        <svg className="project-orbit-arc" viewBox="0 0 960 520" aria-hidden="true"><path d="M80 65 C120 490 590 525 720 60 L650 60 C530 410 210 390 150 65 Z" /></svg>
        <div className="project-orbit-layout">
          <div className="project-orbit-media" onPointerDown={e => { swipe.current = { x: e.clientX, y: e.clientY }; }} onPointerCancel={() => { swipe.current = null; }} onPointerUp={e => {
            const start = swipe.current; swipe.current = null;
            if (start && Math.abs(e.clientX - start.x) > 40 && Math.abs(e.clientX - start.x) > Math.abs(e.clientY - start.y) * 1.4) select(index + (e.clientX < start.x ? 1 : -1));
          }}>
            {projects.map((p, i) => <div key={p.id} className="project-orbit-item" aria-hidden={i !== index} style={{ visibility: i === index ? "visible" : "hidden" }}>
              {p.video && failed!==p.id ? <video ref={el => { videos.current[i] = el; }} src={i===index?p.video:undefined} poster={p.poster || undefined} muted loop playsInline preload={i===index?"metadata":"none"} aria-label={`Vídeo de ${p.title}`} onError={() => { if (i === current.current) setFailed(p.id); }} /> : <div className="project-orbit-placeholder">
                {p.poster ? <img src={p.poster} alt={p.alt_text||p.title} /> : <Film className="size-10" aria-hidden />}
                <span>{failed===p.id?"Vídeo indisponível":"Mídia não cadastrada"}</span>
              </div>}
            </div>)}
          </div>
          <div className="project-orbit-copy">
            <p className="text-xs text-muted-foreground">Projeto {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</p>
            <h4 key={project.id} className="project-orbit-title mt-5"><span className="block text-sm font-normal text-muted-foreground">{project.category || "Projeto autoral"}</span><span className="mt-2 block font-display text-4xl leading-tight sm:text-5xl">{project.title} {project.subtitle}</span></h4>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="ghost" size="icon" disabled={!project.video} aria-label={paused ? "Assistir vídeo" : "Pausar vídeo"} title={paused ? "Assistir vídeo" : "Pausar vídeo"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
              <Button variant="ghost" size="icon" disabled={!project.video} aria-label={muted ? "Ativar som" : "Desativar som"} title={muted ? "Ativar som" : "Desativar som"} aria-pressed={!muted} onClick={() => setMuted(!muted)}>{muted ? <VolumeX /> : <Volume2 />}</Button>
              {project.href && <Button variant="link" asChild><a href={project.href} target="_blank" rel="noopener noreferrer">Ver projeto <ArrowUpRight /></a></Button>}
            </div>
            {failed === project.id && <p className="text-sm text-destructive">Não foi possível reproduzir o vídeo.</p>}
          </div>
          <div className="project-orbit-details">
            <div className="flex gap-2 border-b border-border pb-3" role="tablist" aria-label="Detalhes do projeto">
              <Button variant={tab === "overview" ? "secondary" : "ghost"} size="sm" role="tab" aria-selected={tab === "overview"} onClick={() => setTab("overview")}>Visão geral</Button>
              <Button variant={tab === "tags" ? "secondary" : "ghost"} size="sm" role="tab" aria-selected={tab === "tags"} onClick={() => setTab("tags")}>Detalhes</Button>
            </div>
            <div key={`${project.id}-${tab}`} className="swap-in pt-5" role="tabpanel">
              <span className="project-orbit-number">{String(index + 1).padStart(2, "0")}</span>
              {project.meta && <p className="mt-3 text-xs text-muted-foreground">{project.meta}</p>}
              {tab === "overview" ? <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{project.description}</p> : <div className="mt-4 flex flex-wrap gap-2">{project.tags.length ? project.tags.map(t => <span key={t} className="rounded-md bg-muted px-2 py-1 text-xs">{t}</span>) : <p className="text-sm text-muted-foreground">Detalhes em preparação.</p>}</div>}
            </div>
          </div>
        </div>
        <div className="project-orbit-navigation">
          <Button variant="ghost" size="icon" aria-label="Projeto anterior" title="Projeto anterior" onClick={() => select(index - 1)}><ArrowLeft /></Button>
          <div className="project-orbit-thumbnails">{projects.map((p, i) => <Button key={p.id} variant={i === index ? "secondary" : "ghost"} className="project-orbit-thumbnail" aria-label={`Selecionar ${p.title}`} aria-current={i === index ? "true" : undefined} onClick={() => select(i)}>
            {p.poster ? <img src={p.poster} alt="" /> : <span className="project-orbit-thumb-number">{String(i + 1).padStart(2, "0")}</span>}<span>{p.title}</span>
          </Button>)}</div>
          <Button variant="ghost" size="icon" aria-label="Próximo projeto" title="Próximo projeto" onClick={() => select(index + 1)}><ArrowRight /></Button>
        </div>
        <p className="sr-only" aria-live="polite">Projeto {index + 1} de {projects.length}: {project.title}</p>
      </div>
    </div>
  );
}