import Link from "next/link";
import { JiaozhiSummary } from "@/components/jiaozhi/summary";
import { jiaozhiFile } from "@/lib/jiaozhi/files";

export default function JiaozhiPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-5 sm:py-10">
      <p>
        <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          返回
        </Link>
      </p>
      <p className="mt-4 text-sm">
        <a
          href={jiaozhiFile("summary-revised.pdf")}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          打开备考总结 PDF
        </a>
      </p>
      <JiaozhiSummary />
    </main>
  );
}
