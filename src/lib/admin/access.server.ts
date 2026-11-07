import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export async function requireAdminPermission(client:SupabaseClient<Database>,module:string,action="view") {
  const result=await client.rpc("admin_can",{module_name:module,action_name:action});
  if(result.error || result.data!==true) throw new Error("Você não tem permissão para esta operação.");
}