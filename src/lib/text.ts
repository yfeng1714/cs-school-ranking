import type { School } from "./schools";

export type Lang = "en" | "zh";

const en = {
  site: "Unofficial CS School Ranking",
  /** 只给搜索和链接预览用 */
  description: "Two computer science offers. Which one do you take? A ranking built one vote at a time.",
  nav: { vote: "Vote", ranking: "Ranking", about: "About" },
  question: "Two CS offers. Which one do you take?",
  or: "or",
  loading: "Drawing two schools…",
  error: "Couldn’t connect. Your last vote may not have been saved.",
  blocked:
    "Couldn’t confirm you’re not a bot. Reload the page, and turn off your ad blocker here if it keeps happening.",
  paused:
    "Easy there. Votes from this browser or network look automated, so voting is paused here for up to 24 hours. If that’s a mistake, sorry! Please come back tomorrow.",
  retry: "Try again",
  done: "That’s all your votes for today. Come back tomorrow.",
  seeRanking: "See the ranking",
  skip: "Skip, can’t say",
  next: "Next matchup",
  yourPick: "Your pick",
  votes: (n: number) => (n === 1 ? "1 vote" : `${n.toLocaleString("en")} votes`),
  left: (n: number) => (n === 1 ? "1 matchup left today" : `${n} matchups left today`),
  notCounted: "Not counted: too fast, or too many votes from your network today.",
  keysChoose: "← → to pick, ↓ to skip",
  keysNext: "↓ for the next one",
  public: "Public",
  private: "Private",
  lede: (schools: number, votes: number, voters: number) =>
    votes === 0
      ? `${schools} schools, no votes yet. Everyone starts at 0.`
      : `${schools} schools, ${votes === 1 ? "1 vote" : `${votes.toLocaleString("en")} votes`} from ${voters === 1 ? "1 person" : `${voters.toLocaleString("en")} people`}. Picked is +1, passed over is −1.`,
  openSchool: "Open a school to see how it does against each of the others.",
  columns: { rank: "Rank", school: "School", score: "Score", record: "Won / lost", rate: "Win rate" },
  versus: "Head to head",
  versusLede: (ahead: number, tied: number, behind: number) =>
    `Ahead of ${ahead} ${ahead === 1 ? "school" : "schools"}, tied with ${tied}, behind ${behind}. Listed in ranking order. Each pair has only a few votes so far, so one matchup can easily flip.`,
  noVotes: "No votes yet",
};

const zh: Omit<typeof en, "description"> = {
  site: "CS 大学野榜",
  nav: { vote: "投票", ranking: "榜单", about: "说明" },
  question: "两份 CS offer，你去哪所？",
  or: "还是",
  loading: "正在抽学校…",
  error: "没连上，刚才那一票可能没记上。",
  blocked: "没能确认你不是机器人。刷新一下页面；还不行的话，在这个网站关掉广告拦截插件。",
  paused: "歇会儿吧。这个浏览器或网络投得像脚本，所以暂停投票，最多 24 小时。要是误会了，抱歉，明天再来。",
  retry: "再试一次",
  done: "今天的票投完了，明天再来。",
  seeRanking: "去看榜单",
  skip: "说不好，跳过",
  next: "下一组",
  yourPick: "你选的",
  votes: (n) => `${n.toLocaleString("en")} 票`,
  left: (n) => `今天还能投 ${n} 组`,
  notCounted: "这一票没有计入：投得太快，或者你所在的网络今天票数太多。",
  keysChoose: "← → 选学校，↓ 跳过",
  keysNext: "↓ 下一组",
  public: "公立",
  private: "私立",
  lede: (schools, votes, voters) =>
    votes === 0
      ? `${schools} 所学校，还没有人投票，都从 0 分开始。`
      : `${schools} 所学校，${voters.toLocaleString("en")} 人投了 ${votes.toLocaleString("en")} 张有效票。被选中 +1，没被选中 −1。`,
  openSchool: "点开一所学校，看它对其他每一所的胜负。",
  columns: { rank: "名次", school: "学校", score: "分数", record: "胜 / 负", rate: "胜率" },
  versus: "对战成绩",
  versusLede: (ahead, tied, behind) =>
    `领先 ${ahead} 所，打平 ${tied} 所，落后 ${behind} 所。按对方名次排列。目前每一对的票数还不多，单看一对很容易翻盘。`,
  noVotes: "还没有票",
};

export const text = { en, zh };

export const schoolName = (school: School, lang: Lang) =>
  lang === "zh" ? school.zh : school.name;
