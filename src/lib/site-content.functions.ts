import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Json } from "@/integrations/supabase/types";

/** Public read of the saved landing-page overrides, as a JSON string ("{}" when none). */
export const getSiteContent = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return "{}";
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { data, error } = await client
    .from("site_content")
    .select("data")
    .eq("id", "main")
    .maybeSingle();
  if (error) {
    console.error("getSiteContent", error.message);
    return "{}";
  }
  return JSON.stringify(data?.data ?? {});
});

/** Whether the signed-in user is an admin. */
export const getIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: data === true };
  });

/** Saves the full overrides document. RLS only lets admins write. */
export const saveSiteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { data: Record<string, unknown> }) => {
    if (!input || typeof input.data !== "object" || input.data === null)
      throw new Error("Conteúdo inválido");
    if (JSON.stringify(input.data).length > 3_000_000)
      throw new Error("Conteúdo muito grande (reduza a foto).");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin !== true) throw new Error("Apenas o administrador pode salvar.");
    const { error } = await context.supabase
      .from("site_content")
      .upsert({ id: "main", data: data.data as Json, updated_at: new Date().toISOString() });
    if (error) throw new Error("Não foi possível salvar: " + error.message);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin
      .from("content_revisions")
      .insert({ data: data.data as Json, state: "published", author_id: context.userId });
    await supabaseAdmin
      .from("admin_audit")
      .insert({ actor_id: context.userId, action: "publish_content" });
    return { ok: true };
  });
