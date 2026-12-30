# CS 大学野榜

两份 CS 本科 offer，你去哪所？随机抽两所北美学校，选一所，大家一起投出一个榜。

这里的 CS 是 Computer Science。想找 Counter-Strike 的去[隔壁](https://github.com/yfeng1714/CS-Community-Ranking)。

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
| 学校名单、缩写、颜色 | `src/lib/schools.ts` |
| 抽对决、记票、算分、每日上限 | `src/lib/voting.ts` |
| 数据库唯一的一张表 | `schema.sql` |
| 投票界面 | `src/components/vote.tsx` |

## 规则

- 选中 +1，另一所 −1，跳过不变。分数每次从票里现算，不另外存。
- 每人 24 小时 100 组，跳过也算。刷新不换学校。
- 同一网络 24 小时最多 1000 票计入榜单，超出的照样记录，但不算分。
- 匿名投票挡不住铁了心刷票的人（清 cookie 就是新访客）。发现刷票就把那批票标成不算，不要删行，例如：

```sql
update ballot set counted = false where ip_key = '……';
```

## 为什么不用校徽

校名用来指明是哪所学校，风险很低。校徽是学校的商标，很多学校规定外部使用要先拿许可，有的明说非商业用途也算，比如 [Northwestern](https://www.northwestern.edu/auxiliary-services/trademark-licensing/licensing-policy.html)。所以这里自己画三角旗，只用缩写和接近的校色。

## 上线（Vercel + Neon，都是免费档）

1. 在 [Neon](https://neon.com) 建一个 Postgres，复制 pooled 连接串。
2. 复制 `.env.example` 为 `.env.local`，填好两项，然后运行 `pnpm db:setup` 建表。
3. 在 [Vercel](https://vercel.com) 导入这个仓库，填同样的 `DATABASE_URL` 和 `IP_SECRET`，部署。

Vercel 免费档只允许非商业的个人用途，所以不要放广告或收费。
