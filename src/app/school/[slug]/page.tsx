import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Header } from "@/components/header";
import { SchoolRecord } from "@/components/school-record";
import { getDb } from "@/lib/db";
import { findSchool } from "@/lib/schools";
import { loadStandings } from "@/lib/standings";
import { text } from "@/lib/text";
import { getRecords } from "@/lib/voting";

type Props = { params: Promise<{ slug: string }> };

// 页面生成一次用一分钟，搜索引擎把 60 所挨个爬一遍也不会一直查库。
export const revalidate = 60;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = findSchool((await params).slug);
  if (!school) return {};
  const title = `${school.short} · ${text.en.site}`;
  const description = `See how ${school.name} does against every other school, one vote at a time.`;
  return { description, openGraph: { description, title } };
}

export default async function SchoolPage({ params }: Props) {
  const { slug } = await params;
  if (!findSchool(slug)) notFound();
  const { standings } = await loadStandings();
  const standing = standings.find(({ school }) => school.slug === slug)!;
  const records = await getRecords(await getDb(), slug, standings);
  return (
    <>
      <Header path="/ranking" title={standing.school.short} />
      <SchoolRecord records={records} standing={standing} />
    </>
  );
}
