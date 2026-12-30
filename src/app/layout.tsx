import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";

import { langScript } from "@/lib/lang-script";
import { text } from "@/lib/text";

import "./globals.css";

const archivo = Archivo({ axes: ["wdth"], subsets: ["latin"], variable: "--font-latin" });

export const metadata: Metadata = {
  description: text.en.description,
  openGraph: { description: text.en.description, title: text.en.site },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // langScript 会在 React 接手前改 html 的属性
    <html className={archivo.variable} lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
        {children}
        {/* 只匿名统计访客和来源。数字在 Vercel 项目的 Analytics 里看 */}
        <Analytics />
      </body>
    </html>
  );
}
