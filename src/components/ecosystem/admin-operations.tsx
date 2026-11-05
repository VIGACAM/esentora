import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, FileText, Search, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { getAdminOperations, adminOperation, getContentRevision } from "@/lib/ecosystem.functions";
import { activeGrant, PRODUCT_CODES, trajectoryText, trajectorySchema } from "@/lib/ecosystem";
export type AdminArea = "overview" | "members" | "support" | "commercial" | "audit" | "content";
export function AdminOperations({
  area,
  onArea,
  onRevision,
}: {
  area: AdminArea;
  onArea: (a: AdminArea) => void;
  onRevision: (data: unknown) => void;
}) {
  const qc = useQueryClient();
  useEffect(() => {
    const refresh = () => qc.invalidateQueries({ queryKey: ["admin-operations"] });
    window.addEventListener("esentora-content-saved", refresh);
    return () => window.removeEventListener("esentora-content-saved", refresh);
  }, [qc]);
  const fn = useServerFn(getAdminOperations);
  const q = useQuery({ queryKey: ["admin-operations"], queryFn: () => fn() });
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  if (q.isPending)
    return (
      <p className="animate-pulse py-8 text-muted-foreground">Reunindo os registros da ESENTORA…</p>
    );
  if (q.error || !q.data)
    return (
      <div>
        <p className="text-destructive">{q.error?.message}</p>
        <Button onClick={() => q.refetch()}>Tentar novamente</Button>
      </div>
    );
  const d = q.data;
  const member = d.users.find((u) => u.id === selected);
  const p = d.profiles.find((p) => p.id === selected);
  const visible = d.users.filter((u) => {
    const profile = d.profiles.find((p) => p.id === u.id);
    return (
      `${u.email} ${profile?.name ?? ""} ${profile?.professional_area ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (filter === "all" ||
        (filter === "suspended" && profile?.suspended) ||
        (filter === "unconfirmed" && !u.confirmed) ||
        (filter === "free" && !d.grants.some((g) => g.user_id === u.id && activeGrant(g))) ||
        (filter === "paid" && d.grants.some((g) => g.user_id === u.id && activeGrant(g))))
    );
  });
  return (
    <>
      {area === "overview" && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { title: "Membros cadastrados", value: d.users.length, icon: Users },
              {
                title: "Acessos concedidos ativos",
                value: d.grants.filter((g) => activeGrant(g)).length,
                icon: ShieldCheck,
              },
              {
                title: "Solicitações abertas",
                value: d.tickets.filter((t) => t.status !== "concluído").length,
                icon: Clock,
              },
              { title: "Pedidos registrados", value: d.orders.length, icon: FileText },
            ].map((c) => (
              <div key={c.title} className="border-b border-border py-6">
                <c.icon className="mb-5 text-aqua-ink" />
                <p className="font-display text-4xl">{c.value}</p>
                <p className="mt-3 text-sm text-muted-foreground">{c.title}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section>
              <div className="mb-5 flex justify-between">
                <h2 className="font-display text-2xl">Novas histórias</h2>
                <Button variant="link" onClick={() => onArea("members")}>
                  Ver membros
                  <ArrowRight />
                </Button>
              </div>
              {d.users
                .slice()
                .reverse()
                .slice(0, 6)
                .map((u) => (
                  <Button
                    variant="ghost"
                    key={u.id}
                    className="h-auto w-full justify-between border-b border-border py-4 text-left"
                    onClick={() => {
                      setSelected(u.id);
                      onArea("members");
                    }}
                  >
                    <span className="min-w-0 truncate">
                      {d.profiles.find((p) => p.id === u.id)?.name || u.email}
                      <small className="mt-1 block text-muted-foreground">
                        {new Date(u.created_at).toLocaleDateString("pt-BR")}
                      </small>
                    </span>
                    <ArrowRight />
                  </Button>
                ))}
            </section>
            <section>
              <h2 className="mb-5 font-display text-2xl">Atividades administrativas</h2>
              {!d.audit.length && (
                <p className="text-sm text-muted-foreground">Nenhuma ação registrada ainda.</p>
              )}
              {d.audit.slice(0, 6).map((a) => (
                <div key={a.id} className="border-b border-border py-4 text-sm">
                  <p>{actionLabel(a.action)}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {new Date(a.created_at).toLocaleString("pt-BR")}
                  </p>
                </div>
              ))}
            </section>
          </div>
        </>
      )}
      {area === "members" && (
        <>
          <div className="mb-6 flex flex-wrap gap-3">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                className="pl-10"
                aria-label="Buscar membros"
                placeholder="Nome, e-mail ou área profissional"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              aria-label="Filtrar membros"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">Todos os membros</option>
              <option value="free">Sem acesso concedido</option>
              <option value="paid">Com acesso concedido</option>
              <option value="suspended">Suspensos</option>
              <option value="unconfirmed">E-mail não confirmado</option>
            </select>
          </div>
          <div className="grid gap-8 xl:grid-cols-[1fr_1fr]">
            <section className="min-w-0">
              {visible.map((u) => (
                <Button
                  variant="ghost"
                  key={u.id}
                  className={`mb-1 h-auto w-full justify-between whitespace-normal border-b border-border px-3 py-4 text-left ${selected === u.id ? "bg-secondary" : ""}`}
                  onClick={() => setSelected(u.id)}
                >
                  <span className="min-w-0 break-all">
                    <strong>
                      {d.profiles.find((p) => p.id === u.id)?.name || "Sem nome informado"}
                    </strong>
                    <small className="mt-1 block text-muted-foreground">{u.email}</small>
                  </span>
                  <ArrowRight className="shrink-0" />
                </Button>
              ))}
              {!visible.length && (
                <p className="py-8 text-sm text-muted-foreground">Nenhum membro encontrado.</p>
              )}
            </section>
            {member && <MemberRecord key={member.id} user={member} profile={p} data={d} />}
          </div>
        </>
      )}
      {area === "support" && (
        <section>
          <h2 className="mb-6 font-display text-2xl">Conversas que precisam de atenção</h2>
          {!d.tickets.length && (
            <p className="py-10 text-muted-foreground">Nenhuma solicitação recebida.</p>
          )}
          {d.tickets.map((t) => (
            <AdminTicket
              key={t.id}
              messages={d.messages.filter((m) => m.ticket_id === t.id)}
              ticket={t}
              email={d.users.find((u) => u.id === t.user_id)?.email ?? ""}
            />
          ))}
        </section>
      )}
      {area === "commercial" && (
        <section>
          <h2 className="font-display text-2xl">Contratações e assinaturas</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Pagamento online não conectado. Acessos manuais não são pagamentos nem contratações
            aprovadas.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-3">Membro</th>
                  <th>Produto</th>
                  <th>Valor</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {d.orders.map((o) => (
                  <tr key={o.id} className="border-b border-border">
                    <td className="py-4">{d.users.find((u) => u.id === o.user_id)?.email}</td>
                    <td>{o.product}</td>
                    <td>
                      {o.amount} {o.currency}
                    </td>
                    <td>{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!d.orders.length && (
              <p className="py-8 text-muted-foreground">Ainda não há pedidos registrados.</p>
            )}
          </div>
          <h3 className="mt-8 font-display text-2xl">Assinaturas registradas</h3>
          {!d.subscriptions.length && (
            <p className="mt-4 text-sm text-muted-foreground">Nenhuma assinatura registrada.</p>
          )}
          {d.subscriptions.map((s) => (
            <div key={s.user_id} className="border-b border-border py-4 text-sm">
              {d.users.find((u) => u.id === s.user_id)?.email} · {s.plan} · {s.status} · até{" "}
              {new Date(s.current_period_end).toLocaleDateString("pt-BR")}
            </div>
          ))}
        </section>
      )}
      {area === "audit" && (
        <section>
          <h2 className="mb-6 font-display text-2xl">Histórico de decisões</h2>
          {!d.audit.length && <p className="text-muted-foreground">Nenhuma ação registrada.</p>}
          {d.audit.map((a) => (
            <article key={a.id} className="border-b border-border py-5">
              <p className="font-medium">{actionLabel(a.action)}</p>
              <p className="mt-2 text-sm text-muted-foreground">{a.reason}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {d.users.find((u) => u.id === a.actor_id)?.email ?? "Administrador"} ·{" "}
                {new Date(a.created_at).toLocaleString("pt-BR")}
              </p>
            </article>
          ))}
        </section>
      )}
      {area === "content" && (
        <section className="mb-8">
          <h2 className="mb-4 font-display text-2xl">Versões salvas</h2>
          <div className="flex flex-wrap gap-3">
            {d.revisions.map((r) => (
              <RevisionButton key={r.id} row={r} onRevision={onRevision} />
            ))}
            {!d.revisions.length && (
              <p className="text-sm text-muted-foreground">Nenhuma versão salva ainda.</p>
            )}
          </div>
        </section>
      )}
    </>
  );
}
type Operations = Awaited<ReturnType<typeof getAdminOperations>>;
function useOperation() {
  const fn = useServerFn(adminOperation);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-operations"] });
      qc.invalidateQueries({ queryKey: ["member-space"] });
      toast.success("Ação registrada e concluída.");
    },
    onError: (e) => toast.error(e.message),
  });
}
function MemberRecord({
  user,
  profile,
  data,
}: {
  user: Operations["users"][number];
  profile: Operations["profiles"][number] | undefined;
  data: Operations;
}) {
  const [reason, setReason] = useState("");
  const [product, setProduct] = useState<(typeof PRODUCT_CODES)[number]>("vita");
  const [expires, setExpires] = useState("");
  const [trajectory, setTrajectory] = useState<string | null>(null);
  const op = useOperation();
  const grants = data.grants.filter((g) => g.user_id === user.id && activeGrant(g));
  function act(action: "grant" | "note" | "suspend" | "reactivate" | "view_trajectory") {
    if (reason.trim().length < 5) {
      toast.error("Registre um motivo com pelo menos 5 caracteres.");
      return;
    }
    op.mutate(
      {
        data: {
          action,
          userId: user.id,
          reason,
          product,
          expires: expires ? new Date(expires).toISOString() : undefined,
        },
      },
      {
        onSuccess: (r) => {
          if (action === "view_trajectory")
            setTrajectory(trajectoryText(trajectorySchema.parse(r.trajectory)));
          else setReason("");
        },
      },
    );
  }
  return (
    <section className="min-w-0 border-l border-border pl-6">
      <p className="text-xs text-aqua-ink">FICHA DO MEMBRO</p>
      <h2 className="mt-3 break-words font-display text-3xl">
        {profile?.name || "Nome não informado"}
      </h2>
      <p className="mt-2 break-all text-sm text-muted-foreground">{user.email}</p>
      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
        {[
          ["Área", profile?.professional_area],
          ["Momento", profile?.professional_status],
          ["Objetivo", profile?.goal],
          [
            "Conta",
            profile?.suspended ? "Suspensa" : user.confirmed ? "Confirmada" : "Não confirmada",
          ],
          ["Cadastro", new Date(user.created_at).toLocaleDateString("pt-BR")],
          [
            "Último acesso",
            user.last_sign_in_at
              ? new Date(user.last_sign_in_at).toLocaleDateString("pt-BR")
              : "Sem registro",
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="mt-1">{v || "Não informado"}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-7 font-semibold">Acessos habilitados</h3>
      {!grants.length && (
        <p className="mt-3 text-sm text-muted-foreground">
          Conta gratuita · nenhum produto concedido.
        </p>
      )}
      {grants.map((g) => (
        <div key={g.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>
            {g.product}{" "}
            {g.expires_at && `· até ${new Date(g.expires_at).toLocaleDateString("pt-BR")}`}
          </span>
          <Button
            size="sm"
            variant="ghost"
            disabled={op.isPending || reason.length < 5}
            onClick={() =>
              op.mutate({ data: { action: "revoke", userId: user.id, recordId: g.id, reason } })
            }
          >
            Revogar
          </Button>
        </div>
      ))}
      <h3 className="mt-7 font-semibold">Materiais registrados</h3>
      {data.resumes
        .filter((r) => r.user_id === user.id)
        .map((r) => (
          <p key={r.id} className="mt-2 text-sm text-muted-foreground">
            {r.title} · {new Date(r.updated_at).toLocaleDateString("pt-BR")}
          </p>
        ))}
      <div className="mt-7 space-y-4 border-t border-border pt-6">
        <Label>
          Motivo ou observação
          <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        </Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Label>
            Produto
            <select
              value={product}
              onChange={(e) => setProduct(e.target.value as typeof product)}
              className="mt-2 h-10 w-full border border-input bg-background px-2"
            >
              {PRODUCT_CODES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Label>
          <Label>
            Fim do acesso (opcional)
            <Input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </Label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={op.isPending} onClick={() => act("grant")}>
            <Check />
            Conceder acesso manual
          </Button>
          <Button variant="outline" disabled={op.isPending} onClick={() => act("note")}>
            Registrar observação
          </Button>
          <Button
            variant="ghost"
            disabled={op.isPending}
            onClick={() => act(profile?.suspended ? "reactivate" : "suspend")}
          >
            {profile?.suspended ? "Reativar conta" : "Suspender conta"}
          </Button>
          <Button variant="ghost" disabled={op.isPending} onClick={() => act("view_trajectory")}>
            Consultar trajetória com motivo
          </Button>
        </div>
      </div>
      {trajectory && (
        <div className="mt-6 whitespace-pre-wrap border-l-2 border-aqua pl-4 text-sm">
          {trajectory}
        </div>
      )}
      <h3 className="mt-7 font-semibold">Observações administrativas</h3>
      {data.notes
        .filter((n) => n.user_id === user.id)
        .map((n) => (
          <p key={n.id} className="mt-3 border-b border-border pb-3 text-sm">
            {n.body}
          </p>
        ))}
    </section>
  );
}
function AdminTicket({
  ticket,
  email,
  messages,
}: {
  ticket: Operations["tickets"][number];
  email: string;
  messages: Operations["messages"];
}) {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState(ticket.status);
  const op = useOperation();
  return (
    <article className="mb-6 border-b border-border pb-6">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h3 className="font-semibold">{ticket.subject}</h3>
          <p className="mt-2 text-xs text-muted-foreground">
            {email} · {ticket.category} · {ticket.status}
          </p>
        </div>
        <select
          aria-label="Situação do atendimento"
          className="h-10 border border-input bg-background px-3 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["recebido", "em análise", "aguardando usuário", "em andamento", "concluído"].map(
            (s) => (
              <option key={s}>{s}</option>
            ),
          )}
        </select>
      </div>
      <div className="mt-4 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className="border-l-2 border-aqua pl-4">
            <p className="whitespace-pre-wrap text-sm">{m.body}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(m.created_at).toLocaleString("pt-BR")}
            </p>
          </div>
        ))}
      </div>
      <Textarea
        className="mt-4"
        aria-label="Resposta administrativa"
        placeholder="Resposta ao membro e motivo da atualização"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <Button
        className="mt-3"
        disabled={body.length < 5 || op.isPending}
        onClick={() =>
          op.mutate(
            {
              data: {
                action: "support",
                userId: ticket.user_id,
                recordId: ticket.id,
                status: status as "recebido",
                reason: body,
              },
            },
            { onSuccess: () => setBody("") },
          )
        }
      >
        Responder e atualizar
      </Button>
    </article>
  );
}
function RevisionButton({
  row,
  onRevision,
}: {
  row: Operations["revisions"][number];
  onRevision: (v: unknown) => void;
}) {
  const fn = useServerFn(getContentRevision);
  const load = useMutation({
    mutationFn: fn,
    onSuccess: onRevision,
    onError: (e) => toast.error(e.message),
  });
  return (
    <Button
      variant="outline"
      disabled={load.isPending}
      onClick={() => load.mutate({ data: { id: row.id } })}
    >
      {row.state === "draft" ? "Rascunho" : "Publicado"} ·{" "}
      {new Date(row.created_at).toLocaleString("pt-BR")}
    </Button>
  );
}
function actionLabel(action: string) {
  return (
    (
      {
        grant: "Acesso concedido",
        revoke: "Acesso revogado",
        note: "Observação registrada",
        suspend: "Conta suspensa",
        reactivate: "Conta reativada",
        view_trajectory: "Consulta de trajetória",
        support: "Atendimento atualizado",
        publish_content: "Conteúdo publicado",
        draft_content: "Rascunho salvo",
      } as Record<string, string>
    )[action] ?? action
  );
}
