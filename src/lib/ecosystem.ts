import { z } from "zod";
export const trajectorySchema = z.object({
  introduction: z.string().max(10000).default(""),
  experiences: z.string().max(20000).default(""),
  education: z.string().max(10000).default(""),
  skills: z.string().max(10000).default(""),
  projects: z.string().max(20000).default(""),
  objectives: z.string().max(10000).default(""),
});
export type Trajectory = z.infer<typeof trajectorySchema>;
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  professional_area: z.string().max(120),
  professional_status: z.string().max(120),
  goal: z.string().max(120),
  onboarding_complete: z.boolean(),
  trajectory: trajectorySchema,
});
export const PRODUCT_CODES = [
  "vita",
  "perfil",
  "portfolio",
  "identidade",
  "signature",
  "business",
  "care",
  "premium",
] as const;
export const professionalStatuses = [
  "Empregado",
  "Autônomo",
  "Empreendedor",
  "Estudante",
  "Transição de carreira",
  "Especialista / profissional liberal",
  "Começando minha trajetória",
];
export const goals = [
  "Encontrar uma oportunidade",
  "Apresentar meus serviços",
  "Mostrar meus projetos",
  "Construir minha presença",
  "Apresentar minha empresa",
];
export function completion(t: Partial<Trajectory>) {
  const values = Object.values(trajectorySchema.parse(t));
  return Math.round((values.filter((v) => v.trim().length > 0).length / 6) * 100);
}
export function trajectoryText(t: Partial<Trajectory>) {
  const labels: Record<keyof Trajectory, string> = {
    introduction: "Apresentação",
    experiences: "Experiências",
    education: "Formação",
    skills: "Competências",
    projects: "Projetos",
    objectives: "Objetivos",
  };
  return Object.entries(trajectorySchema.parse(t))
    .filter(([, v]) => v.trim())
    .map(([k, v]) => `${labels[k as keyof Trajectory]}\n${v}`)
    .join("\n\n");
}
export function activeGrant(
  g: { expires_at: string | null; revoked_at: string | null },
  now = new Date(),
) {
  return !g.revoked_at && (!g.expires_at || new Date(g.expires_at) > now);
}
export function safeAuthDestination(value?: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\"))
    return "/membros";
  return value;
}
