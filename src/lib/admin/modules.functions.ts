import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdminPermission } from "./access.server";
import { announcementSchema,memberFilters,memberPageSchema,reportSchema } from "./module-data";
import { mergeContent } from "@/components/esentora/content";
import { periodSchema } from "./registry";

export const fetchMemberPage=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>memberFilters.parse(v)).handler(async({context,data})=>{
 const result=await context.supabase.rpc("central_member_page",{search_text:data.q,account_state:data.state,page_number:data.page});
 if(result.error)throw new Error("Não foi possível carregar os membros.");return memberPageSchema.parse(result.data);
});
export const memberPageOptions=(filters:z.infer<typeof memberFilters>)=>queryOptions({queryKey:["central-member-page",filters.q,filters.state,filters.page],queryFn:()=>fetchMemberPage({data:filters})});
export const fetchReport=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({module:z.enum(["analytics","finance","products","community"]),period:periodSchema}).parse(v)).handler(async({context,data})=>{
 const r=await context.supabase.rpc("central_operational_report",{module_id:data.module,period_from:data.period.from,period_to:data.period.to});
 if(r.error)throw new Error("Não foi possível carregar os indicadores.");return reportSchema.parse(r.data);
});
export const reportOptions=(module:"analytics"|"finance"|"products"|"community",period:{from:string;to:string})=>queryOptions({queryKey:["central-report",module,period],queryFn:()=>fetchReport({data:{module,period}})});
export const fetchCatalog=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 await requireAdminPermission(context.supabase,"products");
 const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
 const r=await supabaseAdmin.from("site_content").select("data,updated_at").eq("id","main").maybeSingle();
 if(r.error)throw new Error("Não foi possível carregar o catálogo.");
 const content=mergeContent(r.data?.data as Parameters<typeof mergeContent>[0]);return {products:content.produtos,care:content.care,updatedAt:r.data?.updated_at??null};
});
export const catalogOptions=queryOptions({queryKey:["central-catalog"],queryFn:()=>fetchCatalog()});
export const fetchAnnouncements=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 await requireAdminPermission(context.supabase,"community");const r=await context.supabase.from("community_announcements").select("*").order("updated_at",{ascending:false});
 if(r.error)throw new Error("Não foi possível carregar comunicados.");return r.data;
});
export const announcementOptions=queryOptions({queryKey:["central-announcements"],queryFn:()=>fetchAnnouncements()});
export const saveAnnouncement=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>announcementSchema.parse(v)).handler(async({context,data})=>{
 const r=await context.supabase.rpc("save_community_announcement",{payload:data});if(r.error)throw new Error("Não foi possível salvar o comunicado.");return {id:r.data};
});
export const fetchMemberAnnouncements=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const r=await context.supabase.from("community_announcements").select("id,title,body,updated_at").eq("state","published").order("updated_at",{ascending:false});if(r.error)throw new Error("Não foi possível abrir a comunidade.");return r.data;
});
export const memberAnnouncementOptions=queryOptions({queryKey:["member-announcements"],queryFn:()=>fetchMemberAnnouncements()});