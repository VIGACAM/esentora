import { describe, it, expect } from "vitest";
import { communityProfileSchema, canParticipate, connectionActions, publicationSchema, reportInput } from "@/lib/community";
const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";
const connection = { id: a, sender_id: a, recipient_id: b, state: "pending" as const, other_id: b, other_name: "Teste", headline: "", created_at: "2026-12-06" };
describe("Comunidade", () => {
  it("perfil é privado por padrão e não inclui currículo nem contato", () => {
    const p = communityProfileSchema.parse({ display_name: "Teste", story: "Privado", email: "privado@exemplo.test" });
    expect(p.published).toBe(false);
    expect(p).not.toHaveProperty("story");
    expect(p).not.toHaveProperty("email");
  });
  it("participação exige perfil publicado e não moderado", () => {
    expect(canParticipate(null)).toBe(false);
    expect(canParticipate({ published: false, moderated: false })).toBe(false);
    expect(canParticipate({ published: true, moderated: true })).toBe(false);
    expect(canParticipate({ published: true, moderated: false })).toBe(true);
  });
  it("somente destinatário pode aceitar e terceiros não operam conexões", () => {
    expect(connectionActions(connection, a)).toEqual(["remove"]);
    expect(connectionActions(connection, b)).toEqual(["accept", "remove"]);
    expect(connectionActions(connection, "terceiro")).toEqual([]);
  });
  it("debates não aceitam conteúdo vazio nem categoria desconhecida", () => {
    expect(publicationSchema.safeParse({ kind: "topic", title: "Debate", body: "   ", category: "carreira" }).success).toBe(false);
    expect(publicationSchema.safeParse({ kind: "topic", title: "Debate", body: "Conteúdo", category: "outra" }).success).toBe(false);
  });
  it("resposta pertence a um debate e denúncia exige justificativa", () => {
    expect(publicationSchema.safeParse({ kind: "comment", body: "Resposta" }).success).toBe(false);
    expect(reportInput.safeParse({ kind: "topic", target: a, explanation: "" }).success).toBe(false);
  });
});