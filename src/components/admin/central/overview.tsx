import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Users,FileText,ArrowUpRight,MessagesSquare,Package,PenLine,Play,Wallet,Settings,ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataState,useCentralData } from "./data";
import { financialTotals,inPeriod,dailySeries } from "@/lib/admin/metrics";
import { formatPrice } from "@/lib/currency";
import { activeGrant } from "@/lib/ecosystem";
import { GlassPanel, QuietState } from "@/components/ecosystem/workbench";
import { useId } from "react";

export function PageHeading({eyebrow,title,description,children}:{eyebrow?:string;title:string;description?:string;children?:React.ReactNode}) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-3 text-xs font-semibold uppercase text-aqua-ink">{eyebrow??"CENTRAL ESENTORA"}</p><h1 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h1>{description&&<p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>}</div>{children}</div>;
}
export function PeriodFilter({value,onChange}:{value:{from:string;to:string};onChange:(v:{from:string;to:string})=>void}) {
  const [kind,setKind]=useState("30");
  const choose=(v:string)=>{setKind(v);if(v==="custom")return;const to=new Date(),from=new Date(); if(v==="month")from.setDate(1);else if(v==="previous"){from.setMonth(from.getMonth()-1,1);to.setDate(0);}else from.setDate(from.getDate()-Number(v)+1);from.setHours(0,0,0,0);to.setHours(23,59,59,999);onChange({from:from.toISOString(),to:to.toISOString()});};
  return <div className="flex flex-wrap gap-2"><select aria-label="Período" value={kind} onChange={e=>choose(e.target.value)} className="h-9 rounded-md border border-input bg-card px-3 text-sm"><option value="1">Hoje</option><option value="7">Últimos 7 dias</option><option value="30">Últimos 30 dias</option><option value="month">Mês atual</option><option value="previous">Mês anterior</option><option value="custom">Personalizado</option></select>{kind==="custom"&&<><Input type="date" aria-label="Data inicial" className="w-40" value={value.from.slice(0,10)} onChange={e=>{if(e.target.value)onChange({...value,from:new Date(`${e.target.value}T00:00:00Z`).toISOString()});}}/><Input type="date" aria-label="Data final" className="w-40" value={value.to.slice(0,10)} onChange={e=>{if(e.target.value)onChange({...value,to:new Date(`${e.target.value}T23:59:59Z`).toISOString()});}}/></>}</div>;
}
export function initialPeriod(){return {from:new Date(Date.now()-29*86400000).toISOString().slice(0,10)+"T00:00:00.000Z",to:new Date().toISOString()};}
export function Overview({ analytics = false }: { analytics?: boolean }) {
  const q = useCentralData(analytics ? "analytics" : "overview");
  const [period, setPeriod] = useState(initialPeriod);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const chartId = useId();
  if (!q.data) return <DataState query={q} />;
  const d = q.data;
  const registrations = d.users.filter(u => inPeriod(u.created_at, period.from, period.to));
  const orders = d.orders.filter(o => inPeriod(o.created_at, period.from, period.to));
  const resumes = d.resumes.filter(r => inPeriod(r.created_at, period.from, period.to));
  const tickets = d.tickets.filter(t => t.status !== "concluído");
  const totals = financialTotals(orders);
  const series = dailySeries(registrations, period.from, period.to);
  const max = Math.max(1, ...series.map(s => s.count));
  const points = series.map((s, i) => ({ x: 24 + i * 712 / Math.max(1, series.length - 1), y: 190 - s.count / max * 145, ...s }));
  const line = points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  const focus = points.find(p => p.date === selectedDay) ?? points.at(-1);
  const actions = [{ to: "/admin/crm", icon: Users, name: "Consultar membros" }, { to: "/admin/products", icon: Package, name: "Gerenciar produtos" }, { to: "/admin/content", icon: PenLine, name: "Editar conteúdo" }, { to: "/admin/content/projects", icon: Play, name: "Cadastrar projeto" }, { to: "/admin/orders", icon: Wallet, name: "Registrar pedido" }];
  return <div className="atelier-command">
    <PageHeading eyebrow={analytics ? "INTELIGÊNCIA OPERACIONAL" : "ESENTORA · CENTRAL DE COMANDO"} title={analytics ? "Entender para evoluir." : "Cuidar de cada presença."} description="Pessoas, entregas e decisões. Uma operação conectada."><PeriodFilter value={period} onChange={setPeriod} /></PageHeading>
    <div className="atelier-command-summary"><div><span className="ux-pulse" /><p>{d.users.length} membros no ecossistema</p></div><div><MessagesSquare /><p>{tickets.length ? `${tickets.length} atendimentos aguardando acompanhamento` : "Nenhum atendimento em aberto"}</p></div><time>Atualizado em {new Date(d.updatedAt).toLocaleString("pt-BR")}</time></div>
    <div className="atelier-metrics">{[{ icon: Users, title: "Novos membros", value: registrations.length, detail: "Cadastros no período" }, { icon: FileText, title: "Currículos", value: resumes.length, detail: "Documentos criados" }, { icon: Package, title: "Pedidos", value: orders.length, detail: "Registros no período" }, { icon: MessagesSquare, title: "Atendimentos", value: d.tickets.filter(t => inPeriod(t.created_at, period.from, period.to)).length, detail: "Solicitações recebidas" }].map(c => <article key={c.title} className="atelier-metric"><c.icon /><p>{c.title}</p><strong>{c.value}</strong><small>{c.detail}</small></article>)}</div>
    <div className="atelier-command-grid">
      <GlassPanel title="Novas histórias, ao longo do tempo" eyebrow="Evolução de cadastros" className="atelier-command-chart"><div className="atelier-chart-read"><strong>{focus?.count ?? 0}</strong><span>cadastros em {focus?.date ?? "—"}</span></div><svg viewBox="0 0 760 220" role="img" aria-label="Cadastros diários no período selecionado"><defs><linearGradient id={chartId} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--aqua)" stopOpacity=".32" /><stop offset="1" stopColor="var(--aqua)" stopOpacity="0" /></linearGradient></defs>{[45, 117, 190].map(y => <line key={y} x1="24" x2="736" y1={y} y2={y} className="atelier-chart-grid" />)}{points.length > 0 && <><path d={`${line} L${points.at(-1)?.x ?? 24} 210 L24 210 Z`} fill={`url(#${chartId})`} /><path d={line} className="atelier-chart-line" pathLength="1" /></>}{focus && <><line x1={focus.x} x2={focus.x} y1={focus.y} y2="210" className="atelier-chart-grid" /><circle cx={focus.x} cy={focus.y} r="5" className="atelier-chart-point" /></>}</svg><div className="atelier-daily-axis">{points.map(p => <Button key={p.date} variant="ghost" size="sm" title={`${p.date}: ${p.count} cadastros`} aria-label={`${p.date}: ${p.count} cadastros`} aria-pressed={focus?.date === p.date} onClick={() => setSelectedDay(p.date)}>{p.date.slice(-2)}</Button>)}</div><p className="atelier-caption">{registrations.length ? `${registrations.length} cadastros registrados no período.` : "Nenhum cadastro registrado no período selecionado."}</p></GlassPanel>
      <GlassPanel title="Entregas e acessos" eyebrow="Estado da operação"><div className="atelier-operation-list">{[...new Set(d.grants.map(g => g.product))].map(product => <div key={product}><span className="capitalize">{product}</span><strong>{d.grants.filter(g => g.product === product && activeGrant(g)).length}</strong><small>acessos ativos</small></div>)}</div>{!d.grants.length && <QuietState title="Nenhum acesso registrado." />}<dl className="atelier-facts"><div><dt>Materiais em rascunho</dt><dd>{d.materials.length}</dd></div><div><dt>Perfis apresentados</dt><dd>{d.profiles.filter(p => p.onboarding_complete).length}</dd></div><div><dt>Acessos no período</dt><dd>{d.users.filter(u => inPeriod(u.last_sign_in_at, period.from, period.to)).length}</dd></div></dl><p className="atelier-caption">Acessos e entregas não equivalem a pagamentos.</p></GlassPanel>
      <GlassPanel title="Financeiro, sem atalhos" eyebrow="Receita registrada"><div className="atelier-financial-totals">{totals.map(t => <div key={t.currency}><p>{t.currency} · pagamentos registrados</p><strong>{formatPrice(t.paid, t.currency === "BRL" ? "BR" : "ES")}</strong><small>Pendente: {formatPrice(t.pending, t.currency === "BRL" ? "BR" : "ES")}</small></div>)}</div><p className="atelier-caption">Pagamento online não conectado. Valores pendentes não são receita recebida.</p><Button variant="ghost" asChild><Link to="/admin/finance">Consultar financeiro<ArrowUpRight /></Link></Button></GlassPanel>
      <GlassPanel title="Acompanhar o que importa" eyebrow="Atendimentos em aberto">{tickets.slice(0, 5).map(t => <Link key={t.id} to="/admin/support" search={{ record: t.id }} className="atelier-operation-ticket"><span><strong>{t.subject}</strong><small>{t.priority} · {t.status}</small></span><ArrowUpRight /></Link>)}{!tickets.length && <QuietState title="Operação em dia.">Nenhuma solicitação aberta.</QuietState>}</GlassPanel>
    </div>
    {!analytics && <section className="atelier-command-actions"><p className="atelier-eyebrow">Conduzir a operação</p><div>{actions.map(a => <Button key={a.to} variant="outline" asChild><Link to={a.to}><a.icon />{a.name}<ArrowUpRight /></Link></Button>)}</div></section>}
    <GlassPanel title="Acontecimentos recentes" eyebrow="Rastreabilidade da operação" action={<Button variant="ghost" size="sm" asChild><Link to="/admin/audit">Consultar auditoria<ArrowUpRight /></Link></Button>}><div className="atelier-audit-stream">{d.audit.slice(0, 5).map(a => <div key={a.id}><span className="atelier-notice-dot" /><p>{a.action.replaceAll("_", " ")}</p><time>{new Date(a.created_at).toLocaleString("pt-BR")}</time></div>)}</div>{!d.audit.length && <QuietState title="Nenhuma ação registrada." />}</GlassPanel>
  </div>;
}
