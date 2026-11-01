import { describe, expect, it } from "vitest";

import { formatPrice } from "@/lib/currency";
import { CARE, PRODUCTS } from "@/components/esentora/content";

const price = (id: string) => PRODUCTS.find((p) => p.id === id)!.price;

describe("ESENTORA pricing", () => {
  it("Vita costs 14,90 in both currencies", () => {
    expect(formatPrice(price("vita"), "BR")).toBe("R$ 14,90");
    expect(formatPrice(price("vita"), "ES")).toBe("€ 14,90");
  });

  it("Perfil, Portfólio, Identidade and Signature keep the same number in R$ and €", () => {
    expect(formatPrice(price("perfil"), "BR")).toBe("R$ 149,00");
    expect(formatPrice(price("portfolio"), "ES")).toBe("€ 249,00");
    expect(formatPrice(price("identidade"), "BR")).toBe("R$ 499,00");
    expect(formatPrice(price("signature"), "ES")).toBe("€ 949,00");
  });

  it("Business starts at 1.799,00 without conversion", () => {
    const business = PRODUCTS.find((p) => p.id === "business")!;
    expect(business.fromPrice).toBe(true);
    expect(formatPrice(business.price, "BR")).toBe("R$ 1.799,00");
    expect(formatPrice(business.price, "ES")).toBe("€ 1.799,00");
  });

  it("Care is 25,00 per month", () => {
    expect(formatPrice(CARE.price, "ES")).toBe("€ 25,00");
  });

  it("Care is not offered for Vita and is included in Business", () => {
    expect(PRODUCTS.find((p) => p.id === "vita")!.care).toBe("none");
    expect(PRODUCTS.find((p) => p.id === "business")!.care).toBe("included");
  });
});

describe("ESENTORA product deliverables", () => {
  const items = (id: string) => PRODUCTS.find((p) => p.id === id)!.deliverables;
  it("Identidade includes a PDF résumé, portfolio and QR Code", () => {
    expect(items("identidade")).toEqual(expect.arrayContaining(["Currículo em PDF", "Portfólio", "QR Code para compartilhamento"]));
  });
  it("Signature includes résumé and presentation guidance", () => {
    expect(items("signature")).toEqual(expect.arrayContaining(["Currículo", "Orientação de apresentação"]));
  });
});
