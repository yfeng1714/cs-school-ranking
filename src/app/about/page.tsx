import { Header } from "@/components/header";
import { Localized } from "@/components/lang";
import { schools } from "@/lib/schools";
import { DAILY_LIMIT } from "@/lib/voting";

const REPO = "yfeng1714/cs-school-ranking";

export default function About() {
  return (
    <>
      <Header path="/about" />
      <main className="prose">
        <Localized en={<English />} zh={<Chinese />} />
      </main>
    </>
  );
}

function Repo({ label }: { label: string }) {
  return (
    <a className="repo" href={`https://github.com/${REPO}`}>
      <svg aria-hidden="true" fill="currentColor" height="32" viewBox="0 0 16 16" width="32">
        <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
      </svg>
      <span>
        <strong>{label}</strong>
        <span>{REPO}</span>
      </span>
    </a>
  );
}

function English() {
  return (
    <>
      <h1>About</h1>
      <p>
        If you had computer science offers from both schools, where would you go? That’s the only
        question here. The ranking shows how visitors vote. It doesn’t measure how good a school is,
        so please don’t choose a college with it.
      </p>
      <Repo label="Source code on GitHub" />
      <h2>How it works</h2>
      <p>
        Each matchup draws two of {schools.length} schools in the US and Canada at random. The one
        you pick gets +1, the other gets −1, and a skip changes nothing. Every school starts at 0
        and every vote weighs the same.
      </p>
      <p>
        You get {DAILY_LIMIT} matchups every 24 hours, skips included. Refreshing won’t draw new
        schools. If one network sends an unusual number of votes in a day, the extra ones don’t
        count, and neither do votes cast faster than a person could choose.
      </p>
      <h2>Why +1 and −1?</h2>
      <p>
        Opponents are drawn at random, so with enough votes every school faces a similar mix of
        strong and weak ones, and simple counting gives a fair order. Anyone can check it: a score
        is wins minus losses.
      </p>
      <p>
        The usual alternative is Bradley–Terry, a model that gives more credit for beating a strong
        opponent. It helps when some schools get tougher matchups than others, which random draws
        even out. On about 25,000 votes from the first day, it moved no school by more than three
        places, so the simpler method stayed.
      </p>
      <h2>Privacy</h2>
      <p>
        There are no accounts. A cookie holds a random ID so the site knows which matchup you’re on.
        To limit vote stuffing, votes are stored with a scrambled form of your IP address that
        changes daily. The address itself is never stored. Vercel BotID also checks that votes come
        from a real browser. Vercel Web Analytics counts page visits anonymously.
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
        两所学校的 CS 都录取你，你去哪所？这里只问这一个问题。榜单反映的是来投票的人怎么选，不代表学校的真实水平，别拿它当择校依据。
      </p>
      <Repo label="在 GitHub 上看源代码" />
      <h2>怎么算</h2>
      <p>
        每次从 {schools.length} 所美国和加拿大的学校里随机抽两所。选中的 +1，另一所
        −1，跳过不变。所有学校从 0 分开始，每一票分量相同。
      </p>
      <p>
        每人 24 小时内可以投 {DAILY_LIMIT}{" "}
        组，跳过也算一组。刷新页面不会换学校。同一个网络一天内票数过多时，超出的部分不计入榜单；快得不像真人在选的票也不计入。
      </p>
      <h2>为什么用 +1 和 −1</h2>
      <p>
        对手是随机抽的。票数够多以后，每所学校碰到的强校和弱校都差不多，直接加减就能排出合理的顺序。分数就是胜场减负场，谁都能自己验算。
      </p>
      <p>
        另一种常见算法叫
        Bradley–Terry，赢强校比赢弱校加分更多，适合各家对手强弱相差很大的情况，而随机抽取已经把这个差别抹平了。拿第一天约
        25,000 票算过一遍，没有一所学校的名次变动超过 3 位，所以用了更好懂的这种。
      </p>
      <h2>隐私</h2>
      <p>
        不用注册。浏览器里会存一个随机编号，用来记录你投到哪一组。为了防刷票，会保存 IP
        的散列值，每天更换，不保存 IP 原文；投票时还会由 Vercel BotID 检查是不是真的浏览器。访问量由 Vercel Web Analytics 匿名统计。
      </p>
      <h2>跟学校的关系</h2>
      <p>本站跟榜上的任何学校都没有关系，也没有得到它们的认可。校名只用来指明是哪所学校，颜色只是接近校色。</p>
    </>
  );
}
