import type { PublicPaper } from "@/lib/jiaozhi/types";
import paper301 from "@/content/jiaozhi/public/2025-301.json";
import paper302 from "@/content/jiaozhi/public/2025-302.json";
import paper315 from "@/content/jiaozhi/public/2022-315.json";

export const jiaozhiPapers: PublicPaper[] = [
  paper301 as PublicPaper,
  paper302 as PublicPaper,
  paper315 as PublicPaper,
];

export function getPublicPaper(id: string) {
  return jiaozhiPapers.find((paper) => paper.id === id);
}
