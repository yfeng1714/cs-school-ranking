"use client";

import { useLayoutEffect, useSyncExternalStore, type ReactNode } from "react";

import type { Lang } from "@/lib/text";

// 语言只存在浏览器里，不进网址。current 兜住 localStorage 被禁用的情况。
let current: Lang | undefined;
const listeners = new Set<() => void>();

function read(): Lang {
  if (!current) {
    try {
      current = localStorage.getItem("lang") === "zh" ? "zh" : "en";
    } catch {
      current = "en";
    }
  }
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem("lang", lang);
  } catch {
    // 存不了就只在这次打开时有效
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** 服务器永远输出英文，选过中文的人在浏览器里换过来。 */
export function useLang(): Lang {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as const);
  useLayoutEffect(() => {
    if (lang !== read()) return;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    delete document.documentElement.dataset.wait;
  }, [lang]);
  return lang;
}

export function Localized({ en, zh }: { en: ReactNode; zh: ReactNode }) {
  return useLang() === "zh" ? zh : en;
}
