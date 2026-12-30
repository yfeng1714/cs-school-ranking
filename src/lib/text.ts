import type { School } from "./schools";

export const langs = ["en", "zh"] as const;
export type Lang = (typeof langs)[number];

const en = {
  site: "Unofficial CS School Ranking",
  description: "Two computer science offers. Which one do you take? A ranking built one vote at a time.",
  nav: { vote: "Vote", ranking: "Ranking", about: "About" },
  question: "Two CS offers. Which one do you take?",
  or: "or",
  loading: "Drawing two schools…",
  error: "Couldn’t connect. Your last vote may not have been saved.",
  retry: "Try again",
  done: "That’s all your votes for today. Come back tomorrow.",
  seeRanking: "See the ranking",
  skip: "Skip, can’t say",
  next: "Next matchup",
  yourPick: "Your pick",
  votes: (n: number) => (n === 1 ? "1 vote" : `${n.toLocaleString("en")} votes`),
  left: (n: number) => (n === 1 ? "1 matchup left today" : `${n} matchups left today`),
  notCounted: "Too many votes from your network today, so this one didn’t count.",
  keysChoose: "← → to pick, ↓ to skip",
  keysNext: "↓ for the next one",
  public: "Public",
  private: "Private",
  lede: (schools: number, votes: number) =>
    votes === 0
      ? `${schools} schools, no votes yet. Everyone starts at 0.`
      : `${schools} schools, ${votes === 1 ? "1 vote" : `${votes.toLocaleString("en")} votes`}. Picked is +1, passed over is −1.`,
  columns: { rank: "Rank", school: "School", score: "Score", record: "Won / lost", rate: "Win rate" },
};

const zh: typeof en = {
  site: "CS 大学野榜",
  description: "两份计算机本科 offer，你去哪所？大家一票一票投出来的北美 CS 大学排名。",
  nav: { vote: "投票", ranking: "榜单", about: "说明" },
  question: "两份 CS 本科 offer，你去哪所？",
  or: "还是",
  loading: "正在抽学校…",
  error: "没连上，刚才那一票可能没记上。",
  retry: "再试一次",
  done: "今天的票投完了，明天再来。",
  seeRanking: "去看榜单",
  skip: "说不好，跳过",
  next: "下一组",
  yourPick: "你选的",
  votes: (n) => `${n.toLocaleString("en")} 票`,
  left: (n) => `今天还能投 ${n} 组`,
  notCounted: "你所在的网络今天票数太多，这一票没有计入榜单。",
  keysChoose: "← → 选学校，↓ 跳过",
  keysNext: "↓ 下一组",
  public: "公立",
  private: "私立",
  lede: (schools, votes) =>
    votes === 0
      ? `${schools} 所学校，还没有人投票，都从 0 分开始。`
      : `${schools} 所学校，${votes.toLocaleString("en")} 张有效票。被选中 +1，没被选中 −1。`,
  columns: { rank: "名次", school: "学校", score: "分数", record: "胜 / 负", rate: "胜率" },
};

export const text = { en, zh };

export const toLang = (value: string): Lang => (value === "zh" ? "zh" : "en");

/** 站内链接：英文不带前缀，中文加 /zh。 */
export const href = (lang: Lang, path: "" | "/ranking" | "/about") =>
  lang === "zh" ? `/zh${path}` : path || "/";

export const schoolName = (school: School, lang: Lang) =>
  lang === "zh" ? school.zh : school.name;
