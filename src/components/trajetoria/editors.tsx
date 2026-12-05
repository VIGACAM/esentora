import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BOND_TYPES,
  EDUCATION_LEVELS,
  LANGUAGE_LEVELS,
  SKILL_LEVELS,
  uid,
  experienceSchema,
  type Story,
} from "@/lib/trajetoria/story";

/** Structured chapter editors. Every change updates the story; saving is automatic upstream. */

export type EditorProps = {
  story: Story;
  onChange: (story: Story) => void;
};

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  // Wrapping <label> associates the text with the first control inside.
  return (
    <label className="atelier-field">
      <span className="text-xs font-semibold uppercase text-muted-foreground">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1 text-[11px] font-normal normal-case text-muted-foreground">{hint}</p>}
    </label>
  );
}

export function RecordCard({ children, onRemove }: { children: ReactNode; onRemove: () => void }) {
  return (
    <div className="atelier-record">
      <Button
        variant="ghost"
        size="icon"
        className="atelier-record-remove text-muted-foreground hover:text-destructive"
        onClick={onRemove}
        aria-label="Remover registro"
      >
        <Trash2 className="size-4" />
      </Button>
      <div className="grid gap-5">{children}</div>
    </div>
  );
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="outline" className="atelier-add-record" onClick={onClick}>
      <Plus className="size-4" /> {label}
    </Button>
  );
}

const inputCls = "atelier-input";

/* ---------- Apresentação ---------- */
export function SummaryEditor({ story, onChange }: EditorProps) {
  return (
    <div className="space-y-5">
      <Field
        label="Resumo profissional"
        hint="Descreva sua área, experiência e principais competências em um resumo objetivo."
      >
        <Textarea
          maxLength={6000}
          rows={6}
          className={inputCls}
          placeholder="Sua área de atuação, o que você faz e quais competências deseja destacar."
          value={story.summary}
          onChange={(e) => onChange({ ...story, summary: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Telefone">
          <Input className={inputCls} value={story.contact.phone} onChange={(e) => onChange({ ...story, contact: { ...story.contact, phone: e.target.value } })} />
        </Field>
        <Field label="E-mail profissional">
          <Input className={inputCls} type="email" value={story.contact.email} onChange={(e) => onChange({ ...story, contact: { ...story.contact, email: e.target.value } })} />
        </Field>
        <Field label="Cidade">
          <Input className={inputCls} value={story.contact.city} onChange={(e) => onChange({ ...story, contact: { ...story.contact, city: e.target.value } })} />
        </Field>
        <Field label="LinkedIn">
          <Input className={inputCls} placeholder="linkedin.com/in/…" value={story.contact.linkedin} onChange={(e) => onChange({ ...story, contact: { ...story.contact, linkedin: e.target.value } })} />
        </Field>
        <Field label="Site ou portfólio">
          <Input className={inputCls} value={story.contact.site} onChange={(e) => onChange({ ...story, contact: { ...story.contact, site: e.target.value } })} />
        </Field>
      </div>
    </div>
  );
}

/* ---------- Experiências ---------- */
export function ExperiencesEditor({ story, onChange }: EditorProps) {
  const update = (id: string, patch: Partial<Story["experiences"][number]>) =>
    onChange({ ...story, experiences: story.experiences.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
  return (
    <div className="space-y-4">
      {story.experiences.map((e, i) => (
        <RecordCard key={e.id} onRemove={() => onChange({ ...story, experiences: story.experiences.filter((x) => x.id !== e.id) })}>
          <p className="text-xs font-semibold uppercase text-aqua-ink">Experiência {i + 1}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Empresa ou organização">
              <Input className={inputCls} value={e.company} onChange={(ev) => update(e.id, { company: ev.target.value })} />
            </Field>
            <Field label="Cargo ou função">
              <Input className={inputCls} value={e.role} onChange={(ev) => update(e.id, { role: ev.target.value })} />
            </Field>
            <Field label="Tipo de vínculo">
              <select
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={e.bond}
                onChange={(ev) => update(e.id, { bond: ev.target.value })}
              >
                <option value="">Selecionar…</option>
                {BOND_TYPES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field label="Localização e modalidade">
              <div className="flex gap-2">
                <Input className={inputCls} aria-label="Cidade da experiência" placeholder="Cidade" value={e.location} onChange={(ev) => update(e.id, { location: ev.target.value })} />
                <Input className={inputCls} aria-label="Modalidade de trabalho" placeholder="Presencial, remoto…" value={e.modality} onChange={(ev) => update(e.id, { modality: ev.target.value })} />
              </div>
            </Field>
            <Field label="Início">
              <Input className={inputCls} placeholder="Ex.: 03/2019" value={e.start} onChange={(ev) => update(e.id, { start: ev.target.value })} />
            </Field>
            <Field label="Término">
              <div className="flex items-center gap-2">
                <Input className={inputCls} placeholder="Ex.: 08/2022" value={e.end} disabled={e.current} onChange={(ev) => update(e.id, { end: ev.target.value })} />
                <label className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <input type="checkbox" checked={e.current} onChange={(ev) => update(e.id, { current: ev.target.checked })} />
                  Atual
                </label>
              </div>
            </Field>
          </div>
          <Field label="O que você fazia" hint="Contexto, atividades, responsabilidades, desafios — conte como contaria a uma pessoa.">
            <Textarea rows={4} className={inputCls} value={e.description} onChange={(ev) => update(e.id, { description: ev.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Desafio enfrentado" hint="Que situação exigiu sua atuação?">
              <Textarea rows={3} maxLength={3000} className={inputCls} value={e.challenge} onChange={ev => update(e.id, { challenge: ev.target.value })} />
            </Field>
            <Field label="Ação realizada" hint="Descreva suas decisões e sua contribuição, distinguindo o trabalho da equipe.">
              <Textarea rows={3} maxLength={4000} className={inputCls} value={e.action} onChange={ev => update(e.id, { action: ev.target.value })} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Equipe liderada" hint="Opcional. Informe apenas liderança efetivamente exercida.">
              <Input type="number" min={0} max={1000000} step={1} className={inputCls} value={e.teamSize ?? ""} onChange={ev => update(e.id, { teamSize: ev.target.value === "" ? null : Math.max(0, Math.min(1000000, Math.trunc(Number(ev.target.value)))) })} />
            </Field>
            <Field label="Orçamento sob gestão" hint="Inclua moeda e período, se puder divulgar.">
              <Input maxLength={200} className={inputCls} value={e.budget} onChange={ev => update(e.id, { budget: ev.target.value })} />
            </Field>
          </div>
          <Field label="Escopo da atuação" hint="Regiões, unidades, clientes ou volume de operações. Não informe dados confidenciais.">
            <Textarea rows={2} maxLength={1200} className={inputCls} value={e.scope} onChange={ev => update(e.id, { scope: ev.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Resultados e conquistas" hint="Só o que aconteceu de verdade — números só se forem reais.">
              <Textarea rows={4} maxLength={6000} className={inputCls} value={e.results} onChange={(ev) => update(e.id, { results: ev.target.value })} />
            </Field>
            <Field label="Ferramentas e sistemas">
              <Textarea rows={3} className={inputCls} value={e.tools} onChange={(ev) => update(e.id, { tools: ev.target.value })} />
            </Field>
          </div>
        </RecordCard>
      ))}
      <AddButton
        label="Adicionar experiência"
        onClick={() =>
          onChange({
            ...story,
            experiences: [
              ...story.experiences,
              experienceSchema.parse({ id: uid() }),
            ],
          })
        }
      />
    </div>
  );
}

/* ---------- Formação ---------- */
export function EducationEditor({ story, onChange }: EditorProps) {
  const update = (id: string, patch: Partial<Story["education"][number]>) =>
    onChange({ ...story, education: story.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
  return (
    <div className="space-y-4">
      {story.education.map((e) => (
        <RecordCard key={e.id} onRemove={() => onChange({ ...story, education: story.education.filter((x) => x.id !== e.id) })}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Instituição">
              <Input className={inputCls} value={e.institution} onChange={(ev) => update(e.id, { institution: ev.target.value })} />
            </Field>
            <Field label="Curso ou formação">
              <Input className={inputCls} value={e.course} onChange={(ev) => update(e.id, { course: ev.target.value })} />
            </Field>
            <Field label="Tipo">
              <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={e.level} onChange={(ev) => update(e.id, { level: ev.target.value })}>
                <option value="">Selecionar…</option>
                {EDUCATION_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </Field>
            <Field label="Situação">
              <Input className={inputCls} placeholder="Concluído, em andamento…" value={e.status} onChange={(ev) => update(e.id, { status: ev.target.value })} />
            </Field>
            <Field label="Início">
              <Input className={inputCls} placeholder="Ex.: 2018" value={e.start} onChange={(ev) => update(e.id, { start: ev.target.value })} />
            </Field>
            <Field label="Conclusão ou previsão">
              <Input className={inputCls} placeholder="Ex.: 2022" value={e.end} onChange={(ev) => update(e.id, { end: ev.target.value })} />
            </Field>
          </div>
          <Field label="Informações complementares">
            <Textarea rows={2} className={inputCls} value={e.notes} onChange={(ev) => update(e.id, { notes: ev.target.value })} />
          </Field>
        </RecordCard>
      ))}
      <AddButton
        label="Adicionar formação"
        onClick={() =>
          onChange({
            ...story,
            education: [...story.education, { id: uid(), institution: "", course: "", level: "", start: "", end: "", status: "", notes: "" }],
          })
        }
      />
    </div>
  );
}

/* ---------- Competências ---------- */
export function SkillsEditor({ story, onChange }: EditorProps) {
  const update = (id: string, patch: Partial<Story["skills"][number]>) =>
    onChange({ ...story, skills: story.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  return (
    <div className="space-y-4">
      <p className="text-xs leading-relaxed text-muted-foreground">
        O nível é uma autoavaliação sua — não uma certificação nem uma medição objetiva.
      </p>
      {story.skills.map((s) => (
        <div key={s.id} className="atelier-record atelier-inline-record">
          <label className="block min-w-40 flex-1">
            <span className="text-xs text-muted-foreground">Competência</span>
            <Input className={`mt-1 ${inputCls}`} value={s.name} onChange={(ev) => update(s.id, { name: ev.target.value })} />
          </label>
          <label className="block w-40">
            <span className="text-xs text-muted-foreground">Categoria</span>
            <Input className={`mt-1 ${inputCls}`} placeholder="Técnica, gestão…" value={s.category} onChange={(ev) => update(s.id, { category: ev.target.value })} />
          </label>
          <label className="block w-44">
            <span className="text-xs text-muted-foreground">Nível (autoavaliação)</span>
            <select className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={s.level} onChange={(ev) => update(s.id, { level: ev.target.value as typeof s.level })}>
              {SKILL_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </label>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" aria-label="Remover competência" onClick={() => onChange({ ...story, skills: story.skills.filter((x) => x.id !== s.id) })}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
      <AddButton
        label="Adicionar competência"
        onClick={() => onChange({ ...story, skills: [...story.skills, { id: uid(), name: "", category: "", level: "intermediário", highlight: false }] })}
      />
    </div>
  );
}

/* ---------- Idiomas ---------- */
export function LanguagesEditor({ story, onChange }: EditorProps) {
  const update = (id: string, patch: Partial<Story["languages"][number]>) =>
    onChange({ ...story, languages: story.languages.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  return (
    <div className="space-y-4">
      {story.languages.map((l) => (
        <div key={l.id} className="atelier-record atelier-inline-record">
          <label className="block min-w-36 flex-1">
            <span className="text-xs text-muted-foreground">Idioma</span>
            <Input className={`mt-1 ${inputCls}`} value={l.name} onChange={(ev) => update(l.id, { name: ev.target.value })} />
          </label>
          <label className="block w-44">
            <span className="text-xs text-muted-foreground">Nível</span>
            <select className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={l.level} onChange={(ev) => update(l.id, { level: ev.target.value as typeof l.level })}>
              {LANGUAGE_LEVELS.map((lv) => (
                <option key={lv} value={lv}>{lv}</option>
              ))}
            </select>
          </label>
          <label className="block min-w-36 flex-1">
            <span className="text-xs text-muted-foreground">Certificação (se houver)</span>
            <Input className={`mt-1 ${inputCls}`} value={l.certification} onChange={(ev) => update(l.id, { certification: ev.target.value })} />
          </label>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" aria-label="Remover idioma" onClick={() => onChange({ ...story, languages: story.languages.filter((x) => x.id !== l.id) })}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
      <AddButton
        label="Adicionar idioma"
        onClick={() => onChange({ ...story, languages: [...story.languages, { id: uid(), name: "", level: "intermediário", certification: "" }] })}
      />
    </div>
  );
}

/* ---------- Projetos ---------- */
export function ProjectsEditor({ story, onChange }: EditorProps) {
  const update = (id: string, patch: Partial<Story["projects"][number]>) =>
    onChange({ ...story, projects: story.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  return (
    <div className="space-y-4">
      {story.projects.map((p) => (
        <RecordCard key={p.id} onRemove={() => onChange({ ...story, projects: story.projects.filter((x) => x.id !== p.id) })}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título">
              <Input className={inputCls} value={p.title} onChange={(ev) => update(p.id, { title: ev.target.value })} />
            </Field>
            <Field label="Período">
              <Input className={inputCls} placeholder="Ex.: 2023" value={p.period} onChange={(ev) => update(p.id, { period: ev.target.value })} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Sua função no projeto"><Input className={inputCls} value={p.role} onChange={ev => update(p.id, { role: ev.target.value })} /></Field><Field label="Ferramentas utilizadas"><Input className={inputCls} value={p.tools} onChange={ev => update(p.id, { tools: ev.target.value })} /></Field></div>
          <Field label="O que foi" hint="O problema, sua contribuição, o processo e o resultado.">
            <Textarea rows={3} className={inputCls} value={p.description} onChange={(ev) => update(p.id, { description: ev.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Resultados">
              <Input className={inputCls} value={p.results} onChange={(ev) => update(p.id, { results: ev.target.value })} />
            </Field>
            <Field label="Link de apoio">
              <Input className={inputCls} value={p.link} onChange={(ev) => update(p.id, { link: ev.target.value })} />
            </Field>
          </div>
        </RecordCard>
      ))}
      <AddButton
        label="Adicionar projeto ou realização"
        onClick={() =>
          onChange({ ...story, projects: [...story.projects, { id: uid(), title: "", description: "", period: "", role: "", tools: "", results: "", link: "" }] })
        }
      />
    </div>
  );
}

/* ---------- Objetivos ---------- */
export function ObjectivesEditor({ story, onChange }: EditorProps) {
  const update = (patch: Partial<Story["career"]>) => onChange({ ...story, career: { ...story.career, ...patch } });
  return (
    <div className="space-y-8">
      <section className="space-y-5">
        <h3 className="font-display text-2xl text-foreground">Direção profissional</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Cargos ou áreas desejadas"><Input maxLength={300} className={inputCls} value={story.desiredRoles} onChange={e => onChange({ ...story, desiredRoles: e.target.value })} /></Field>
          <Field label="Nível de atuação desejado" hint="Por exemplo: início de carreira, especialista, coordenação ou direção."><Input maxLength={120} className={inputCls} value={story.career.seniority} onChange={e => update({ seniority: e.target.value })} /></Field>
        </div>
        <Field label="Setores de interesse"><Input maxLength={600} className={inputCls} value={story.career.sectors} onChange={e => update({ sectors: e.target.value })} /></Field>
        <Field label="Seu objetivo profissional" hint="Diga qual posição busca e como sua experiência real pode contribuir."><Textarea rows={5} maxLength={6000} className={inputCls} value={story.objective} onChange={e => onChange({ ...story, objective: e.target.value })} /></Field>
      </section>
      <details className="space-y-5 border-t border-border pt-6">
        <summary className="cursor-pointer text-sm font-medium text-foreground">Detalhes opcionais (valor, princípios e planos)</summary>
      <section className="space-y-5 pt-4">
        <h3 className="font-display text-2xl text-foreground">O valor da sua atuação</h3>
        <Field label="Contribuição profissional" hint="Que problemas você sabe resolver? Conecte competências a experiências que sustentem sua resposta."><Textarea rows={4} maxLength={3000} className={inputCls} value={story.career.valueProposition} onChange={e => update({ valueProposition: e.target.value })} /></Field>
        <Field label="Princípios de atuação" hint="Descreva como trabalha, colabora ou lidera. Evite adjetivos sem contexto."><Textarea rows={3} maxLength={2000} className={inputCls} value={story.career.principles} onChange={e => update({ principles: e.target.value })} /></Field>
      </section>
      <section className="space-y-5 border-t border-border pt-6">
        <h3 className="font-display text-2xl text-foreground">Próximos capítulos</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Objetivo para os próximos 2 anos"><Textarea rows={4} maxLength={2000} className={inputCls} value={story.career.shortTerm} onChange={e => update({ shortTerm: e.target.value })} /></Field>
          <Field label="Visão para os próximos 5 anos"><Textarea rows={4} maxLength={2000} className={inputCls} value={story.career.longTerm} onChange={e => update({ longTerm: e.target.value })} /></Field>
        </div>
        <label className="flex items-center gap-3 text-sm text-foreground"><input type="checkbox" checked={story.career.includePlans} onChange={e => update({ includePlans: e.target.checked })} />Incluir planos de carreira no currículo</label>
      </section>
      </details>
    </div>
  );
}
