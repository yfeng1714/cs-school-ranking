import type { Metadata } from "next";
import { Graduate } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";

const graduate = Graduate({ subsets: ["latin"], variable: "--font-pennant", weight: "400" });

export const metadata: Metadata = {
  title: { default: "CS 大学野榜", template: "%s · CS 大学野榜" },
  description: "两份 CS 本科 offer，你去哪所？大家一票一票投出来的北美 CS 大学排名。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html className={graduate.variable} lang="zh-CN">
      <body>
        <header className="top">
          <Link className="top__title" href="/">
            CS 大学野榜
          </Link>
          <nav>
            <Link href="/">投票</Link>
            <Link href="/ranking">榜单</Link>
            <Link href="/about">说明</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
