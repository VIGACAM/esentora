import { describe, expect, it } from "vitest";
import { MEDIA_LIMITS, validateProjectFile, wrapIndex, stepDirection, projectSchema } from "@/lib/authorial-projects";
describe("authorial projects", () => {
  it("accepts MP4 and WebM up to 50 MB", () => {
    expect(MEDIA_LIMITS.video).toBe(50 * 1024 * 1024);
    for (const type of ["video/mp4", "video/webm"]) expect(() => validateProjectFile({ type, size: 50 * 1024 * 1024 }, "video")).not.toThrow();
    expect(() => validateProjectFile({ type: "video/mp4", size: 50 * 1024 * 1024 + 1 }, "video")).toThrow();
  });
  it("limits posters to supported images and 5 MB", () => {
    expect(() => validateProjectFile({ type: "image/webp", size: 5 * 1024 * 1024 }, "poster")).not.toThrow();
    expect(() => validateProjectFile({ type: "image/png", size: 5 * 1024 * 1024 + 1 }, "poster")).toThrow();
    expect(() => validateProjectFile({ type: "text/html", size: 1 }, "poster")).toThrow();
  });
  it("manual navigation loops in both directions", () => { expect(wrapIndex(-1, 6)).toBe(5); expect(wrapIndex(6, 6)).toBe(0); expect(stepDirection(5, 0, 6)).toBe(1); });
  it("rejects unsafe links and media belonging to another project", () => {
    const p = { id: "00000000-0000-4000-8000-000000000001", title: "Projeto", subtitle: "", category: "", meta: null, description: "", tags: [], href: null, accent: "aqua", video_path: null, poster_path: null, sort_order: 0, published: false };
    expect(projectSchema.safeParse(p).success).toBe(true);
    expect(projectSchema.safeParse({ ...p, href: "javascript:alert(1)" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...p, video_path: "videos/other/file.mp4" }).success).toBe(false);
  });
});