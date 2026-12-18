import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "教资",
  description: "初中信息技术教师资格证备考总结，以及回忆卷试做。不是官方卷。",
  robots: {
    index: false,
    follow: false,
  },
};

export default function JiaozhiLayout({ children }: { children: ReactNode }) {
  return (
    <div lang="zh-Hans" className="flex min-h-full flex-1 flex-col">
      {children}
    </div>
  );
}
