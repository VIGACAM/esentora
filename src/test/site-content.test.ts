import { afterEach, describe, expect, it } from "vitest";

import { applyContent, CONTACT, contactHref, FOUNDER, PRODUCTS } from "@/components/esentora/content";

afterEach(() => applyContent(null));

describe("admin-edited content", () => {
  it("applies saved founder, contact and price edits", () => {
    applyContent({ fundador: { ...FOUNDER, name: "Nome Teste" }, contato: { email: "oi@exemplo.com", whatsapp: null } });
    expect(FOUNDER.name).toBe("Nome Teste");
    expect(CONTACT.email).toBe("oi@exemplo.com");
    expect(contactHref()).toContain("mailto:oi@exemplo.com");
  });

  it("restores defaults when overrides are removed", () => {
    const original = PRODUCTS[0]!.price;
    applyContent({ produtos: PRODUCTS.map((p) => ({ ...p, price: 1 })) });
    expect(PRODUCTS[0]!.price).toBe(1);
    applyContent(null);
    expect(PRODUCTS[0]!.price).toBe(original);
    expect(CONTACT.email).toBeNull();
  });
});
