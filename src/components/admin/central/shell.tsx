import { Outlet, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Home,Users,MessagesSquare,Network,Package,ShoppingBag,FileText,PanelsTopLeft,PenLine,Play,Wallet,ChartNoAxesCombined,Plug,Shield,History,Settings,Search,Menu,ChevronDown,ChevronLeft,Sun,Moon,Bell,LogOut,ArrowUpRight,X } from "lucide-react";
import { Logo } from "@/components/esentora/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog,DialogContent,DialogHeader,DialogTitle } from "@/components/ui/dialog";
import { getAdminAccess,markAdminNotice } from "@/lib/admin/central.functions";
import { modules,canAccess } from "@/lib/admin/registry";
import { useTheme } from "@/lib/theme";
import { supabase } from "@/integrations/supabase/client";
import { useCentralData } from "./data";
const icons={home:Home,users:Users,messages:MessagesSquare,network:Network,box:Package,bag:ShoppingBag,file:FileText,grid:PanelsTopLeft,pen:PenLine,play:Play,wallet:Wallet,chart:ChartNoAxesCombined,plug:Plug,shield:Shield,history:History,settings:Settings};
export function AdminShell() {
  const read=useServerFn(getAdminAccess);
  const q=useQuery({queryKey:["admin-access"],queryFn:()=>read()});
  const pathname=useRouterState({select:s=>s.location.pathname});
  const navigate=useNavigate(); const qc=useQueryClient(); const {theme,toggle}=useTheme();
  const [mobile,setMobile]=useState(false),[collapsed,setCollapsed]=useState(false),[searchOpen,setSearchOpen]=useState(false),[notices,setNotices]=useState(false);
  const [closed,setClosed]=useState<string[]>([]);
  const current=[...modules].reverse().find(m=>pathname===m.path||pathname.startsWith(m.path+"/"))??modules[0];
  if(q.isPending)return <main className="grid min-h-screen place-items-center bg-background">Carregando Central ESENTORA…</main>;
  if(!q.data?.allowed||q.error)return <main className="grid min-h-screen place-items-center bg-background p-6"><div className="text-center"><Shield className="mx-auto text-aqua-ink"/><h1 className="mt-5 font-display text-4xl">Acesso restrito</h1><p className="mt-3 text-muted-foreground">Sua conta não possui acesso administrativo.</p><Button asChild className="mt-5"><Link to="/membros">Voltar ao meu espaço</Link></Button></div></main>;
  const access=q.data;
  if(!canAccess(access.superAdmin,access.permissions,current.id))return <main className="p-8"><h1>Você não tem permissão para este módulo.</h1><Button asChild><Link to="/admin/support">Atendimento</Link></Button></main>;
  const allowed=modules.filter(m=>canAccess(access.superAdmin,access.permissions,m.id));
  const groups=[...new Set(allowed.map(m=>m.group))];
  return <div className={`admin-central min-h-screen bg-background text-foreground ${collapsed?"admin-compact":""}`}>
    {mobile&&<div className="fixed inset-0 z-40 bg-deep/60 lg:hidden" onClick={()=>setMobile(false)} />}
    <aside className={`admin-sidebar ${mobile?"admin-sidebar-open":""}`}>
      <div className="flex h-20 items-center justify-between gap-2 border-b border-deep-foreground/10 px-5"><Link to="/admin" aria-label="ESENTORA — Central"><Logo className={collapsed?"w-12":"w-36"}/></Link><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Fechar menu" onClick={()=>setMobile(false)}><X/></Button></div>
      <nav aria-label="Administração" className="flex-1 overflow-y-auto px-3 py-6">
        {groups.map(group=><section key={group} className="mb-4"><Button variant="ghost" onClick={()=>setClosed(c=>c.includes(group)?c.filter(g=>g!==group):[...c,group])} className="admin-group-title w-full justify-between text-deep-muted" aria-expanded={!closed.includes(group)}>{!collapsed&&group}<ChevronDown className={closed.includes(group)?"-rotate-90":""}/></Button>
        {!closed.includes(group)&&allowed.filter(m=>m.group===group).map(m=>{const Icon=icons[m.icon];return <Link key={m.id} to={m.path} title={m.name} onClick={()=>setMobile(false)} className={`admin-nav-link ${current.id===m.id?"admin-nav-active":""}`}><Icon className="size-[18px] shrink-0"/>{!collapsed&&<span>{m.name}</span>}</Link>;})}</section>)}
      </nav>
      <div className="border-t border-deep-foreground/10 p-4"><Link to="/" className="flex items-center gap-2 text-xs text-deep-muted"><ArrowUpRight className="size-4"/>{!collapsed&&"Visitar ESENTORA"}</Link><Button variant="ghost" size="sm" className="mt-3 hidden text-deep-muted lg:inline-flex" onClick={()=>setCollapsed(!collapsed)} aria-label={collapsed?"Expandir navegação":"Recolher navegação"}><ChevronLeft className={collapsed?"rotate-180":""}/>{!collapsed&&"Recolher"}</Button></div>
    </aside>
    <div className="admin-main">
      <header className="admin-header"><div className="flex min-w-0 items-center gap-3"><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu" onClick={()=>setMobile(true)}><Menu/></Button><Button variant="outline" className="admin-search-trigger justify-start text-muted-foreground" onClick={()=>setSearchOpen(true)}><Search/><span className="truncate">Buscar na central</span></Button></div><div className="flex items-center gap-1 sm:gap-3"><Button variant="ghost" size="icon" aria-label="Alternar tema" title="Alternar tema" onClick={toggle}>{theme==="dark"?<Sun/>:<Moon/>}</Button><Button variant="ghost" size="icon" aria-label="Pendências administrativas" title="Pendências administrativas" onClick={()=>setNotices(true)}><Bell/></Button><span className="hidden border-l border-border pl-4 text-xs sm:block">{access.superAdmin?"Administrador geral":"Equipe ESENTORA"}</span><Button variant="ghost" size="icon" aria-label="Sair" title="Sair" onClick={async()=>{await qc.cancelQueries();qc.clear();await supabase.auth.signOut();await navigate({to:"/auth",replace:true});}}><LogOut/></Button></div></header>
      <main className="admin-content"><div className="mb-7 flex items-center gap-2 text-xs text-muted-foreground"><Link to="/admin">Central</Link><span>/</span><span className="text-foreground">{current.name}</span></div><Outlet/></main>
      <footer className="border-t border-border px-6 py-5 text-xs text-muted-foreground">ESENTORA · Central de gestão <span className="float-right">Dados reais. Decisões conscientes.</span></footer>
    </div>
    {searchOpen&&<AdminSearch open onClose={()=>setSearchOpen(false)} superAdmin={access.superAdmin}/>}
    {notices&&<AdminNotices open onClose={()=>setNotices(false)} superAdmin={access.superAdmin}/>}
  </div>;
}
function AdminSearch({open,onClose,superAdmin}:{open:boolean;onClose:()=>void;superAdmin:boolean}) {
  const [text,setText]=useState(""); const q=useCentralData(superAdmin?"overview":"projects"); const d=q.data;
  const items=d?[...d.users.map(u=>({id:u.id,name:d.profiles.find(p=>p.id===u.id)?.name||u.email,detail:u.email,type:"Membros",path:"/admin/crm" as const})),...d.orders.map(o=>({id:o.id,name:o.product,detail:o.id,type:"Pedidos",path:"/admin/orders" as const})),...d.tickets.map(t=>({id:t.id,name:t.subject,detail:t.category,type:"Atendimentos",path:"/admin/support" as const})),...modules.map(m=>({id:m.id,name:m.name,detail:"",type:"Módulos",path:m.path}))]:[];
  return <Dialog open={open} onOpenChange={onClose}><DialogContent className="sm:max-w-xl"><DialogHeader><DialogTitle>Busca global</DialogTitle></DialogHeader><Input autoFocus aria-label="Busca global" placeholder="Membro, pedido, atendimento ou módulo" value={text} onChange={e=>setText(e.target.value)}/><div className="max-h-96 overflow-y-auto">{items.filter(i=>`${i.name} ${i.detail}`.toLowerCase().includes(text.toLowerCase())).slice(0,25).map(i=><Link key={`${i.type}-${i.id}`} to={i.path} search={{record:i.id}} onClick={onClose} className="flex justify-between gap-3 border-b border-border py-3 text-sm hover:text-aqua-ink"><span className="min-w-0 truncate">{i.name}<small className="block truncate text-muted-foreground">{i.detail}</small></span><small>{i.type}</small></Link>)}{q.isPending&&<p>Carregando…</p>}{text&&!items.some(i=>`${i.name} ${i.detail}`.toLowerCase().includes(text.toLowerCase()))&&<p className="py-5 text-sm text-muted-foreground">Nenhum resultado.</p>}</div></DialogContent></Dialog>;
}
function AdminNotices({open,onClose,superAdmin}:{open:boolean;onClose:()=>void;superAdmin:boolean}) {
  const q=useCentralData(superAdmin?"overview":"support"),mark=useServerFn(markAdminNotice);
  const items=q.data?[...q.data.tickets.filter(t=>t.status!=="concluído").map(t=>({key:`ticket:${t.id}`,name:t.subject,detail:`${t.priority} · ${t.status}`,path:"/admin/support" as const,id:t.id})),...q.data.orders.filter(o=>o.status==="pending").map(o=>({key:`order:${o.id}`,name:`Pedido ${o.product}`,detail:"Pagamento pendente",path:"/admin/orders" as const,id:o.id}))]:[];
  return <Dialog open={open} onOpenChange={onClose}><DialogContent><DialogHeader><DialogTitle>Pendências administrativas</DialogTitle></DialogHeader>{!items.length&&<p className="py-8 text-sm text-muted-foreground">Nenhuma pendência registrada.</p>}{items.map(i=><div key={i.key} className="flex items-center justify-between gap-3 border-b border-border py-3"><Link to={i.path} search={{record:i.id}} onClick={onClose} className="text-sm">{i.name}<small className="block text-muted-foreground">{i.detail}</small></Link><Button variant="ghost" size="sm" disabled={q.data?.reads.some(r=>r.event_key===i.key)} onClick={async()=>{await mark({data:{key:i.key}});q.refetch();}}> {q.data?.reads.some(r=>r.event_key===i.key)?"Lida":"Marcar lida"}</Button></div>)}</DialogContent></Dialog>;
}