import type { PaperAnswers } from "@/lib/jiaozhi/types";

/**
 * Answer text lives in separate modules and is imported only after submit,
 * so the exam page HTML and its initial script do not contain it.
 */
function asAnswers(mod: { default?: PaperAnswers } & Partial<PaperAnswers>): PaperAnswers {
  if (mod.default && mod.default.byId) return mod.default;
  if (mod.byId) return mod as PaperAnswers;
  throw new Error("jiaozhi answers module is empty");
}

export async function loadJiaozhiAnswers(paperId: string): Promise<PaperAnswers> {
  if (paperId === "2025-301") {
    return asAnswers(await import("@/content/jiaozhi/answers/2025-301.json"));
  }
  if (paperId === "2025-302") {
    return asAnswers(await import("@/content/jiaozhi/answers/2025-302.json"));
  }
  if (paperId === "2022-315") {
    return asAnswers(await import("@/content/jiaozhi/answers/2022-315.json"));
  }
  throw new Error(`unknown jiaozhi paper ${paperId}`);
}
