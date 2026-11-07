import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { profileSchema, PRODUCT_CODES } from "./ecosystem";
import type { Json } from "@/integrations/supabase/types";

export const getMemberSpace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [profile, grants, tickets, notifications, materials, premium] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).single(),
      supabase.from("access_grants").select("*"),
      supabase.from("support_tickets").select("*").order("updated_at", { ascending: false }),
      supabase
        .from("member_notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("member_materials").select("*").order("updated_at", { ascending: false }),
      supabase.rpc("is_premium", { _user_id: userId }),
    ]);
    if (profile.error) throw new Error("Não foi possível carregar seu espaço.");
    if (profile.data.suspended)
      throw new Error("Esta conta está suspensa. Entre em contato com a ESENTORA.");
    let photoUrl: string | null = null;
    if (profile.data.photo_path) {
      const signed = await supabase.storage
        .from("member-media")
        .createSignedUrl(profile.data.photo_path, 3600);
      photoUrl = signed.data?.signedUrl ?? null;
    }
    return {
      photoUrl,
      profile: profile.data,
      grants: grants.data ?? [],
      tickets: tickets.data ?? [],
      notifications: notifications.data ?? [],
      materials: materials.data ?? [],
      premium: premium.data === true,
    };
  });
export const saveMemberProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => profileSchema.parse(v))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({
        ...data,
        trajectory: data.trajectory as Json,
        updated_at: new Date().toISOString(),
      })
      .eq("id", context.userId);
    if (error) throw new Error("Não foi possível salvar sua trajetória.");
    return { ok: true };
  });
export const saveMaterial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        product: z.enum(PRODUCT_CODES),
        title: z.string().min(1).max(160),
        body: z.string().max(40000),
      })
      .parse(v),
  )
  .handler(async ({ context, data }) => {
    const { data: allowed } = await context.supabase.rpc("member_has_product", {
      member: context.userId,
      product_code: data.product,
    });
    if (!allowed) throw new Error("Este produto ainda não está habilitado na sua conta.");
    const row = {
      user_id: context.userId,
      product: data.product,
      title: data.title,
      content: { body: data.body },
      status: "draft",
      updated_at: new Date().toISOString(),
    };
    const result = data.id
      ? await context.supabase
          .from("member_materials")
          .update(row)
          .eq("id", data.id)
          .eq("user_id", context.userId)
      : await context.supabase.from("member_materials").insert(row);
    if (result.error) throw new Error("Não foi possível salvar o material.");
    return { ok: true };
  });
export const createSupportTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z
      .object({
        subject: z.string().trim().min(4).max(160),
        category: z.string().trim().min(1).max(80),
        body: z.string().trim().min(10).max(10000),
      })
      .parse(v),
  )
  .handler(async ({ context, data }) => {
    const options=await context.supabase.rpc("support_options");
    const categories=options.data&&typeof options.data==="object"&&!Array.isArray(options.data)?options.data["categories"]:null;
    if(!Array.isArray(categories)||!categories.includes(data.category))throw new Error("Categoria inválida. Atualize a página.");
    const { data: ticket, error } = await context.supabase
      .from("support_tickets")
      .insert({ subject: data.subject, category: data.category, user_id: context.userId })
      .select("id")
      .single();
    if (error || !ticket) throw new Error("Não foi possível abrir a solicitação.");
    const message = await context.supabase
      .from("support_messages")
      .insert({ ticket_id: ticket.id, author_id: context.userId, body: data.body });
    if (message.error) throw new Error("Solicitação criada, mas a mensagem não foi salva.");
    return { ok: true };
  });
export const getTicketMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid() }).parse(v))
  .handler(async ({ context, data }) => {
    const { data: rows, error } = await context.supabase
      .from("support_messages")
      .select("*")
      .eq("ticket_id", data.id)
      .order("created_at");
    if (error) throw new Error("Não foi possível carregar a conversa.");
    return rows ?? [];
  });
export const getSupportOptions=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const result=await context.supabase.rpc("support_options");
  if(result.error)throw new Error("Não foi possível carregar categorias.");
  return result.data;
});
export const replyTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z.object({ id: z.string().uuid(), body: z.string().trim().min(1).max(10000) }).parse(v),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("support_messages")
      .insert({ ticket_id: data.id, author_id: context.userId, body: data.body });
    if (error) throw new Error("Não foi possível enviar a mensagem.");
    return { ok: true };
  });
export const readNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid() }).parse(v))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("member_notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error("Não foi possível atualizar o aviso.");
    return { ok: true };
  });

export const getAdminOperations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) throw new Error("Acesso restrito ao administrador.");
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    const [
      users,
      profiles,
      grants,
      tickets,
      orders,
      audit,
      notes,
      revisions,
      subscriptions,
      resumes,
      messages,
    ] = await Promise.all([
      admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      admin
        .from("profiles")
        .select(
          "id,name,professional_area,professional_status,goal,onboarding_complete,suspended,created_at,updated_at",
        ),
      admin.from("access_grants").select("*"),
      admin.from("support_tickets").select("*").order("updated_at", { ascending: false }),
      admin.from("commercial_orders").select("*").order("created_at", { ascending: false }),
      admin.from("admin_audit").select("*").order("created_at", { ascending: false }).limit(100),
      admin.from("crm_notes").select("*").order("created_at", { ascending: false }),
      admin
        .from("content_revisions")
        .select("id,state,author_id,created_at")
        .order("created_at", { ascending: false })
        .limit(30),
      admin.from("subscriptions").select("*"),
      admin.from("resumes").select("id,user_id,title,updated_at"),
      admin.from("support_messages").select("*").order("created_at"),
    ]);
    if (users.error || profiles.error) throw new Error("Não foi possível carregar os membros.");
    return {
      users: users.data.users.map((u) => ({
        id: u.id,
        email: u.email ?? "",
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at ?? null,
        confirmed: !!u.email_confirmed_at,
      })),
      profiles: profiles.data ?? [],
      grants: grants.data ?? [],
      tickets: tickets.data ?? [],
      orders: orders.data ?? [],
      audit: audit.data ?? [],
      notes: notes.data ?? [],
      revisions: revisions.data ?? [],
      subscriptions: subscriptions.data ?? [],
      resumes: resumes.data ?? [],
      messages: messages.data ?? [],
    };
  });
export const adminOperation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z
      .object({
        action: z.enum([
          "grant",
          "revoke",
          "note",
          "suspend",
          "reactivate",
          "support",
          "view_trajectory",
        ]),
        userId: z.string().uuid(),
        reason: z.string().trim().min(5).max(10000),
        product: z.enum(PRODUCT_CODES).optional(),
        expires: z.string().datetime().optional(),
        recordId: z.string().uuid().optional(),
        status: z
          .enum(["recebido", "em análise", "aguardando usuário", "em andamento", "concluído"])
          .optional(),
      })
      .parse(v),
  )
  .handler(async ({ context, data }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) throw new Error("Acesso restrito.");
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    const audit = await admin
      .from("admin_audit")
      .insert({
        actor_id: context.userId,
        subject_id: data.userId,
        action: data.action,
        reason: data.reason,
        details: { product: data.product ?? null, recordId: data.recordId ?? null },
      });
    if (audit.error) throw new Error("Não foi possível registrar a ação.");
    let error: { message: string } | null = null;
    if (data.action === "grant") {
      if (!data.product) throw new Error("Escolha o produto.");
      ({ error } = await admin
        .from("access_grants")
        .insert({
          user_id: data.userId,
          product: data.product,
          expires_at: data.expires ?? null,
          granted_by: context.userId,
          reason: data.reason,
        }));
    }
    if (data.action === "revoke") {
      if (!data.recordId) throw new Error("Escolha o acesso.");
      ({ error } = await admin
        .from("access_grants")
        .update({ revoked_at: new Date().toISOString() })
        .eq("id", data.recordId)
        .eq("user_id", data.userId));
    }
    if (data.action === "note")
      ({ error } = await admin
        .from("crm_notes")
        .insert({ user_id: data.userId, author_id: context.userId, body: data.reason }));
    if (data.action === "suspend" || data.action === "reactivate") {
      if (data.userId === context.userId)
        throw new Error("Não é possível suspender sua própria conta.");
      ({ error } = await admin
        .from("profiles")
        .update({ suspended: data.action === "suspend" })
        .eq("id", data.userId));
    }
    if (data.action === "support") {
      if (!data.recordId || !data.status) throw new Error("Solicitação inválida.");
      ({ error } = await admin
        .from("support_tickets")
        .update({
          status: data.status,
          assigned_to: context.userId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.recordId)
        .eq("user_id", data.userId));
      if (!error)
        ({ error } = await admin
          .from("support_messages")
          .insert({ ticket_id: data.recordId, author_id: context.userId, body: data.reason }));
    }
    if (error) throw new Error("Não foi possível concluir a ação.");
    if (data.action === "view_trajectory") {
      const { data: profile } = await admin
        .from("profiles")
        .select("trajectory")
        .eq("id", data.userId)
        .single();
      return { ok: true, trajectory: profile?.trajectory ?? null };
    }
    if (data.action === "grant" || data.action === "revoke" || data.action === "support")
      await admin
        .from("member_notifications")
        .insert({
          user_id: data.userId,
          title:
            data.action === "support"
              ? "Sua solicitação foi atualizada"
              : "Seus acessos foram atualizados",
          body: data.action === "support" ? data.reason : "Consulte seus produtos no seu espaço.",
        });
    return { ok: true, trajectory: null };
  });
export const saveContentRevision = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z.object({ data: z.record(z.unknown()), publish: z.boolean() }).parse(v),
  )
  .handler(async ({ context, data }) => {
    if (JSON.stringify(data.data).length > 3000000) throw new Error("Conteúdo muito grande.");
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) throw new Error("Acesso restrito.");
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    const revision = await admin
      .from("content_revisions")
      .insert({
        author_id: context.userId,
        data: data.data as Json,
        state: data.publish ? "published" : "draft",
      })
      .select("id")
      .single();
    if (revision.error) throw new Error("Não foi possível guardar a versão.");
    if (data.publish) {
      const { error } = await context.supabase
        .from("site_content")
        .upsert({ id: "main", data: data.data as Json, updated_at: new Date().toISOString() });
      if (error) throw new Error("Não foi possível publicar.");
    }
    await admin
      .from("admin_audit")
      .insert({
        actor_id: context.userId,
        action: data.publish ? "publish_content" : "draft_content",
        details: { revision: revision.data?.id },
      });
    return { ok: true };
  });
export const getContentRevision = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid() }).parse(v))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("content_revisions")
      .select("data")
      .eq("id", data.id)
      .single();
    if (error) throw new Error("Versão não encontrada.");
    return row.data;
  });

export const saveMemberPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ path: z.string().max(300) }).parse(v))
  .handler(async ({ context, data }) => {
    if (!data.path.startsWith(context.userId + "/")) throw new Error("Arquivo inválido.");
    const { error } = await context.supabase
      .from("profiles")
      .update({ photo_path: data.path })
      .eq("id", context.userId);
    if (error) throw new Error("Não foi possível salvar a foto.");
    return { ok: true };
  });
