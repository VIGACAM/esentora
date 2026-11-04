import { describe, expect, it } from "vitest";

import { CONTACT_EMAIL, contactHref } from "@/components/esentora/content";

describe("official contact channel", () => {
  it("is not configured until the real address is confirmed", () => {
    expect(CONTACT_EMAIL).toBeNull();
    expect(contactHref("Assunto")).toBeNull();
  });

  it("builds a mailto link once an address is provided", () => {
    expect(contactHref("Interesse no ESENTORA Vita", "a@b.com")).toBe("mailto:a@b.com?subject=Interesse%20no%20ESENTORA%20Vita");
  });
});
