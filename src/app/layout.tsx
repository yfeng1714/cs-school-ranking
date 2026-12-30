import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";

import { langScript } from "@/lib/lang-script";
import { text } from "@/lib/text";

import "./globals.css";

const archivo = Archivo({ axes: ["wdth"], subsets: ["latin"], variable: "--font-latin" });

export const metadata: Metadata = { description: text.en.description };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // langScript 会在 React 接手前改 html 的属性
    <html className={archivo.variable} lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
        {children}
      </body>
    </html>
  );
}
