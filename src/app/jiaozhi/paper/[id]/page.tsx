import { notFound } from "next/navigation";
import { JiaozhiTake } from "@/components/jiaozhi/take";
import { getPublicPaper, jiaozhiPapers } from "@/lib/jiaozhi/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return jiaozhiPapers.map((paper) => ({ id: paper.id }));
}

export default async function JiaozhiPaperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const paper = getPublicPaper(id);
  if (!paper) notFound();
  return <JiaozhiTake paper={paper} />;
}
