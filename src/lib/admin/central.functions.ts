import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdminPermission } from "./access.server";
import { MODULE_IDS, settingsSchemas, fulfillmentStates,modules,canAccess } from "./registry";
import type { Json } from "@/integrations/supabase/types";

export const getAdminAccess=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const [role,membership]=await Promise.all([context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"}),context.supabase.from("admin_memberships").select("*").eq("user_id",context.userId).maybeSingle()]);
  const superAdmin=role.data===true;
  return {userId:context.userId,superAdmin,permissions:membership.data?.active?membership.data.permissions:[],allowed:superAdmin||membership.data?.active===true};
});

export const getCentralData=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({module:z.enum(MODULE_IDS)}).parse(v)).handler(async({context,data})=>{
  await requireAdminPermission(context.supabase,data.module);
  const {supabaseAdmin:admin}=await import("@/integrations/supabase/client.server");
  const scope=data.module;
  const role=await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
  const superAdmin=role.data===true;
  const wide=["overview","analytics"].includes(scope);
  const crm=["crm","members","security"].includes(scope);
  const commercial=["orders","finance"].includes(scope);
  const identity=wide||crm||commercial||["support","cv","portfolios"].includes(scope);
  const must=<T,>(r:{data:T|null;error:unknown},label:string):T=>{if(r.error||r.data===null)throw new Error(`Não foi possível carregar ${label}.`);return r.data;};
  const users=[];
  if(identity) {
    for(let page=1;page<=100;page++) { const r=await admin.auth.admin.listUsers({page,perPage:1000}); if(r.error)throw new Error("Não foi possível carregar membros."); users.push(...r.data.users.map(u=>({id:u.id,email:u.email??"",created_at:u.created_at,last_sign_in_at:u.last_sign_in_at??null,confirmed:!!u.email_confirmed_at}))); if(r.data.users.length<1000)break; }
  }
  const [profiles,grants,tickets,orders,audit,notes,subscriptions,resumes,materials,messages,staff,reads]=await Promise.all([
    identity?admin.from("profiles").select("id,name,professional_area,professional_status,goal,onboarding_complete,suspended,created_at,updated_at").then(r=>must(r,"perfis")):[],
    wide||crm?admin.from("access_grants").select("*").then(r=>must(r,"acessos")):[],
    wide||crm||scope==="support"?admin.from("support_tickets").select("*").order("updated_at",{ascending:false}).then(r=>must(r,"atendimentos")):[],
    wide||crm||commercial?admin.from("commercial_orders").select("*").order("created_at",{ascending:false}).then(r=>must(r,"pedidos")):[],
    superAdmin&&(wide||crm||scope==="audit")?admin.from("admin_audit").select("*").order("created_at",{ascending:false}).limit(1000).then(r=>must(r,"auditoria")):[],
    ["crm","members"].includes(scope)?admin.from("crm_notes").select("*").order("created_at",{ascending:false}).then(r=>must(r,"observações")):[],
    wide||crm||commercial?admin.from("subscriptions").select("*").then(r=>must(r,"assinaturas")):[],
    wide||crm||scope==="cv"?admin.from("resumes").select("id,user_id,title,created_at,updated_at,model,score").then(r=>must(r,"currículos")):[],
    wide||crm||scope==="portfolios"?admin.from("member_materials").select("id,user_id,product,title,status,updated_at").then(r=>must(r,"materiais")):[],
    scope==="support"?admin.from("support_messages").select("*").order("created_at").then(r=>must(r,"conversas")):[],
    scope==="security"?admin.from("admin_memberships").select("*").then(r=>must(r,"equipe")):[],
    context.supabase.from("admin_notice_reads").select("event_key").then(r=>must(r,"notificações")),
  ]);
  return {users,profiles,grants,tickets,orders,audit,notes,subscriptions,resumes,materials,messages,staff,reads,updatedAt:new Date().toISOString()};
});

export const editCentralRecord=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.discriminatedUnion("action",[
  z.object({action:z.literal("member"),id:z.string().uuid(),name:z.string().trim().min(2).max(100),area:z.string().max(120),goal:z.string().max(120),reason:z.string().trim().min(5).max(2000)}),
  z.object({action:z.literal("note"),id:z.string().uuid(),body:z.string().trim().min(5).max(10000)}),
  z.object({action:z.literal("order"),id:z.string().uuid().optional(),userId:z.string().uuid(),product:z.string().trim().min(1).max(100),amount:z.number().nonnegative().max(10000000),currency:z.enum(["BRL","EUR"]),fulfillment:z.enum(fulfillmentStates),notes:z.string().max(10000),due:z.string().datetime().nullable()}),
  z.object({action:z.literal("support"),id:z.string().uuid(),status:z.enum(["recebido","em análise","aguardando usuário","em andamento","concluído"]),priority:z.string().min(1).max(60),body:z.string().trim().min(5).max(10000)}),
  z.object({action:z.literal("staff"),id:z.string().uuid(),role:z.enum(["operations","support","finance","content","moderation"]),active:z.boolean(),permissions:z.array(z.string().regex(/^(overview|crm|members|support|products|orders|community|content|projects|cv|portfolios|finance|analytics|integrations|security|audit|settings):(view|edit)$/)).max(40),reason:z.string().trim().min(5).max(2000)}),
]).parse(v)).handler(async({context,data})=>{
  const module=data.action==="member"?"members":data.action==="note"?"crm":data.action==="order"?"orders":data.action==="staff"?"security":"support";
  await requireAdminPermission(context.supabase,module,"edit");
  if(data.action==="order" && !data.id && data.fulfillment!=="aguardando pagamento") throw new Error("Uma nova contratação deve iniciar aguardando pagamento.");
  if(data.action==="staff") { const role=await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"}); if(role.data!==true)throw new Error("Somente o administrador geral pode delegar acessos."); if(data.id===context.userId)throw new Error("O acesso do administrador geral não pode ser alterado aqui."); }
  const {supabaseAdmin:admin}=await import("@/integrations/supabase/client.server");
  let error:unknown=null;
  let before:Json=null;
  if(data.action==="member") {
    const old=await admin.from("profiles").select("name,professional_area,goal").eq("id",data.id).single(); if(old.error)throw new Error("Membro não encontrado."); before=old.data;
    ({error}=await admin.from("profiles").update({name:data.name,professional_area:data.area,goal:data.goal,updated_at:new Date().toISOString()}).eq("id",data.id));
  }
  if(data.action==="note") ({error}=await admin.from("crm_notes").insert({user_id:data.id,author_id:context.userId,body:data.body}));
  if(data.action==="order") {
    const user=await admin.from("profiles").select("id").eq("id",data.userId).single(); if(user.error)throw new Error("Membro não encontrado.");
    const row={product:data.product,user_id:data.userId,amount:data.amount,currency:data.currency,fulfillment_status:data.fulfillment,internal_notes:data.notes,due_at:data.due,updated_at:new Date().toISOString()};
    if(data.id) { const old=await admin.from("commercial_orders").select("*").eq("id",data.id).single(); if(old.error)throw new Error("Pedido não encontrado.");before=old.data;({error}=await admin.from("commercial_orders").update(row).eq("id",data.id)); }
    else ({error}=await admin.from("commercial_orders").insert({...row,status:"pending"}));
  }
  if(data.action==="support") {
    const options=await context.supabase.rpc("support_options");
    const priorities=options.data&&typeof options.data==="object"&&!Array.isArray(options.data)?options.data["priorities"]:null;
    if(!Array.isArray(priorities)||!priorities.includes(data.priority))throw new Error("Prioridade inválida.");
    const old=await admin.from("support_tickets").select("*").eq("id",data.id).single(); if(old.error)throw new Error("Solicitação não encontrada.");before=old.data;
    ({error}=await admin.from("support_tickets").update({status:data.status,priority:data.priority,assigned_to:context.userId,updated_at:new Date().toISOString()}).eq("id",data.id));
    if(!error) ({error}=await admin.from("support_messages").insert({ticket_id:data.id,author_id:context.userId,body:data.body}));
  }
  if(data.action==="staff") {
    const old=await admin.from("admin_memberships").select("*").eq("user_id",data.id).maybeSingle();before=old.data;
    ({error}=await admin.from("admin_memberships").upsert({user_id:data.id,role:data.role,active:data.active,permissions:data.permissions,updated_at:new Date().toISOString()}));
  }
  if(error)throw new Error("Não foi possível salvar o registro.");
  const audit=await admin.from("admin_audit").insert({actor_id:context.userId,subject_id:data.action==="order"?data.userId:data.action==="support"?null:data.id,action:`${module}_${data.action}_update`,reason:"reason" in data?data.reason:"body" in data?data.body:"Atualização operacional de contratação",details:{module,recordId:data.id??null,before,after:data as unknown as Json}});
  if(audit.error)throw new Error("Registro salvo, mas não foi possível registrar o histórico. Não repita a operação.");
  return {ok:true};
});

export const getSettings=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({domain:z.enum(["projects","support"])}).parse(v)).handler(async({context,data})=>{
  await requireAdminPermission(context.supabase,data.domain);
  const row=await context.supabase.from("admin_settings").select("*").eq("domain",data.domain).maybeSingle();if(row.error)throw new Error("Não foi possível carregar as configurações.");return row.data;
});
export const updateSettings=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>{
  const input=z.object({domain:z.enum(["projects","support"]),version:z.number().int().nonnegative(),data:z.unknown()}).parse(v);
  return {...input,data:settingsSchemas[input.domain].parse(input.data)};
}).handler(async({context,data})=>{
  const result=await context.supabase.rpc("save_admin_settings",{_domain:data.domain,_data:data.data,_version:data.version});if(result.error)throw new Error(result.error.message);return {ok:true};
});
export const markAdminNotice=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({key:z.string().min(1).max(180)}).parse(v)).handler(async({context,data})=>{
  const r=await context.supabase.from("admin_notice_reads").upsert({user_id:context.userId,event_key:data.key},{ignoreDuplicates:true});if(r.error)throw new Error("Não foi possível marcar como lida.");return {ok:true};
});
export const searchAdmin=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({text:z.string().max(120)}).parse(v)).handler(async({context,data})=>{
  const [role,staff]=await Promise.all([context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"}),context.supabase.from("admin_memberships").select("permissions,active").eq("user_id",context.userId).maybeSingle()]);
  const superAdmin=role.data===true,permissions=staff.data?.active?staff.data.permissions:[];
  if(!superAdmin&&!permissions.length)throw new Error("Acesso restrito.");
  const {supabaseAdmin:admin}=await import("@/integrations/supabase/client.server");
  const results:{id:string;name:string;detail:string;type:string;path:(typeof modules)[number]["path"]}[]=modules.filter(m=>canAccess(superAdmin,permissions,m.id)).map(m=>({id:m.id,name:m.name,detail:"",type:"Módulos",path:m.path}));
  const term=data.text.toLowerCase();
  if(canAccess(superAdmin,permissions,"crm")){const r=await admin.from("profiles").select("id,name,professional_area").limit(1000);if(r.error)throw new Error("Não foi possível buscar membros.");results.push(...r.data.map(p=>({id:p.id,name:p.name||"Membro",detail:p.professional_area,type:"Membros",path:"/admin/crm" as const})));}
  if(canAccess(superAdmin,permissions,"orders")){const r=await admin.from("commercial_orders").select("id,product,status").limit(1000);if(r.error)throw new Error("Não foi possível buscar pedidos.");results.push(...r.data.map(o=>({id:o.id,name:o.product,detail:o.id,type:"Pedidos",path:"/admin/orders" as const})));}
  if(canAccess(superAdmin,permissions,"support")){const r=await admin.from("support_tickets").select("id,subject,category").limit(1000);if(r.error)throw new Error("Não foi possível buscar atendimentos.");results.push(...r.data.map(t=>({id:t.id,name:t.subject,detail:t.category,type:"Atendimentos",path:"/admin/support" as const})));}
  if(canAccess(superAdmin,permissions,"projects")){const r=await admin.from("projetos_autorais").select("id,title,category").limit(200);if(r.error)throw new Error("Não foi possível buscar projetos.");results.push(...r.data.map(p=>({id:p.id,name:p.title,detail:p.category,type:"Projetos",path:"/admin/content/projects" as const})));}
  return results.filter(r=>`${r.name} ${r.detail}`.toLowerCase().includes(term)).slice(0,25);
});