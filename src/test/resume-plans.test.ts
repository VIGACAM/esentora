import { describe, expect, it } from "vitest";

import { formatPrice } from "@/lib/currency";
import { canAdapt, canCreateResume, isPremiumActive, PREMIUM_PRICES } from "@/lib/resume-ai";

describe("resume tool plans", () => {
  it("free plan allows 2 resumes per month", () => {
    expect(canCreateResume(false, 1)).toBe(true);
    expect(canCreateResume(false, 2)).toBe(false);
  });
  it("premium allows unlimited resumes", () => {
    expect(canCreateResume(true, 50)).toBe(true);
  });
  it("free plan has no job adaptation", () => {
    expect(canAdapt(false, 0)).toBe(false);
  });
  it("premium allows up to 5 adaptations per resume", () => {
    expect(canAdapt(true, 4)).toBe(true);
    expect(canAdapt(true, 5)).toBe(false);
  });
  it("premium stays active until the paid period ends, even if canceled", () => {
    const now = new Date("2026-03-10T00:00:00Z");
    expect(isPremiumActive({ current_period_end: "2026-03-31T00:00:00Z" }, now)).toBe(true);
    expect(isPremiumActive({ current_period_end: "2026-03-01T00:00:00Z" }, now)).toBe(false);
  });
  it("prices are 19,90/mês and 199,00/ano in both currencies", () => {
    expect(PREMIUM_PRICES).toEqual({ monthly: 19.9, yearly: 199 });
    expect(formatPrice(PREMIUM_PRICES.monthly, "BR")).toMatch(/R\$\s?19,90/);
    expect(formatPrice(PREMIUM_PRICES.yearly, "ES")).toMatch(/199,00\s?€|€\s?199,00/);
  });
});
