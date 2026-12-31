# CS 大学野榜

[English](README.md) | 中文

两份 CS offer，你去哪所？随机抽两所美国或加拿大的学校，选一所，大家一起投出一个榜。

**[去投票](https://cs-school-ranking.vercel.app/?lang=zh)**

![UCLA 对 UPenn 的投票页](docs/screenshot.png)

## 本地跑

需要 Node 24 和 pnpm，不用 Docker，也不用装数据库。

```bash
pnpm install
pnpm dev
```

打开 <http://localhost:3000>。票存在 `.data/`，想清空就停掉服务再删掉它。

```bash
pnpm test
pnpm typecheck
```

## 代码在哪

| 想改什么 | 文件 |
|---|---|
| 学校名单、简称、颜色 | `src/lib/schools.ts` |
| 抽对决、记票、算分、每日上限 | `src/lib/voting.ts` |
| 数据库唯一的一张表 | `schema.sql` |
| 学校页 | `src/components/school-record.tsx` |
| 分享链接时的预览图 | `src/lib/card.tsx` |
| 投票界面 | `src/components/vote.tsx` |
| 中英文文案 | `src/lib/text.ts`，长文在 `src/app/about/page.tsx` |

## 语言

默认英文。右上角切换，只换文字不换网址，选择存在浏览器的 localStorage 里。想直接发中文版给别人，用 `/?lang=zh`。

## 规则

- 选中 +1，另一所 −1，跳过不变。分数每次从票里现算，不另外存。
- 每人 24 小时 100 组，跳过也算。刷新不换学校。
- 访客靠 cookie 认，清掉就能再投 100 组，所以同一网络 24 小时最多 500 票计入榜单，跳过也算。
- 每次投票请求都由 [Vercel BotID](https://vercel.com/docs/botid) 检查，脚本在碰到数据库之前就被挡掉。它只在 Vercel 上生效，本地开发一律放行。
- 发出对决后半秒内就投的票不计入。不计入的票照样记录，但不算分。
- 匿名投票挡不住铁了心刷票的人（清 cookie 就是新访客）。发现刷票就把那批票标成不算，不要删行，例如：

```sql
update ballot set counted = false where ip_key = '……';
```

## 为什么不用校徽

校名用来指明是哪所学校，风险很低。校徽是学校的商标，很多学校规定外部使用要先拿许可，有的明说非商业用途也算，比如 [Northwestern](https://www.northwestern.edu/auxiliary-services/trademark-licensing/licensing-policy.html)。所以这里只用校名和接近的校色。

## 上线

跑在 Vercel 上，票存在 Neon，都是免费档。`DATABASE_URL` 由 Vercel 的 Neon 集成自动填。

推到 `main` 就自动上线，推其他分支会得到一个预览网址。每次构建先跑测试，再建表（重复跑没有副作用），再打包，见 `package.json` 的 `vercel-build`；任何一步失败都不会发布，线上保持旧版本。

预览用的是单独的数据库分支，在预览里投的票不会进真榜单。Neon 免费档最多 10 个分支，满了就去 Neon 删旧的。

Vercel 免费档只允许非商业的个人用途，所以不要放广告或收费。

## 许可

代码用 [MIT](LICENSE)。校名归各学校所有，本站跟它们没有关系。
