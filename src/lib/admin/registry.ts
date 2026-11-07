import { z } from "zod";

export const MODULE_IDS = ["overview","crm","members","support","products","orders","community","content","projects","cv","portfolios","finance","analytics","integrations","security","audit","settings"] as const;
export type ModuleId = (typeof MODULE_IDS)[number];
export const modules = [
  { id:"overview", name:"Central de Comando", path:"/admin", group:"Central", icon:"home", status:"active" },
  { id:"crm", name:"CRM 360°", path:"/admin/crm", group:"Relacionamento", icon:"users", status:"active" },
  { id:"members", name:"Membros", path:"/admin/members", group:"Relacionamento", icon:"users", status:"active" },
  { id:"support", name:"Atendimento", path:"/admin/support", group:"Relacionamento", icon:"messages", status:"active" },
  { id:"community", name:"Comunidade", path:"/admin/community", group:"Relacionamento", icon:"network", status:"development" },
  { id:"products", name:"Produtos e serviços", path:"/admin/products", group:"Ecossistema", icon:"box", status:"active" },
  { id:"orders", name:"Contratações", path:"/admin/orders", group:"Ecossistema", icon:"bag", status:"active" },
  { id:"cv", name:"Currículos", path:"/admin/cv", group:"Ecossistema", icon:"file", status:"active" },
  { id:"portfolios", name:"Perfis e portfólios", path:"/admin/portfolios", group:"Ecossistema", icon:"grid", status:"active" },
  { id:"content", name:"Conteúdo e experiências", path:"/admin/content", group:"Publicação", icon:"pen", status:"active" },
  { id:"projects", name:"Projetos Autorais", path:"/admin/content/projects", group:"Publicação", icon:"play", status:"active" },
  { id:"finance", name:"Financeiro", path:"/admin/finance", group:"Inteligência", icon:"wallet", status:"integration" },
  { id:"analytics", name:"Dados e relatórios", path:"/admin/analytics", group:"Inteligência", icon:"chart", status:"active" },
  { id:"integrations", name:"Sistema e integrações", path:"/admin/integrations", group:"Sistema", icon:"plug", status:"active" },
  { id:"security", name:"Segurança e permissões", path:"/admin/security", group:"Sistema", icon:"shield", status:"active" },
  { id:"audit", name:"Auditoria", path:"/admin/audit", group:"Sistema", icon:"history", status:"active" },
  { id:"settings", name:"Configurações gerais", path:"/admin/settings", group:"Sistema", icon:"settings", status:"active" },
] as const;
export const ROLE_DEFAULTS: Record<string,string[]> = {
  operations:["overview:view","crm:view","members:view","members:edit","orders:view","orders:edit","support:view","support:edit","cv:view","portfolios:view"],
  support:["support:view","support:edit","crm:view","members:view"],
  finance:["finance:view","orders:view","orders:edit"],
  content:["projects:view","projects:edit"],
  moderation:["community:view","members:view"],
};
export function canAccess(superAdmin:boolean, permissions: readonly string[], module: string, action="view") {
  return superAdmin || permissions.includes(`${module}:${action}`);
}
export const periodSchema = z.object({from:z.string().datetime(),to:z.string().datetime()}).refine(v=>v.from<=v.to,"Período inválido");
export const settingsSchemas = {
  projects:z.object({visible:z.boolean(),limit:z.number().int().min(1).max(200),title:z.string().trim().min(1).max(180),introduction:z.string().max(6000)}),
  support:z.object({categories:z.array(z.string().trim().min(1).max(80)).min(1).max(30),priorities:z.array(z.string().trim().min(1).max(60)).min(1).max(10)}),
};
export const defaultSettings = {
  projects:{visible:true,limit:200,title:"Projetos autorais",introduction:""},
  support:{categories:["geral","conta","produto","assinatura"],priorities:["normal","alta","urgente"]},
};
export const fulfillmentStates = ["aguardando pagamento","confirmado","em produção","aguardando informações","entregue","cancelado"] as const;