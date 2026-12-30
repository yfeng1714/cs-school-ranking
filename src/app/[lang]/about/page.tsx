import type { Metadata } from "next";

import { Header } from "@/components/header";
import { schools } from "@/lib/schools";
import { text, toLang } from "@/lib/text";
import { DAILY_LIMIT } from "@/lib/voting";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: text[toLang((await params).lang)].nav.about };
}

export default async function About({ params }: Props) {
  const lang = toLang((await params).lang);
  return (
    <>
      <Header lang={lang} path="/about" />
      <main className="prose">{lang === "zh" ? <Chinese /> : <English />}</main>
    </>
  );
}

function English() {
  return (
    <>
      <h1>About</h1>
      <p>
        A side project that asks one question: if you had both computer science offers for undergrad,
        where would you go? The ranking shows how visitors vote. It doesn’t measure how good a
        school is, so please don’t choose a college with it.
      </p>
      <h2>How it works</h2>
      <p>
        Each matchup draws two of {schools.length} schools in the US and Canada at random. The one
        you pick gets +1, the other gets −1, and a skip changes nothing. Every school starts at 0
        and every vote weighs the same.
      </p>
      <p>
        You get {DAILY_LIMIT} matchups every 24 hours, skips included. Refreshing won’t draw new
        schools. If one network sends an unusual number of votes in a day, the extra ones don’t
        count.
      </p>
      <h2>Privacy</h2>
      <p>
        There are no accounts. A cookie holds a random ID so the site knows which matchup you’re on.
        To limit vote stuffing, votes are stored with a scrambled form of your IP address that
        changes daily. The address itself is never stored.
      </p>
      <h2>Not affiliated with any school</h2>
      <p>
        No school listed here runs, sponsors or endorses this site. Names are used only to identify
        the schools, and the colors are approximations.
      </p>
    </>
  );
}

function Chinese() {
  return (
    <>
      <h1>说明</h1>
      <p>
        一个业余小项目，只问一个问题：两所学校的计算机本科都录取你，你去哪所？榜单只反映来投票的人怎么选，不代表学校的真实水平，别拿它当择校依据。
      </p>
      <h2>怎么算</h2>
      <p>
        每次从 {schools.length} 所美国和加拿大的学校里随机抽两所。选中的 +1，另一所
        −1，跳过不变。所有学校从 0 分开始，每一票分量相同。
      </p>
      <p>
        每人 24 小时内可以投 {DAILY_LIMIT}{" "}
        组，跳过也算一组。刷新页面不会换学校。同一个网络一天内票数过多时，超出的部分不计入榜单。
      </p>
      <h2>隐私</h2>
      <p>
        不用注册。浏览器里会存一个随机编号，用来记录你投到哪一组。为了防刷票，会保存 IP
        的散列值，每天更换，不保存 IP 原文。
      </p>
      <h2>跟学校的关系</h2>
      <p>本站跟榜上的任何学校都没有关系，也没有得到它们的认可。校名只用来指明是哪所学校，颜色只是接近校色。</p>
    </>
  );
}
