import type { Metadata } from "next";

import { schools } from "@/lib/schools";
import { DAILY_LIMIT } from "@/lib/voting";

export const metadata: Metadata = { title: "说明" };

export default function About() {
  return (
    <article className="prose">
      <h1>说明</h1>
      <p>
        这是一个随手做的野榜，只反映来投票的人怎么选，不代表学校的真实水平，也别拿它当择校依据。
      </p>
      <h2>怎么算</h2>
      <p>
        每次从 {schools.length} 所北美学校里随机抽两所。选中的 +1，另一所
        −1，跳过不变。所有学校从 0 分开始，每一票分量相同。
      </p>
      <p>
        每人 24 小时内可以投 {DAILY_LIMIT} 组，跳过也算一组。刷新页面不会换学校。同一个网络短时间内票数过多时，超出的部分不计入榜单。
      </p>
      <h2>隐私</h2>
      <p>
        不用注册。浏览器里会存一个随机编号，用来记录你投到哪一组。为了防刷票，会保存 IP
        的散列值，每天更换，不保存 IP 原文。
      </p>
      <h2>跟学校的关系</h2>
      <p>
        本站跟榜上的任何学校都没有关系，也没有得到它们的认可。校名只用来指明是哪所学校。三角旗是自己画的，颜色接近校色，不是官方标志。
      </p>
    </article>
  );
}
