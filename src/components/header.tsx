"use client";

import Link from "next/link";

import { text } from "@/lib/text";

import { setLang, useLang } from "./lang";

export function Header({ path }: { path: "/" | "/ranking" | "/about" }) {
  const lang = useLang();
  const t = text[lang];
  const links = [
    ["/", t.nav.vote],
    ["/ranking", t.nav.ranking],
    ["/about", t.nav.about],
  ] as const;
  const here = links.find(([to]) => to === path)![1];
  return (
    <header className="top">
      {/* 标题要跟着语言变，所以不用 metadata */}
      <title>{path === "/" ? t.site : `${here} · ${t.site}`}</title>
      <Link className="top__title" href="/">
        {t.site}
      </Link>
      <nav>
        {links.map(([to, label]) => (
          <Link aria-current={to === path ? "page" : undefined} href={to} key={to}>
            {label}
          </Link>
        ))}
        <button
          lang={lang === "en" ? "zh-CN" : "en"}
          onClick={() => setLang(lang === "en" ? "zh" : "en")}
          type="button"
        >
          {lang === "en" ? "中文" : "English"}
        </button>
      </nav>
    </header>
  );
}
