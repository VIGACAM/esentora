import { describe, expect, it } from "vitest";
import { extractJobRequirements, mapJobFit } from "@/lib/trajetoria/recruitment";
import { parseAdaptation } from "@/lib/trajetoria/job-adaptation";
import { parseStory } from "@/lib/trajetoria/story";

const story = parseStory({
  summary: "Atendimento ao cliente em loja de varejo.",
  experiences: [{ id: "1", company: "Loja X", role: "Vendedora", start: "2020-01", current: true, description: "Atendimento presencial e controle de estoque", tools: "Excel" }],
  skills: [{ id: "s", name: "Excel", category: "Ferramentas", level: "intermediário", highlight: false }],
});

describe("job fit map", () => {
  it("separates essential and desirable requirements", () => {
    const reqs = extractJobRequirements("Requisitos:\n- Excel avançado\n- Atendimento ao cliente\nDiferenciais:\n- Inglês fluente");
    expect(reqs.map(r => r.priority)).toEqual(["essencial", "essencial", "desejavel"]);
  });
  it("marks literal evidence as proven, shared terms as partial, absent as not found", () => {
    const fits = mapJobFit(story, [
      { text: "Atendimento ao cliente", priority: "essencial" },
      { text: "Gestão de estoque e compras", priority: "essencial" },
      { text: "Inglês fluente", priority: "desejavel" },
    ]);
    expect(fits.map(f => f.status)).toEqual(["comprovado", "parcial", "nao-localizado"]);
  });
  it("rejects unusable model output", () => {
    expect(parseAdaptation("sem json")).toBeNull();
    expect(parseAdaptation('{"resumo":"Atendo clientes."}')?.resumo).toBe("Atendo clientes.");
  });
});
