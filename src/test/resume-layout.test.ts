import { describe, expect, it } from "vitest";
import { storySchema } from "@/lib/trajetoria/story";
import { fitScale, pageCount, recommendLayout, trimForOnePage, MIN_FIT_SCALE } from "@/lib/trajetoria/layout";

const now = 2026 * 12 + 11;
let n = 0;
const exp = (o: object) => ({ id: `e${n++}`, role: "Analista", company: "Empresa", start: "2020-01", ...o });

describe("layout", () => {
  it("one-page mode keeps the 4 most recent experiences", () => {
    const s = storySchema.parse({ experiences: Array.from({ length: 6 }, (_, i) => exp({ role: `R${i}` })) });
    expect(trimForOnePage(s).experiences.map(e => e.role)).toEqual(["R0", "R1", "R2", "R3"]);
  });
  it("fit scale shrinks to fit but never below the legible minimum", () => {
    expect(fitScale(1000, 1123, 1)).toBe(1);
    expect(fitScale(1300, 1123, 1)).toBeCloseTo(0.864, 2);
    expect(fitScale(5000, 1123, 1)).toBe(MIN_FIT_SCALE);
  });
  it("counts A4 pages", () => { expect(pageCount(1123, 1123)).toBe(1); expect(pageCount(1500, 1123)).toBe(2); });
  it("recommends Executivo for long leadership trajectories", () => {
    const s = storySchema.parse({ experiences: [exp({ start: "2010-01", teamSize: 12 })] });
    expect(recommendLayout(s, now).template).toBe("executivo");
  });
  it("recommends Criativo when projects lead", () => {
    const s = storySchema.parse({ experiences: [exp({})], projects: [{ id: "p1", title: "A" }, { id: "p2", title: "B" }] });
    expect(recommendLayout(s, now).template).toBe("criativo");
  });
  it("recommends 2+ pages for large volumes and 1 page with ample style for short ones", () => {
    const big = storySchema.parse({ experiences: Array.from({ length: 6 }, () => exp({})), education: [{ id: "c1", course: "A" }, { id: "c2", course: "B" }, { id: "c3", course: "C" }] });
    expect(recommendLayout(big, now).pages).toBe("livre");
    const small = recommendLayout(storySchema.parse({ experiences: [exp({})] }), now);
    expect(small.pages).toBe("uma"); expect(small.density).toBe("amplo");
  });
});
