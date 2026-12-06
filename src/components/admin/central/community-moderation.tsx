import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { moderationOptions, moderateCommunity } from "@/lib/community.functions";
import { CommunityDialog, useCommunityAction } from "@/components/ecosystem/community-forms";
import { useAdminPermission } from "./permissions";
export function CommunityModeration() {
  const { data, isPending, error, refetch } = useQuery(moderationOptions);
  const writable = useAdminPermission("community");
  const [selected, setSelected] = useState<{ id: string; hide: boolean } | null>(null), [reason, setReason] = useState("");
  const moderate = useServerFn(moderateCommunity), { busy, run } = useCommunityAction();
  return <section className="community-moderation"><header><ShieldCheck /><h2>Moderação da comunidade</h2></header>{isPending && <p role="status">Carregando denúncias…</p>}{error && <div role="alert"><p>{error.message}</p><Button onClick={() => refetch()}>Tentar novamente</Button></div>}{data?.map(r => <article className="community-topic" key={r.id}><header><span className="community-category">{{ profile: "Perfil", topic: "Debate", comment: "Resposta" }[r.kind]}</span><time>{new Date(r.created_at).toLocaleDateString("pt-BR")}</time></header><h3>Conteúdo denunciado</h3><p className="community-body">{r.content}</p><h3>Motivo da denúncia</h3><p className="community-body">{r.reason}</p><div className="community-actions"><Button disabled={!writable} variant="outline" onClick={() => { setReason(""); setSelected({ id: r.id, hide: false }); }}>Manter conteúdo</Button><Button disabled={!writable} onClick={() => { setReason(""); setSelected({ id: r.id, hide: true }); }}>Ocultar conteúdo</Button></div></article>)}{data && !data.length && <p className="py-6 text-muted-foreground">Nenhuma denúncia aguardando análise.</p>}{data && data.length === 100 && <p className="community-note">As primeiras 100 denúncias abertas estão exibidas; ao concluir análises, as seguintes aparecem.</p>}{selected && <CommunityDialog title={selected.hide ? "Ocultar conteúdo" : "Manter conteúdo"} description="A decisão encerra esta denúncia e registra a justificativa na auditoria." close={() => setSelected(null)}><form className="community-form" onSubmit={e => { e.preventDefault(); const decision = selected; void run(() => moderate({ data: { report_id: decision.id, hide_content: decision.hide, explanation: reason } }), "Moderação registrada.", () => setSelected(null)); }}><Label className="community-field">Justificativa da moderação<Textarea required minLength={5} maxLength={2000} rows={4} value={reason} onChange={e => setReason(e.target.value)} /></Label><Button disabled={busy || reason.trim().length < 5}>Confirmar decisão</Button></form></CommunityDialog>}</section>;
}