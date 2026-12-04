import type { CSSProperties, ReactNode } from "react";
import { careerLines, experienceScope, professionalSections, type Story } from "./story";
import type { TemplateId } from "./plans";
import { parseMonth } from "./recruitment";
import { trimForOnePage } from "./layout";
import { ESENTORA_SIGNATURE, positioningTags, resumeHighlights, skillPillars } from "./insights";

/**
 * The five ESENTORA resume models (brief §32). Real A4 documents rendered
 * with inline styles only, so the printed/exported PDF matches the preview
 * exactly and the text stays selectable. Photo is always optional.
 */

export type TemplateProps = {
  story: Story;
  name: string;
  photoUrl?: string | null;
  accent?: string;
  ats?: boolean;
  showPhoto?: boolean;
};

const A4W = 794;
const A4H = 1123;

const page: CSSProperties = {
  width: A4W,
  minHeight: A4H,
  background: "#ffffff",
  color: "#1c2b28",
  fontFamily: "'Manrope','Segoe UI',Arial,sans-serif",
  fontSize: 12.5,
  lineHeight: 1.55,
  overflow: "hidden",
  position: "relative",
  paddingBottom: 34,
  textAlign: "left",
  overflowWrap: "anywhere",
};

const serif = "'Instrument Serif',Georgia,serif";

function period(start: string, end: string, current: boolean) {
  if (!start && !end) return "";
  return `${start || "—"} — ${current ? "atual" : end || "—"}`;
}

function contactLine(story: Story): string[] {
  const c = story.contact;
  return [c.city, c.phone, c.email, c.linkedin, c.site].map((s) => s.trim()).filter(Boolean);
}

function SectionTitle({ children, color, line = true }: { children: ReactNode; color: string; line?: boolean }) {
  return (
    <div style={{ margin: "18px 0 8px" }}>
      <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0, textTransform: "uppercase", color }}>{children}</div>
      {line && <div style={{ height: 2, width: 44, background: color, marginTop: 4, borderRadius: 2 }} />}
    </div>
  );
}

function SkillDots({ level, color }: { level: string; color: string }) {
  const idx = ["iniciante", "básico", "intermediário", "avançado", "especialista"].indexOf(level);
  const filled = idx < 0 ? 3 : idx + 1;
  return (
    <span style={{ display: "inline-flex", gap: 3, marginLeft: 6, verticalAlign: "middle" }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} style={{ width: 7, height: 7, borderRadius: 99, background: i <= filled ? color : "#d8dedb", display: "inline-block" }} />
      ))}
    </span>
  );
}

function SkillBar({ level, color, track = "#e6ebe8" }: { level: string; color: string; track?: string }) {
  const idx = ["iniciante", "básico", "intermediário", "avançado", "especialista"].indexOf(level);
  const pct = idx < 0 ? 60 : (idx + 1) * 20;
  return (
    <span style={{ display: "block", height: 5, background: track, borderRadius: 4, marginTop: 4, overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${pct}%`, background: color, borderRadius: 4 }} />
    </span>
  );
}

function Photo({ url, size, radius, border }: { url?: string | null | undefined; size: number; radius: number | string; border?: string }) {
  if (!url)
    return (
      <div
        aria-label="Espaço para foto de perfil"
        style={{ width: size, height: size, borderRadius: radius, border, background: "rgba(255,255,255,.18)", display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}
      >
        <svg viewBox="0 0 100 100" width={size * 0.8} height={size * 0.8} aria-hidden="true">
          <circle cx="50" cy="38" r="18" fill="rgba(200,215,210,.9)" />
          <path d="M14 100c4-22 18-34 36-34s32 12 36 34z" fill="rgba(200,215,210,.9)" />
        </svg>
      </div>
    );
  return (
    <img
      src={url}
      alt=""
      style={{ width: size, height: size, borderRadius: radius, objectFit: "cover", border, display: "block" }}
    />
  );
}

function ExperienceBlock({ story, color, muted }: { story: Story; color: string; muted: string }) {
  return (
    <>
      {story.experiences.map((e) => (
        <div key={e.id} style={{ marginBottom: 12, breakInside: "avoid" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <strong style={{ fontSize: 13 }}>{e.role || "Cargo"}</strong>
            <span style={{ fontSize: 11, color: muted }}>{period(e.start, e.end, e.current)}</span>
          </div>
          <div style={{ fontSize: 12, color, fontWeight: 600 }}>
            {e.company}
            {e.location ? ` · ${e.location}` : ""}
            {e.bond ? ` · ${e.bond}` : ""}
          </div>
          {e.description.trim() && <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{e.description.trim()}</p>}
          {e.challenge.trim() && <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}><strong>Desafio:</strong> {e.challenge.trim()}</p>}
          {e.action.trim() && <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}><strong>Ação:</strong> {e.action.trim()}</p>}
          {experienceScope(e).length > 0 && <p style={{ margin: "5px 0", fontSize: 11.5, color: muted }}>{experienceScope(e).join(" · ")}</p>}
          {e.results.trim() && <ImpactBox text={e.results.trim()} color={color} />}
          {e.tools.trim() && <p style={{ margin: "3px 0 0", fontSize: 11.5, color: muted }}><strong>Ferramentas:</strong> {e.tools.trim()}</p>}
        </div>
      ))}
    </>
  );
}


function tint(color: string, alpha: string) {
  return /^#[0-9a-f]{6}$/i.test(color) ? `${color}${alpha}` : "rgba(0,0,0,.05)";
}

function ImpactBox({ text, color }: { text: string; color: string }) {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start", marginTop: 6, padding: "7px 10px", borderRadius: 6, background: tint(color, "12") }}>
      <span style={{ fontSize: 8.5, fontWeight: 800, letterSpacing: 0, color: "#fff", background: color, borderRadius: 3, padding: "3px 6px", flexShrink: 0, marginTop: 1 }}>IMPACTO</span>
      <span style={{ fontSize: 11.5, whiteSpace: "pre-wrap" }}>{text}</span>
    </div>
  );
}

function HighlightsBar({ story, color, variant = "band" }: { story: Story; color: string; variant?: "band" | "serif" | "inline" }) {
  const items = resumeHighlights(story);
  if (!items.length) return null;
  if (variant === "inline")
    return (
      <p style={{ margin: "14px 0 0", fontSize: 11.5, color: "#3d4a46" }}>
        {items.map((h, i) => (
          <span key={h.value}>{i ? "  ·  " : ""}<strong style={{ color }}>{h.value}</strong> {h.label}</span>
        ))}
      </p>
    );
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${items.length}, 1fr)`, background: variant === "band" ? tint(color, "0d") : "transparent", borderBottom: variant === "serif" ? `1px solid ${tint(color, "40")}` : undefined }}>
      {items.map((h) => (
        <div key={h.value} style={{ padding: "12px 18px", borderLeft: `3px solid ${color}` }}>
          <div style={{ fontFamily: variant === "serif" ? serif : undefined, fontSize: variant === "serif" ? 24 : 20, fontWeight: variant === "serif" ? 400 : 800, color, lineHeight: 1.1 }}>{h.value}</div>
          <div style={{ fontSize: 10, color: "#55635f", marginTop: 3 }}>{h.label}</div>
        </div>
      ))}
    </div>
  );
}

function Tags({ story, border, color }: { story: Story; border: string; color: string }) {
  const tags = positioningTags(story);
  if (!tags.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
      {tags.map((t) => (
        <span key={t} style={{ fontSize: 10.5, fontWeight: 600, border: `1px solid ${border}`, color, borderRadius: 99, padding: "3px 11px" }}>{t}</span>
      ))}
    </div>
  );
}

function Pillars({ story, color, title = "Como minha trajetória faz a diferença" }: { story: Story; color: string; title?: string }) {
  const pillars = skillPillars(story);
  if (pillars.length < 2) return null;
  return (
    <div style={{ marginTop: 16, border: `1px solid ${tint(color, "33")}`, background: tint(color, "08"), borderRadius: 8, padding: "12px 14px", breakInside: "avoid" }}>
      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0, textTransform: "uppercase", color }}>{title}</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${pillars.length}, 1fr)`, gap: 12, marginTop: 8 }}>
        {pillars.map((p, i) => (
          <div key={p.title} style={{ borderLeft: i ? `1px solid ${tint(color, "26")}` : undefined, paddingLeft: i ? 12 : 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700 }}><span style={{ color }}>{String(i + 1).padStart(2, "0")}</span> {p.title}</div>
            <div style={{ fontSize: 10.5, color: "#55635f", marginTop: 2 }}>{p.items.join(", ")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Discreet authorship line printed on every model. */
function Signature({ light }: { light?: boolean }) {
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontSize: 8.5, letterSpacing: 0, color: light ? "rgba(255,255,255,.55)" : "#9aa5a1" }}>
      {ESENTORA_SIGNATURE}
    </div>
  );
}

function SkillChips({ story, color }: { story: Story; color: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {story.skills.filter((s) => s.name.trim()).map((s) => (
        <span key={s.id} style={{ fontSize: 11, background: tint(color, "10"), border: `1px solid ${tint(color, "2e")}`, borderRadius: 5, padding: "2px 9px" }}>{s.name}</span>
      ))}
    </div>
  );
}

function EducationBlock({ story, muted }: { story: Story; muted: string }) {
  return (
    <>
      {story.education.map((e) => (
        <div key={e.id} style={{ marginBottom: 8, breakInside: "avoid" }}>
          <strong style={{ fontSize: 12.5 }}>{e.course}</strong>
          <div style={{ fontSize: 12, color: muted }}>
            {e.institution}
            {e.level ? ` · ${e.level}` : ""}
            {e.start || e.end ? ` · ${period(e.start, e.end, false)}` : ""}
            {e.status ? ` · ${e.status}` : ""}
          </div>
          {e.notes.trim() && <p style={{ margin: "4px 0", fontSize: 11.5 }}>{e.notes}</p>}
        </div>
      ))}
    </>
  );
}

/** Shared content, model-specific hierarchy; no qualifications inferred from styling. */
function CareerPosition({ story, color, title = "Objetivo profissional" }: { story: Story; color: string; title?: string }) {
  const entries = careerLines(story);
  if (!story.objective.trim() && !entries.length) return null;
  return <section style={{ marginTop: 16 }}>
    <SectionTitle color={color}>{title}</SectionTitle>
    {story.objective.trim() && <p style={{ margin: "0 0 8px", whiteSpace: "pre-wrap" }}>{story.objective.trim()}</p>}
    {entries.map(entry => <p key={entry.label} style={{ margin: "4px 0", whiteSpace: "pre-wrap", fontSize: 11.5 }}><strong>{entry.label}:</strong> {entry.value}</p>)}
  </section>;
}
function ProfessionalDetails({ story, color, variant = "linear", titles }: { story: Story; color: string; variant?: "linear" | "editorial" | "compact"; titles?: string[] }) {
  const sections = professionalSections(story).filter(section => !titles || titles.includes(section.title));
  return <>{sections.map(section => <section key={section.title}>
    <SectionTitle color={color}>{section.title}</SectionTitle>
    {section.records.map(record => <div key={record.id} style={{ marginBottom: 12, breakInside: "avoid", ...(variant === "editorial" ? { borderLeft: `2px solid ${color}`, paddingLeft: 12 } : {}) }}>
      <strong style={{ fontSize: variant === "compact" ? 11.5 : 12.5 }}>{record.title}</strong>
      {record.details.map((detail, index) => <p key={index} style={{ margin: "2px 0 0", whiteSpace: "pre-wrap", fontSize: variant === "compact" ? 10.5 : 11.5 }}>{detail}</p>)}
    </div>)}
  </section>)}</>;
}

/* ---------- 01 · ESSENCIAL — single column, green curved header ---------- */
function Essencial({ story, name, photoUrl, accent = "#173D3A", showPhoto }: TemplateProps) {
  const contacts = contactLine(story);
  return (
    <div style={page}>
      <div style={{ background: accent, color: "#f2f7f5", padding: "34px 48px 44px", borderRadius: "0 0 0 120px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {showPhoto && <Photo url={photoUrl} size={92} radius="50%" border="3px solid rgba(255,255,255,.5)" />}
          <div>
            <div style={{ fontFamily: serif, fontSize: 30, letterSpacing: 0 }}>{name}</div>
            {story.desiredRoles.trim() && <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{story.desiredRoles}</div>}
            {!!contacts.length && <div style={{ fontSize: 11, opacity: 0.75, marginTop: 8 }}>{contacts.join("  ·  ")}</div>}
          </div>
        </div>
      </div>
      <div style={{ padding: "6px 48px 40px" }}>
        <HighlightsBar story={story} color={accent} variant="inline" />
        {story.summary.trim() && (
          <>
            <SectionTitle color={accent}>Resumo profissional</SectionTitle>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{story.summary.trim()}</p>
          </>
        )}
        <CareerPosition story={story} color={accent} />
        {!!story.experiences.length && (
          <>
            <SectionTitle color={accent}>Experiência profissional</SectionTitle>
            <ExperienceBlock story={story} color={accent} muted="#5d6b67" />
          </>
        )}
        {!!story.education.length && (
          <>
            <SectionTitle color={accent}>Formação</SectionTitle>
            <EducationBlock story={story} muted="#5d6b67" />
          </>
        )}
        {!!story.skills.length && (
          <>
            <SectionTitle color={accent}>Competências</SectionTitle>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px" }}>
              {story.skills.filter((s) => s.name.trim()).map((s) => (
                <span key={s.id} style={{ fontSize: 12 }}>
                  {s.name}
                  <span style={{ marginLeft: 6, fontSize: 10, color: "#5d6b67" }}>{s.level}</span>
                </span>
              ))}
            </div>
          </>
        )}
        {!!story.languages.length && (
          <>
            <SectionTitle color={accent}>Idiomas</SectionTitle>
            <p style={{ margin: 0, fontSize: 12 }}>
              {story.languages.filter((l) => l.name.trim()).map((l) => `${l.name} — ${l.level}${l.certification ? ` (${l.certification})` : ""}`).join("  ·  ")}
            </p>
          </>
        )}
        {!!story.projects.length && (
          <>
            <SectionTitle color={accent}>Projetos e realizações</SectionTitle>
            {story.projects.map((p) => (
              <div key={p.id} style={{ marginBottom: 8 }}>
                <strong style={{ fontSize: 12.5 }}>{p.title}</strong>
                {p.period && <span style={{ fontSize: 11, color: "#5d6b67" }}> · {p.period}</span>}
                {p.description.trim() && <p style={{ margin: "2px 0 0", whiteSpace: "pre-wrap" }}>{p.description.trim()}</p>}
              </div>
            ))}
          </>
        )}
        <ProfessionalDetails story={story} color={accent} />
      </div>
      <Signature />
    </div>
  );
}

/* ---------- 02 · PROFISSIONAL — dark sidebar + light main column ---------- */
function Profissional({ story, name, photoUrl, accent = "#173D3A", showPhoto }: TemplateProps) {
  const contacts = contactLine(story);
  return (
    <div style={{ ...page, display: "flex" }}>
      <div style={{ width: 260, background: accent, color: "#eef4f2", padding: "36px 26px", flexShrink: 0 }}>
        {showPhoto && (
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
            <Photo url={photoUrl} size={110} radius="50%" border="4px solid rgba(255,255,255,.35)" />
          </div>
        )}
        <div style={{ fontFamily: serif, fontSize: 24, textAlign: "center", lineHeight: 1.2 }}>{name}</div>
        <div style={{ display: "flex", justifyContent: "center" }}><Tags story={story} border="rgba(255,255,255,.35)" color="#eef4f2" /></div>
        {!!contacts.length && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0, textTransform: "uppercase", margin: "24px 0 8px", opacity: 0.9 }}>Contato</div>
            {contacts.map((c) => (
              <div key={c} style={{ fontSize: 11, opacity: 0.8, marginBottom: 4, wordBreak: "break-word" }}>{c}</div>
            ))}
          </>
        )}
        {!!story.skills.length && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0, textTransform: "uppercase", margin: "24px 0 10px", opacity: 0.9 }}>Competências</div>
            {story.skills.filter((s) => s.name.trim()).map((s) => (
              <div key={s.id} style={{ marginBottom: 9 }}>
                <div style={{ fontSize: 11.5 }}>{s.name}</div>
                <div style={{ fontSize: 10, opacity: .75 }}>{s.level}</div>
              </div>
            ))}
          </>
        )}
        {!!story.languages.length && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0, textTransform: "uppercase", margin: "24px 0 8px", opacity: 0.9 }}>Idiomas</div>
            {story.languages.filter((l) => l.name.trim()).map((l) => (
              <div key={l.id} style={{ fontSize: 11.5, opacity: 0.85, marginBottom: 3 }}>{l.name} — {l.level}</div>
            ))}
          </>
        )}
        <ProfessionalDetails story={story} color="#eef4f2" variant="compact" titles={["Certificações e licenças"]} />
      </div>
      <div style={{ flex: 1, padding: "36px 34px" }}>
        <HighlightsBar story={story} color={accent} />
        {story.summary.trim() && (
          <>
            <SectionTitle color={accent}>Perfil profissional</SectionTitle>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{story.summary.trim()}</p>
          </>
        )}
        <CareerPosition story={story} color={accent} title="Direção profissional" />
        {!!story.experiences.length && (
          <>
            <SectionTitle color={accent}>Experiência</SectionTitle>
            <ExperienceBlock story={story} color={accent} muted="#5d6b67" />
          </>
        )}
        {!!story.education.length && (
          <>
            <SectionTitle color={accent}>Formação</SectionTitle>
            <EducationBlock story={story} muted="#5d6b67" />
          </>
        )}
        {!!story.projects.length && (
          <>
            <SectionTitle color={accent}>Projetos</SectionTitle>
            {story.projects.map((p) => (
              <div key={p.id} style={{ marginBottom: 8 }}>
                <strong style={{ fontSize: 12.5 }}>{p.title}</strong>
                {p.description.trim() && <p style={{ margin: "2px 0 0", whiteSpace: "pre-wrap" }}>{p.description.trim()}</p>}
              </div>
            ))}
          </>
        )}
        <ProfessionalDetails story={story} color={accent} titles={["Prêmios e reconhecimentos", "Publicações e palestras"]} />
      </div>
      <Signature />
    </div>
  );
}

/* ---------- 03 · EXECUTIVO — forest green + gold, institutional ---------- */
function Executivo({ story, name, photoUrl, accent = "#1d3b2a", showPhoto }: TemplateProps) {
  const gold = accent;
  const contacts = contactLine(story);
  return (
    <div style={{ ...page, padding: "44px 52px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: `3px solid ${gold}`, paddingBottom: 20 }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          {showPhoto && <Photo url={photoUrl} size={86} radius={8} />}
          <div>
            <div style={{ fontFamily: serif, fontSize: 30, color: accent, letterSpacing: 0 }}>{name}</div>
            {story.desiredRoles.trim() && <div style={{ fontSize: 12.5, color: gold, fontWeight: 600, letterSpacing: 0, textTransform: "uppercase", marginTop: 4 }}>{story.desiredRoles}</div>}
          </div>
        </div>
        {!!contacts.length && (
          <div style={{ fontSize: 10.5, color: "#55635c", textAlign: "right", lineHeight: 1.7 }}>
            {contacts.map((c) => (
              <div key={c}>{c}</div>
            ))}
          </div>
        )}
      </div>
      <HighlightsBar story={story} color={accent} variant="serif" />
      {story.summary.trim() && (
        <>
          <SectionTitle color={accent}>Resumo executivo</SectionTitle>
          <p style={{ margin: 0, fontSize: 13, whiteSpace: "pre-wrap" }}>{story.summary.trim()}</p>
        </>
      )}
      <CareerPosition story={story} color={accent} title="Posicionamento e contribuição" />
      {!!story.experiences.length && (
        <>
          <SectionTitle color={accent}>Trajetória executiva</SectionTitle>
          <ExperienceBlock story={story} color={accent} muted="#55635c" />
        </>
      )}
      {!!story.projects.length && (
        <>
          <SectionTitle color={accent}>Conquistas e projetos</SectionTitle>
          {story.projects.map((p) => (
            <div key={p.id} style={{ marginBottom: 9, paddingLeft: 12, borderLeft: `2px solid ${gold}` }}>
              <strong style={{ fontSize: 12.5 }}>{p.title}</strong>
              {p.results.trim() && <p style={{ margin: "2px 0 0", fontSize: 12 }}>{p.results.trim()}</p>}
              {p.description.trim() && <p style={{ margin: "2px 0 0", fontSize: 12, color: "#55635c" }}>{p.description.trim()}</p>}
            </div>
          ))}
        </>
      )}
      {!!story.skills.length && (
        <>
          <SectionTitle color={accent}>Competências de liderança</SectionTitle>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {story.skills.filter((s) => s.name.trim()).map((s) => (
              <span key={s.id} style={{ fontSize: 11.5, border: `1px solid ${gold}`, color: accent, borderRadius: 99, padding: "3px 12px" }}>{s.name}</span>
            ))}
          </div>
        </>
      )}
      <div style={{ display: "flex", gap: 36 }}>
        {!!story.education.length && (
          <div style={{ flex: 1 }}>
            <SectionTitle color={accent}>Formação</SectionTitle>
            <EducationBlock story={story} muted="#55635c" />
          </div>
        )}
        {!!story.languages.length && (
          <div style={{ width: 200 }}>
            <SectionTitle color={accent}>Idiomas</SectionTitle>
            {story.languages.filter((l) => l.name.trim()).map((l) => (
              <div key={l.id} style={{ fontSize: 12, marginBottom: 3 }}>{l.name} — {l.level}</div>
            ))}
          </div>
        )}
      </div>
      <ProfessionalDetails story={story} color={accent} variant="editorial" />
      <Signature />
    </div>
  );
}

/* ---------- 04 · CRIATIVO — expressive teal/orange/purple, projects first ---------- */
function Criativo({ story, name, photoUrl, accent = "#0f766e", showPhoto }: TemplateProps) {
  const orange = accent;
  const purple = accent;
  const contacts = contactLine(story);
  return (
    <div style={page}>
      <div style={{ position: "relative", padding: "38px 46px 26px", background: accent, color: "#fff", overflow: "hidden" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 20 }}>
          {showPhoto && <Photo url={photoUrl} size={88} radius="26% 50% 50% 50%" border="3px solid rgba(255,255,255,.6)" />}
          <div>
            <div style={{ fontFamily: serif, fontSize: 32 }}>{name}</div>
            {story.desiredRoles.trim() && <div style={{ fontSize: 13, opacity: 0.9 }}>{story.desiredRoles}</div>}
            {!!contacts.length && <div style={{ fontSize: 10.5, opacity: 0.75, marginTop: 6 }}>{contacts.join("  ·  ")}</div>}
            <Tags story={story} border="rgba(255,255,255,.5)" color="#fff" />
          </div>
        </div>
      </div>
      <HighlightsBar story={story} color={accent} />
      <div style={{ padding: "20px 46px 36px" }}>
        {story.summary.trim() && <p style={{ margin: "0 0 6px", fontSize: 13, fontStyle: "italic", color: "#3d4f4a", whiteSpace: "pre-wrap" }}>{story.summary.trim()}</p>}
        <CareerPosition story={story} color={accent} title="Direção e identidade profissional" />
        <ProfessionalDetails story={story} color={accent} variant="editorial" titles={["Publicações e palestras", "Prêmios e reconhecimentos"]} />
        <Pillars story={story} color={accent} title="Repertório criativo" />
        {!!story.projects.length && (
          <>
            <SectionTitle color={orange}>Projetos em destaque</SectionTitle>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {story.projects.map((p) => (
                <div key={p.id} style={{ flex: "1 1 45%", border: `1.5px solid ${purple}33`, borderRadius: 4, padding: "10px 12px", breakInside: "avoid" }}>
                  <strong style={{ fontSize: 12.5, color: purple }}>{p.title}</strong>
                  {p.description.trim() && <p style={{ margin: "3px 0 0", fontSize: 11.5 }}>{p.description.trim()}</p>}
                  {p.tools.trim() && <p style={{ margin: "3px 0 0", fontSize: 10.5, color: "#6b7a75" }}>{p.tools.trim()}</p>}
                </div>
              ))}
            </div>
          </>
        )}
        {!!story.experiences.length && (
          <>
            <SectionTitle color={accent}>Experiência</SectionTitle>
            <ExperienceBlock story={story} color={accent} muted="#5d6b67" />
          </>
        )}
        <div style={{ display: "flex", gap: 30 }}>
          {!!story.skills.length && (
            <div style={{ flex: 1 }}>
              <SectionTitle color={orange}>Competências</SectionTitle>
              {story.skills.filter((s) => s.name.trim()).map((s) => (
                <div key={s.id} style={{ marginBottom: 8 }}>
                  <span style={{ fontSize: 11.5 }}>{s.name}</span>
                  <span style={{ marginLeft: 8, fontSize: 10, color: "#5d6b67" }}>{s.level}</span>
                </div>
              ))}
            </div>
          )}
          <div style={{ width: 220 }}>
            {!!story.education.length && (
              <>
                <SectionTitle color={accent}>Formação</SectionTitle>
                <EducationBlock story={story} muted="#5d6b67" />
              </>
            )}
            {!!story.languages.length && (
              <>
                <SectionTitle color={orange}>Idiomas</SectionTitle>
                {story.languages.filter((l) => l.name.trim()).map((l) => (
                  <div key={l.id} style={{ fontSize: 11.5, marginBottom: 3 }}>{l.name} — {l.level}</div>
                ))}
              </>
            )}
          </div>
        </div>
        <ProfessionalDetails story={story} color={accent} titles={["Certificações e licenças"]} />
      </div>
      <Signature />
    </div>
  );
}

/* ---------- 05 · CONTEMPORÂNEO — dark teal header, tools & highlights ---------- */
function Contemporaneo({ story, name, photoUrl, accent = "#123f3a", showPhoto }: TemplateProps) {
  const aqua = "#55D6C2";
  const contacts = contactLine(story);
  const tools = story.experiences.map((e) => e.tools.trim()).filter(Boolean).join(" · ");
  return (
    <div style={page}>
      <div style={{ background: accent, color: "#eef6f4", padding: "30px 46px", display: "flex", alignItems: "center", gap: 20 }}>
        {showPhoto && <Photo url={photoUrl} size={80} radius="50%" border={`3px solid ${aqua}`} />}
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: serif, fontSize: 28 }}>{name}</div>
          <Tags story={story} border={aqua} color="#eef6f4" />
        </div>
        {!!contacts.length && (
          <div style={{ fontSize: 10.5, opacity: 0.75, textAlign: "right", lineHeight: 1.7 }}>
            {contacts.map((c) => (
              <div key={c}>{c}</div>
            ))}
          </div>
        )}
      </div>
      <HighlightsBar story={story} color={accent} />
      <div style={{ padding: "16px 46px 36px" }}>
        {story.summary.trim() && (
          <>
            <SectionTitle color={accent}>Resumo</SectionTitle>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{story.summary.trim()}</p>
          </>
        )}
        <CareerPosition story={story} color={accent} title="Foco profissional" />
        <Pillars story={story} color={accent} />
        {!!story.experiences.length && (
          <>
            <SectionTitle color={accent}>Experiência</SectionTitle>
            <ExperienceBlock story={story} color={accent} muted="#5d6b67" />
          </>
        )}
        {!!story.skills.length && (
          <>
            <SectionTitle color={accent}>Competências</SectionTitle>
            <SkillChips story={story} color={accent} />
          </>
        )}
        {!!tools && (
          <>
            <SectionTitle color={accent}>Ferramentas e tecnologias</SectionTitle>
            <p style={{ margin: 0, fontSize: 12 }}>{tools}</p>
          </>
        )}
        {!!story.projects.length && (
          <>
            <SectionTitle color={accent}>Destaques</SectionTitle>
            {story.projects.map((p) => (
              <div key={p.id} style={{ marginBottom: 7 }}>
                <strong style={{ fontSize: 12.5 }}>{p.title}</strong>
                {p.results.trim() && <span style={{ fontSize: 12 }}> — {p.results.trim()}</span>}
              </div>
            ))}
          </>
        )}
        <div style={{ display: "flex", gap: 30 }}>
          {!!story.education.length && (
            <div style={{ flex: 1 }}>
              <SectionTitle color={accent}>Formação</SectionTitle>
              <EducationBlock story={story} muted="#5d6b67" />
            </div>
          )}
          {!!story.languages.length && (
            <div style={{ width: 200 }}>
              <SectionTitle color={accent}>Idiomas</SectionTitle>
              {story.languages.filter((l) => l.name.trim()).map((l) => (
                <div key={l.id} style={{ fontSize: 12, marginBottom: 3 }}>{l.name} — {l.level}</div>
              ))}
            </div>
          )}
        </div>
        <ProfessionalDetails story={story} color={accent} variant="editorial" />
      </div>
      <Signature />
    </div>
  );
}

/* ---------- ATS linear version (shared fallback for every model) ---------- */
function AtsLinear({ story, name }: TemplateProps) {
  const contacts = contactLine(story);
  return (
    <div style={{ ...page, padding: "46px 54px", fontFamily: "Georgia,'Times New Roman',serif" }}>
      <div style={{ fontSize: 22, fontWeight: 700 }}>{name}</div>
      {story.desiredRoles.trim() && <div style={{ fontSize: 12.5, marginTop: 2 }}>{story.desiredRoles}</div>}
      {!!contacts.length && <div style={{ fontSize: 11.5, marginTop: 6 }}>{contacts.join(" · ")}</div>}
      {story.summary.trim() && (
        <>
          <SectionTitle color="#1c2b28">Resumo profissional</SectionTitle>
          <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{story.summary.trim()}</p>
        </>
      )}
      <CareerPosition story={story} color="#1c2b28" />
      {!!story.experiences.length && (
        <>
          <SectionTitle color="#1c2b28">Experiência profissional</SectionTitle>
          <ExperienceBlock story={story} color="#1c2b28" muted="#4a5752" />
        </>
      )}
      {!!story.education.length && (
        <>
          <SectionTitle color="#1c2b28">Formação</SectionTitle>
          <EducationBlock story={story} muted="#4a5752" />
        </>
      )}
      {!!story.skills.length && (
        <>
          <SectionTitle color="#1c2b28">Competências</SectionTitle>
          <p style={{ margin: 0 }}>{story.skills.filter((s) => s.name.trim()).map((s) => `${s.name} (${s.level})`).join(" · ")}</p>
        </>
      )}
      {!!story.languages.length && (
        <>
          <SectionTitle color="#1c2b28">Idiomas</SectionTitle>
          <p style={{ margin: 0 }}>{story.languages.filter((l) => l.name.trim()).map((l) => `${l.name} — ${l.level}`).join(" · ")}</p>
        </>
      )}
      {!!story.projects.length && (
        <>
          <SectionTitle color="#1c2b28">Projetos</SectionTitle>
          {story.projects.map((p) => (
            <div key={p.id} style={{ marginBottom: 7 }}>
              <strong>{p.title}</strong>
              {p.description.trim() && <p style={{ margin: "2px 0 0", whiteSpace: "pre-wrap" }}>{p.description.trim()}</p>}
            </div>
          ))}
        </>
      )}
      <ProfessionalDetails story={story} color="#1c2b28" />
      <Signature />
    </div>
  );
}

export function ResumeDocument({ scale = 1, onePage = false, ...rest }: TemplateProps & { template: TemplateId; scale?: number; onePage?: boolean }) {
  const doc = <ResumeBody {...rest} story={onePage ? trimForOnePage(sortStory(rest.story)) : rest.story} />;
  if (scale === 1) return doc;
  return <div style={{ width: A4W, minHeight: onePage ? A4H : undefined, background: "#ffffff", overflow: "hidden" }}><div style={{ zoom: scale, width: A4W / scale }}>{doc}</div></div>;
}

function sortStory(story: Story): Story {
  return {
    ...story,
    experiences: [...story.experiences].filter(e => e.role.trim() || e.company.trim() || e.description.trim()).sort((a,b) => (b.current ? 999999 : parseMonth(b.start) ?? 0) - (a.current ? 999999 : parseMonth(a.start) ?? 0)),
    education: [...story.education].filter(e => e.course.trim() || e.institution.trim()).sort((a,b) => (parseMonth(b.end) ?? 0) - (parseMonth(a.end) ?? 0)),
  };
}

function ResumeBody(input: TemplateProps & { template: TemplateId }) {
  const props = { ...input, story: {
    ...input.story,
    experiences: [...input.story.experiences].filter(e => e.role.trim() || e.company.trim() || e.description.trim()).sort((a,b) => (b.current ? 999999 : parseMonth(b.start) ?? 0) - (a.current ? 999999 : parseMonth(a.start) ?? 0)),
    education: [...input.story.education].filter(e => e.course.trim() || e.institution.trim()).sort((a,b) => (parseMonth(b.end) ?? 0) - (parseMonth(a.end) ?? 0)),
  } };
  if (props.ats) return <AtsLinear {...props} />;
  switch (props.template) {
    case "profissional":
      return <Profissional {...props} />;
    case "executivo":
      return <Executivo {...props} />;
    case "criativo":
      return <Criativo {...props} />;
    case "contemporaneo":
      return <Contemporaneo {...props} />;
    default:
      return <Essencial {...props} />;
  }
}

export const A4_WIDTH = A4W;
export const A4_HEIGHT = A4H;
