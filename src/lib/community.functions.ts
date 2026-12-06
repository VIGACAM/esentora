import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { communityFilters, communityProfileSchema, publicationSchema, reportInput, snapshotSchema, discussionSchema, moderationSchema, type CommunityFilters } from "./community";

export const fetchCommunity = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => communityFilters.parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("community_snapshot", { search_text: data.q, category_filter: data.category, page_number: data.page });
  if (r.error) throw new Error("Não foi possível abrir a comunidade.");
  return snapshotSchema.parse(r.data);
});
export const communityOptions = (filters: CommunityFilters) => queryOptions({ queryKey: ["community", filters], queryFn: () => fetchCommunity({ data: filters }) });
export const saveCommunityProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => communityProfileSchema.parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("save_my_community_profile", { payload: data });
  if (r.error) throw new Error("Não foi possível salvar seu perfil.");
  return { saved: true };
});
export const connectCommunity = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ target: z.string().uuid(), operation: z.enum(["request", "accept", "remove"]) }).parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("community_connect", data);
  if (r.error) throw new Error("Não foi possível atualizar a conexão. Confira se os perfis estão disponíveis.");
  return { saved: true };
});
export const publishCommunity = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => publicationSchema.parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("community_publish", { payload: data });
  if (r.error) throw new Error("Não foi possível publicar. Confira seu perfil e o conteúdo.");
  return { id: r.data };
});
export const removeCommunityContent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ kind: z.enum(["topic", "comment"]), target: z.string().uuid() }).parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("community_remove", data);
  if (r.error) throw new Error("Não foi possível excluir este conteúdo.");
  return { removed: true };
});
export const reportCommunityContent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => reportInput.parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("community_report", data);
  if (r.error) throw new Error("Não foi possível enviar a denúncia.");
  return { sent: true };
});
export const fetchDiscussion = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ topic: z.string().uuid(), page_number: z.number().int().min(0).max(100000) }).parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("community_discussion", data);
  if (r.error) throw new Error("Não foi possível carregar as respostas.");
  return discussionSchema.parse(r.data);
});
export const discussionOptions = (topic: string, page: number) => queryOptions({ queryKey: ["community-discussion", topic, page], queryFn: () => fetchDiscussion({ data: { topic, page_number: page } }) });
export const fetchModeration = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const r = await context.supabase.rpc("community_moderation_queue");
  if (r.error) throw new Error("Não foi possível carregar a moderação.");
  return moderationSchema.parse(r.data);
});
export const moderationOptions = queryOptions({ queryKey: ["community-moderation"], queryFn: () => fetchModeration() });
export const moderateCommunity = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ report_id: z.string().uuid(), hide_content: z.boolean(), explanation: z.string().trim().min(5).max(2000) }).parse(v)).handler(async ({ context, data }) => {
  const r = await context.supabase.rpc("community_moderate", data);
  if (r.error) throw new Error("Não foi possível concluir a moderação.");
  return { saved: true };
});