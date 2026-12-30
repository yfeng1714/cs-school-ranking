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
      {/* 不预加载：榜单每次预加载都会跑一次函数，白占免费额度 */}
      <Link className="top__title" href="/" prefetch={false}>
        {t.site}
      </Link>
      <nav>
        {links.map(([to, label]) => (
          <Link
            aria-current={to === path ? "page" : undefined}
            href={to}
            key={to}
            prefetch={false}
          >
            {label}
          </Link>
        ))}
      </nav>
      {/* 整个是一个按钮，点哪边都是切到另一种 */}
      <button
        aria-label={lang === "en" ? "切换到中文" : "Switch to English"}
        className="lang"
        data-lang={lang}
        lang={lang === "en" ? "zh-CN" : "en"}
        onClick={() => setLang(lang === "en" ? "zh" : "en")}
        type="button"
      >
        <span>EN</span>
        <span>中</span>
      </button>
    </header>
  );
}
