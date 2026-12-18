import { readFileSync } from "fs";
import path from "path";
import Link from "next/link";
import { jiaozhiPapers } from "@/lib/jiaozhi/catalog";
import { jiaozhiFile } from "@/lib/jiaozhi/files";

const BLURB: Record<string, string> = {
  "2025-301": "考生回忆和网络收集整理，仅供参考。不是教育部官方公布卷。",
  "2025-302": "培训机构考后整理，不是教育部官方公布卷。",
  "2022-315": "不完整，只能部分试做。不是教育部官方公布卷。",
};

export function JiaozhiSummary() {
  const html = readFileSync(
    path.join(process.cwd(), "src/content/jiaozhi/summary-body.html"),
    "utf8"
  );
  const [head, tail = ""] = html.split("<!--JIAOZHI-EXAMS-->");

  return (
    <article className="jiaozhi-summary">
      <div dangerouslySetInnerHTML={{ __html: head }} />
      <section aria-labelledby="jiaozhi-papers" className="my-8">
        <h2 id="jiaozhi-papers">真题做题</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {jiaozhiPapers.map((paper) => (
            <li key={paper.id} className="rounded-lg border border-border bg-card px-4 py-3">
              <p className="font-medium">{paper.title}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{BLURB[paper.id]}</p>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <Link href={`/jiaozhi/paper/${paper.id}`} className="underline underline-offset-2">
                  在线做题
                </Link>
                <a
                  href={jiaozhiFile(paper.pdf)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  打开 PDF
                </a>
              </p>
            </li>
          ))}
        </ul>
      </section>
      <div dangerouslySetInnerHTML={{ __html: tail }} />
    </article>
  );
}
