import { z } from "zod";

export const CATEGORIES = { carreira: "Carreira", curriculos: "Currículos", colaboracao: "Colaboração", aprendizado: "Aprendizado" } as const;
export const categorySchema = z.enum(["carreira", "curriculos", "colaboracao", "aprendizado"]);
export const communityFilters = z.object({ q: z.string().max(120).default(""), category: z.union([z.literal("all"), categorySchema]).default("all"), page: z.number().int().min(0).max(100000).default(0) });
export type CommunityFilters = z.infer<typeof communityFilters>;
export const communityProfileSchema = z.object({
  display_name: z.string().trim().min(2).max(100), headline: z.string().trim().max(160).default(""),
  bio: z.string().trim().max(1600).default(""), skills: z.string().trim().max(600).default(""),
  interests: z.string().trim().max(600).default(""), published: z.boolean().default(false),
});
export const publicationSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("topic"), title: z.string().trim().min(3).max(180), body: z.string().trim().min(1).max(6000), category: categorySchema }),
  z.object({ kind: z.literal("comment"), topic_id: z.string().uuid(), body: z.string().trim().min(1).max(3000) }),
]);
export const reportInput = z.object({ kind: z.enum(["profile", "topic", "comment"]), target: z.string().uuid(), explanation: z.string().trim().min(5).max(1000) });
export type ReportTarget = Pick<z.infer<typeof reportInput>, "kind" | "target">;
const personSchema = communityProfileSchema.omit({ published: true }).extend({ user_id: z.string().uuid() });
export type CommunityPerson = z.infer<typeof personSchema>;
const connectionSchema = z.object({ id: z.string().uuid(), sender_id: z.string().uuid(), recipient_id: z.string().uuid(), state: z.enum(["pending", "accepted"]), other_id: z.string().uuid(), other_name: z.string(), headline: z.string(), created_at: z.string() });
export type Connection = z.infer<typeof connectionSchema>;
const topicSchema = z.object({ id: z.string().uuid(), author_id: z.string().uuid(), title: z.string(), body: z.string(), category: categorySchema, author_name: z.string(), created_at: z.string(), replies: z.number() });
export type CommunityTopic = z.infer<typeof topicSchema>;
export const snapshotSchema = z.object({ userId: z.string().uuid(), own: communityProfileSchema.extend({ moderated: z.boolean() }).nullable(), people: z.array(personSchema), topics: z.array(topicSchema), connections: z.array(connectionSchema), peopleTotal: z.number(), topicsTotal: z.number() });
export const discussionSchema = z.object({ rows: z.array(z.object({ id: z.string().uuid(), author_id: z.string().uuid(), author_name: z.string(), body: z.string(), created_at: z.string() })), total: z.number() });
export const moderationSchema = z.array(z.object({ id: z.string().uuid(), kind: z.enum(["profile", "topic", "comment"]), reason: z.string(), content: z.string(), created_at: z.string() }));
export function connectionActions(connection: Connection, userId: string): ("accept" | "remove")[] {
  if (connection.sender_id !== userId && connection.recipient_id !== userId) return [];
  return connection.state === "pending" && connection.recipient_id === userId ? ["accept", "remove"] : ["remove"];
}
export function canParticipate(profile: { published: boolean; moderated: boolean } | null) { return Boolean(profile?.published && !profile.moderated); }
export function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toLocaleUpperCase("pt-BR"); }