import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { PROJECT_BUCKET, projectSchema, type ProjetoRow } from "./authorial-projects";

async function mediaRows(client: ReturnType<typeof createClient<Database>>, rows: ProjetoRow[]) {
  return Promise.all(rows.map(async (row) => {
    const url = async (path: string | null) => {
      if (!path) return "";
      const signed = await client.storage.from(PROJECT_BUCKET).createSignedUrl(path, 3600);
      return signed.data?.signedUrl ?? "";
    };
    const [video, poster] = await Promise.all([url(row.video_path), url(row.poster_path)]);
    return { ...row, video: video || row.video_url || "", poster };
  }));
}
export const getPublicProjects = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Não foi possível carregar os projetos.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key); return fetch(input, { ...init, headers });
    } },
  });
  const result = await client.from("projetos_autorais").select("*").eq("published", true).eq("archived",false).order("sort_order").order("created_at");
  if (result.error) throw new Error("Não foi possível carregar os projetos.");
  return mediaRows(client, result.data);
});
export const getAdminProjects = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  const access=await context.supabase.rpc("admin_can",{module_name:"projects",action_name:"view"});
  if (role.data !== true && access.data !== true) throw new Error("Acesso restrito.");
  const result = await context.supabase.from("projetos_autorais").select("*").order("sort_order").order("created_at");
  if (result.error) throw new Error("Não foi possível carregar os projetos.");
  return mediaRows(context.supabase, result.data);
});
export const getProjectDisplay=createServerFn({method:"GET"}).handler(async()=>{
  const url=process.env["SUPABASE_URL"],key=process.env["SUPABASE_PUBLISHABLE_KEY"];
  if(!url||!key)return {};
  const client=createClient<Database>(url,key,{auth:{persistSession:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith("sb_")&&h.get("Authorization")===`Bearer ${key}`)h.delete("Authorization");h.set("apikey",key);return fetch(input,{...init,headers:h});}}});
  const r=await client.rpc("project_display_config");return r.data??{};
});
export const manageProject = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.discriminatedUnion("action", [
    z.object({ action: z.literal("save"), project: projectSchema }),
    z.object({ action: z.literal("delete"), id: z.string().uuid() }),
    z.object({ action: z.literal("reorder"), ids: z.array(z.string().uuid()).max(200) }),
  ]).parse(v)).handler(async ({ context, data }) => {
    const client = context.supabase;
    const role = await client.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    const access=await client.rpc("admin_can",{module_name:"projects",action_name:"edit"});
    if (role.data !== true && access.data !== true) throw new Error("Acesso restrito.");
    if (data.action === "reorder") {
      const result = await client.rpc("reorder_authorial_projects", { project_ids: data.ids });
      if (result.error) throw new Error("Não foi possível ordenar os projetos.");
    } else {
      const id = data.action === "save" ? data.project.id : data.id;
      const old = await client.from("projetos_autorais").select("*").eq("id", id).maybeSingle();
      if (old.error) throw new Error("Não foi possível carregar o projeto.");
      const result = data.action === "save"
        ? await client.from("projetos_autorais").upsert({ ...data.project, updated_at: new Date().toISOString() })
        : await client.from("projetos_autorais").delete().eq("id", id);
      if (result.error) throw new Error("Não foi possível salvar o projeto.");
      const paths = [old.data?.video_path, old.data?.poster_path].filter((p): p is string => !!p && (data.action === "delete" || (p !== data.project.video_path && p !== data.project.poster_path)));
      if (paths.length) await client.storage.from(PROJECT_BUCKET).remove(paths);
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("admin_audit").insert({ actor_id: context.userId, action: `authorial_project_${data.action}`, reason: "Gerenciamento editorial de projetos autorais pelo administrador." });
    return { ok: true };
  });