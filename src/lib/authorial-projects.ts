import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

export const PROJECT_BUCKET = "projetos-media";
export const MEDIA_LIMITS = { video: 50 * 1024 * 1024, poster: 5 * 1024 * 1024 };
export type ProjetoRow = Database["public"]["Tables"]["projetos_autorais"]["Row"];
export type Project = ProjetoRow & { video: string; poster: string };
export const projectSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(180), subtitle: z.string().max(180),
  category: z.string().max(180), meta: z.string().max(180).nullable(), description: z.string().max(6000),
  tags: z.array(z.string().max(80)).max(30), href: z.string().url().startsWith("https://").nullable(),
  accent: z.enum(["aqua", "sage", "peach"]), video_path: z.string().nullable(), poster_path: z.string().nullable(),
  sort_order: z.number().int(), published: z.boolean(),
  year: z.string().max(40).default(""), creator: z.string().max(180).default(""), alt_text: z.string().max(300).default(""),
  video_url: z.string().url().startsWith("https://").regex(/\.(mp4|webm)(\?.*)?$/i,"Use um endereço direto de vídeo MP4 ou WebM.").nullable().default(null), archived: z.boolean().default(false),
}).superRefine((p, ctx) => {
  if (p.archived && p.published) ctx.addIssue({code:"custom",message:"Um projeto arquivado não pode estar publicado.",path:["published"]});
  for (const kind of ["video", "poster"] as const) {
    const path = p[`${kind}_path`];
    const ext = kind === "video" ? "(mp4|webm)" : "(jpg|jpeg|png|webp)";
    if (path && !new RegExp(`^${kind}s/${p.id}/[a-zA-Z0-9-]+\\.${ext}$`).test(path))
      ctx.addIssue({ code: "custom", message: "Arquivo inválido para este projeto.", path: [`${kind}_path`] });
  }
});
export function validateProjectFile(file: { size: number; type: string }, kind: "video" | "poster") {
  const types = kind === "video" ? ["video/mp4", "video/webm"] : ["image/jpeg", "image/png", "image/webp"];
  if (!types.includes(file.type)) throw new Error(kind === "video" ? "Envie MP4 ou WebM." : "Envie JPG, PNG ou WebP.");
  if (file.size > MEDIA_LIMITS[kind]) throw new Error(`O limite é ${kind === "video" ? 50 : 5} MB.`);
}
export const wrapIndex = (i: number, n: number) => n > 0 ? ((Math.round(i) % n) + n) % n : 0;
export const stepDirection = (from: number, to: number, n: number): 1 | -1 => {
  const forward = wrapIndex(to - from, n);
  return forward <= n - forward ? 1 : -1;
};