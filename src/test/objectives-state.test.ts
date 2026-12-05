import { describe, expect, it } from "vitest";
import { chapterState, storySchema } from "@/lib/trajetoria/story";

describe("capítulo Objetivos", () => {
  it("fica preenchido com um objetivo curto", () => {
    expect(chapterState(storySchema.parse({ objective: "Atuar como analista financeiro." }), "objetivos")).toBe("completo");
  });
  it("fica preenchido só com cargos desejados", () => {
    expect(chapterState(storySchema.parse({ desiredRoles: "Enfermagem" }), "objetivos")).toBe("completo");
  });
  it("fica vazio sem nada", () => {
    expect(chapterState(storySchema.parse({}), "objetivos")).toBe("vazio");
  });
});
