import { describe,it,expect } from "vitest";
import { canAccess,ROLE_DEFAULTS,settingsSchemas } from "@/lib/admin/registry";
import { financialTotals,inPeriod,dailySeries } from "@/lib/admin/metrics";
import { projectSchema } from "@/lib/authorial-projects";
import {supportOperationSchema} from "@/lib/admin/support";
describe("Central administrativa",()=>{
 const support={id:"00000000-0000-4000-8000-000000000001",assignee:null,status:"recebido",priority:"normal",body:""};
 it("atribuição não exige resposta pública",()=>{expect(supportOperationSchema.safeParse({...support,mode:"assignment"}).success).toBe(true);});
 it("nota interna exige conteúdo e permanece distinta da resposta",()=>{expect(supportOperationSchema.safeParse({...support,mode:"note"}).success).toBe(false);expect(supportOperationSchema.parse({...support,mode:"note",body:"Nota privada"}).mode).toBe("note");});
 it("administrador geral mantém acesso completo",()=>{expect(canAccess(true,[],"security","edit")).toBe(true);});
 it("visualização não permite edição",()=>{expect(canAccess(false,["projects:view"],"projects","edit")).toBe(false);expect(canAccess(false,["projects:view"],"projects")).toBe(true);});
 it("atendimento não herda financeiro ou permissões",()=>{expect(canAccess(false,ROLE_DEFAULTS["support"]??[],"finance")).toBe(false);expect(canAccess(false,ROLE_DEFAULTS["support"]??[],"security","edit")).toBe(false);});
 it("receita não inclui pendentes cancelados ou reembolsados",()=>{const r=financialTotals([{amount:100,currency:"BRL",status:"paid"},{amount:200,currency:"BRL",status:"pending"},{amount:300,currency:"BRL",status:"canceled"},{amount:400,currency:"BRL",status:"refunded"},{amount:50,currency:"EUR",status:"confirmed"}]);expect(r).toEqual([{currency:"BRL",paid:100,pending:200},{currency:"EUR",paid:50,pending:0}]);});
 it("período respeita início e fim",()=>{expect(inPeriod("2026-11-07T12:00:00Z","2026-11-07T00:00:00Z","2026-11-07T23:59:59Z")).toBe(true);expect(inPeriod(null,"2026-11-07T00:00:00Z","2026-11-07T23:59:59Z")).toBe(false);expect(dailySeries([{created_at:"2026-11-07T12:00:00Z"}],"2026-11-06T00:00:00Z","2026-11-07T23:59:59Z")).toEqual([{date:"2026-11-06",count:0},{date:"2026-11-07",count:1}]);});
 it("configurações não aceitam quantidade inválida",()=>{expect(settingsSchemas.projects.safeParse({visible:true,limit:0,title:"Projetos",introduction:""}).success).toBe(false);});
 it("projeto arquivado não é publicado",()=>{const p={id:"00000000-0000-4000-8000-000000000001",title:"Projeto",subtitle:"",category:"",meta:null,description:"",tags:[],href:null,accent:"aqua",video_path:null,poster_path:null,sort_order:0,published:true,archived:true};expect(projectSchema.safeParse(p).success).toBe(false);});
});