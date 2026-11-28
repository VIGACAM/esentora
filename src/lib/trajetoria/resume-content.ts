import { emptyStory, storySchema, type Story } from "./story";

const FORMAT = "esentora-resume-v1";
export function encodeResume(story: Story, name: string, legacyText = ""): string {
  return JSON.stringify(resumeData(story, name, legacyText));
}
export function resumeData(story: Story, name: string, legacyText = "") {
  return { format: FORMAT, name, story: storySchema.parse(story), legacyText };
}
export function decodeResume(content: string, metadata?: unknown): { story: Story; name: string; legacyText: string } {
  try {
    const value: unknown = metadata ?? JSON.parse(content);
    const direct = storySchema.safeParse(value);
    if (direct.success && value && typeof value === "object" && "summary" in value) return { story: direct.data, name: "", legacyText: "" };
    if (value && typeof value === "object" && "format" in value && value.format === FORMAT && "story" in value) {
      const result = storySchema.safeParse(value.story);
      if (result.success) return { story: result.data, name: "name" in value && typeof value.name === "string" ? value.name : "", legacyText: "legacyText" in value && typeof value.legacyText === "string" ? value.legacyText : "" };
    }
  } catch { /* Legacy resumes remain intact until explicitly reviewed. */ }
  return { story: emptyStory(), name: "", legacyText: content };
}