-- 全部数据就这一张表：一行 = 发给某个访客的一组对决。
-- choice 为空表示还没选；榜单直接从这里汇总，不另存分数。
create table if not exists ballot (
  id uuid primary key default gen_random_uuid(),
  visitor uuid not null,
  left_school text not null,
  right_school text not null,
  created_at timestamptz not null default now(),
  choice text check (choice in ('left', 'right', 'skip')),
  voted_at timestamptz,
  ip_key text,
  -- false 的票不进榜单。撤销刷票也是把它改成 false，不删行。
  counted boolean not null default true,
  check (left_school <> right_school),
  check ((choice is null) = (voted_at is null))
);

-- 每人同时只有一组没选的对决，所以刷新换不到新学校。
create unique index if not exists ballot_one_open on ballot (visitor) where choice is null;
create index if not exists ballot_visitor_voted on ballot (visitor, voted_at);
create index if not exists ballot_ip_voted on ballot (ip_key, voted_at);
create index if not exists ballot_pair on ballot (left_school, right_school);
