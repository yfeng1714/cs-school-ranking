# Unofficial CS School Ranking

English | [中文](README.zh-CN.md)

Two CS offers. Which one do you take? The site draws two US or Canadian schools at random, you pick one, and everyone's votes become the ranking.

**[Vote here](https://cs-school-ranking.vercel.app)**

![The voting page with UCLA and UPenn side by side](docs/screenshot.png)

## Run it locally

You need Node 24 and pnpm. There is no Docker or database to set up.

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>. Votes are stored in `.data/`. To clear them, stop the server and delete that folder.

```bash
pnpm test
pnpm typecheck
```

## Where things are

| To change | Look in |
|---|---|
| Schools, short names, colors | `src/lib/schools.ts` |
| Matchups, votes, scores, daily limits | `src/lib/voting.ts` |
| The one database table | `schema.sql` |
| School pages | `src/components/school-record.tsx` |
| Link preview images | `src/lib/card.tsx` |
| Voting screen | `src/components/vote.tsx` |
| English and Chinese text | `src/lib/text.ts`, plus `src/app/about/page.tsx` for the long text |

The site opens in English. The button in the top right switches to Chinese without leaving the page, and `/?lang=zh` opens it in Chinese.

## Rules

- The school you pick gets +1 and the other gets −1. Skipping changes nothing. Scores are always computed from the votes.
- Each visitor gets 100 matchups every 24 hours, skips included. Refreshing doesn't draw new schools.
- Visitors are recognized by a cookie, so clearing it gives you 100 more. That's why at most 500 votes per network count every 24 hours, skips included.
- [Vercel BotID](https://vercel.com/docs/botid) checks every vote request and turns scripts away before they reach the database. It only runs on Vercel, and local development lets everything through.
- Votes cast within half a second of the matchup being drawn don't count. Votes that don't count are saved but don't affect the scores.
- There are no accounts, so a determined person can still stuff votes. If that happens, mark those votes as not counted instead of deleting them:

```sql
update ballot set counted = false where ip_key = '...';
```

## Why there are no school logos

Names only identify the schools, which carries little risk. Logos are trademarks, and many schools require a license to use them, some even for noncommercial use ([Northwestern](https://www.northwestern.edu/auxiliary-services/trademark-licensing/licensing-policy.html) is one). So the site uses names and colors close to each school's own.

## Deployment

It runs on the free plans of Vercel and Neon. Vercel's Neon integration sets `DATABASE_URL`.

Pushing to `main` deploys the site, and other branches get a preview URL with their own database branch. Each build runs the tests, creates the table if needed, then builds the site. If any step fails, the live version stays as it was.

Vercel's free plan is for noncommercial use only, so no ads or payments.

## License

The code is under the [MIT License](LICENSE). School names belong to the schools, and none of them is affiliated with this site.
