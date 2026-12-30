import Link from "next/link";

import { href, text, type Lang } from "@/lib/text";

export function Header({ lang, path }: { lang: Lang; path: "" | "/ranking" | "/about" }) {
  const t = text[lang];
  const links = [
    ["", t.nav.vote],
    ["/ranking", t.nav.ranking],
    ["/about", t.nav.about],
  ] as const;
  return (
    <header className="top">
      <Link className="top__title" href={href(lang, "")}>
        {t.site}
      </Link>
      <nav>
        {links.map(([to, label]) => (
          <Link aria-current={to === path ? "page" : undefined} href={href(lang, to)} key={to}>
            {label}
          </Link>
        ))}
        {/* 切语言要换整个 html lang，用普通链接整页跳转 */}
        <a
          className="top__lang"
          href={href(lang === "en" ? "zh" : "en", path)}
          lang={lang === "en" ? "zh-CN" : "en"}
        >
          {lang === "en" ? "中文" : "English"}
        </a>
      </nav>
    </header>
  );
}
