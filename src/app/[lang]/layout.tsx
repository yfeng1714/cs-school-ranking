import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";

import { langs, text, toLang } from "@/lib/text";

import "../globals.css";

const archivo = Archivo({ axes: ["wdth"], subsets: ["latin"], variable: "--font-latin" });

interface Props {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = text[toLang((await params).lang)];
  return { title: { default: t.site, template: `%s · ${t.site}` }, description: t.description };
}

export default async function RootLayout({ children, params }: Props) {
  const lang = toLang((await params).lang);
  return (
    <html className={archivo.variable} lang={lang === "zh" ? "zh-CN" : "en"}>
      <body>{children}</body>
    </html>
  );
}
