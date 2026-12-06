import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Send, Save, Flag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CATEGORIES, communityProfileSchema, type CommunityTopic, type ReportTarget, type categorySchema } from "@/lib/community";
import { saveCommunityProfile, publishCommunity, reportCommunityContent, discussionOptions, removeCommunityContent } from "@/lib/community.functions";
import type { z } from "zod";

export function useCommunityAction() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<unknown>, message: string, done?: () => void) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      await Promise.all([qc.invalidateQueries({ queryKey: ["community"] }), qc.invalidateQueries({ queryKey: ["community-discussion"] }), qc.invalidateQueries({ queryKey: ["community-moderation"] })]);
      toast.success(message); done?.();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível concluir."); }
    finally { setBusy(false); }
  }
  return { busy, run };
}
export function CommunityDialog({ title, description, close, children }: { title: string; description: string; close: () => void; children: ReactNode }) {
  return <Dialog open onOpenChange={open => { if (!open) close(); }}><DialogContent className="community-dialog"><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>{children}</DialogContent></Dialog>;
}
export function CommunityProfileForm({ initial, close }: { initial: z.infer<typeof communityProfileSchema> | null; close: () => void }) {
  const [value, setValue] = useState(initial ?? { display_name: "", headline: "", bio: "", skills: "", interests: "", published: false });
  const save = useServerFn(saveCommunityProfile), { busy, run } = useCommunityAction();
  const fields = [
    { key: "display_name", label: "Nome na comunidade", max: 100, placeholder: "Como você quer se apresentar" },
    { key: "headline", label: "Área ou atuação", max: 160, placeholder: "Sua atuação profissional" },
    { key: "bio", label: "Apresentação", max: 1600, placeholder: "Seu trabalho, sua perspectiva e o que você gostaria de trocar" },
    { key: "skills", label: "Competências", max: 600, placeholder: "Separe suas competências por vírgulas" },
    { key: "interests", label: "Interesses de colaboração", max: 600, placeholder: "Assuntos e oportunidades que fazem sentido para você" },
  ] as const;
  return <form className="community-form" onSubmit={e => { e.preventDefault(); const parsed = communityProfileSchema.safeParse(value); if (!parsed.success) { toast.error("Revise seu nome e os campos do perfil."); return; } void run(() => save({ data: parsed.data }), "Perfil da comunidade salvo.", close); }}>
    {fields.map(f => <Label key={f.key} className="community-field">{f.label}{f.key === "bio" ? <Textarea rows={4} maxLength={f.max} value={value[f.key]} placeholder={f.placeholder} onChange={e => setValue({ ...value, [f.key]: e.target.value })} /> : <Input required={f.key === "display_name"} minLength={f.key === "display_name" ? 2 : undefined} maxLength={f.max} value={value[f.key]} placeholder={f.placeholder} onChange={e => setValue({ ...value, [f.key]: e.target.value })} />}</Label>)}
    <Label className="community-consent"><Checkbox checked={value.published} onCheckedChange={v => setValue({ ...value, published: v === true })} /><span>Mostrar este perfil aos membros da Comunidade<small>Somente estes campos serão compartilhados. Seu currículo, trajetória, e-mail e foto privada não serão publicados. Você pode retirar o perfil quando quiser.</small></span></Label>
    <Button type="submit" disabled={busy}><Save />{busy ? "Salvando…" : "Salvar perfil"}</Button>
  </form>;
}
export function TopicForm({ close }: { close: () => void }) {
  const [title, setTitle] = useState(""), [body, setBody] = useState(""), [category, setCategory] = useState<z.infer<typeof categorySchema>>("carreira");
  const publish = useServerFn(publishCommunity), { busy, run } = useCommunityAction();
  return <form className="community-form" onSubmit={e => { e.preventDefault(); void run(() => publish({ data: { kind: "topic", title, body, category } }), "Debate publicado.", close); }}>
    <Label className="community-field">Assunto<Input required minLength={3} maxLength={180} value={title} onChange={e => setTitle(e.target.value)} /></Label>
    <Label className="community-field">Categoria<select value={category} onChange={e => { const key = e.target.value; if (key in CATEGORIES) setCategory(key as z.infer<typeof categorySchema>); }}>{Object.entries(CATEGORIES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></Label>
    <Label className="community-field">Sua publicação<Textarea required rows={7} maxLength={6000} value={body} onChange={e => setBody(e.target.value)} /></Label>
    <p className="community-note">Compartilhe experiências e perguntas com respeito. Não publique dados pessoais de outras pessoas.</p>
    <Button type="submit" disabled={busy || !title.trim() || !body.trim()}><Send />{busy ? "Publicando…" : "Publicar debate"}</Button>
  </form>;
}
export function ReportForm({ target, close }: { target: ReportTarget; close: () => void }) {
  const [explanation, setExplanation] = useState("");
  const report = useServerFn(reportCommunityContent), { busy, run } = useCommunityAction();
  return <form className="community-form" onSubmit={e => { e.preventDefault(); void run(() => report({ data: { ...target, explanation } }), "Denúncia enviada à equipe.", close); }}><Label className="community-field">Motivo da denúncia<Textarea required minLength={5} maxLength={1000} rows={5} value={explanation} onChange={e => setExplanation(e.target.value)} /></Label><Button disabled={busy || explanation.trim().length < 5}><Flag />Enviar denúncia</Button></form>;
}
export function Discussion({ topic, userId, participating, onReport, onJoin, close }: { topic: CommunityTopic; userId: string; participating: boolean; onReport: (target: ReportTarget) => void; onJoin: () => void; close: () => void }) {
  const [page, setPage] = useState(0), [body, setBody] = useState("");
  const { data, isPending, error, refetch } = useQuery(discussionOptions(topic.id, page));
  const publish = useServerFn(publishCommunity), remove = useServerFn(removeCommunityContent), { busy, run } = useCommunityAction();
  const [deleting, setDeleting] = useState<{ kind: "topic" | "comment"; target: string } | null>(null);
  return <div className="community-discussion"><header><span className="community-category">{CATEGORIES[topic.category]}</span><p>{topic.author_name} · {new Date(topic.created_at).toLocaleDateString("pt-BR")}</p></header><p className="community-body">{topic.body}</p>
    <div className="community-actions">{topic.author_id === userId ? <Button variant="ghost" size="sm" onClick={() => setDeleting({ kind: "topic", target: topic.id })}><Trash2 />Excluir debate</Button> : <Button variant="ghost" size="sm" onClick={() => onReport({ kind: "topic", target: topic.id })}><Flag />Denunciar debate</Button>}</div>
    <h3>Respostas</h3>{isPending && <p role="status">Carregando respostas…</p>}{error && <div role="alert"><p>{error.message}</p><Button variant="outline" onClick={() => refetch()}>Tentar novamente</Button></div>}
    {data?.rows.map(c => <article className="community-reply" key={c.id}><header><strong>{c.author_name}</strong><time>{new Date(c.created_at).toLocaleDateString("pt-BR")}</time></header><p className="community-body">{c.body}</p>{c.author_id === userId ? <Button size="sm" variant="ghost" onClick={() => setDeleting({ kind: "comment", target: c.id })}><Trash2 />Excluir resposta</Button> : <Button size="sm" variant="ghost" onClick={() => onReport({ kind: "comment", target: c.id })}><Flag />Denunciar resposta</Button>}</article>)}
    {data && !data.total && <p className="community-note">Ainda não há respostas. Sua perspectiva pode abrir a conversa.</p>}
    {data && data.total > 30 && <div className="community-actions"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Ver anteriores</Button><Button variant="outline" disabled={(page + 1) * 30 >= data.total} onClick={() => setPage(page + 1)}>Ver próximas</Button></div>}
    {participating ? <form className="community-form" onSubmit={e => { e.preventDefault(); void run(() => publish({ data: { kind: "comment", topic_id: topic.id, body } }), "Resposta publicada.", () => { setBody(""); setPage(0); }); }}><Label className="community-field">Sua resposta<Textarea required maxLength={3000} rows={4} value={body} onChange={e => setBody(e.target.value)} /></Label><Button disabled={busy || !body.trim()}><Send />Responder debate</Button></form> : <Button variant="outline" onClick={onJoin}>Criar meu perfil para responder</Button>}
    {deleting && <CommunityDialog title="Excluir conteúdo?" description={deleting.kind === "topic" ? "O debate e suas respostas serão excluídos. Esta ação não pode ser desfeita." : "Sua resposta será excluída. Esta ação não pode ser desfeita."} close={() => setDeleting(null)}><div className="community-actions"><Button variant="outline" onClick={() => setDeleting(null)}>Manter conteúdo</Button><Button disabled={busy} onClick={() => { const target = deleting; void run(() => remove({ data: target }), "Conteúdo excluído.", () => { setDeleting(null); if (target.kind === "topic") close(); }); }}>Confirmar exclusão</Button></div></CommunityDialog>}
  </div>;
}