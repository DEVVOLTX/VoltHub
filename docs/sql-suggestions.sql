-- VoltHub — جداول «الاقتراحات» و«التصويتات»
-- شغّل السكربت ده مرة واحدة في Supabase → SQL Editor → New query → Run.
-- بعد كده صفحة #/suggest بتقرأ وتكتب من خلال /api/suggest بالـservice role.

create extension if not exists pgcrypto;

-- 1) الاقتراحات
create table if not exists public.suggestions (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  kind        text check (kind is null or kind in ('problem', 'idea', 'content')),
  rating      smallint check (rating is null or (rating >= 1 and rating <= 5)),
  message     text not null check (char_length(message) between 3 and 1200),
  page        text,
  client_id   text unique,
  user_agent  text,
  ip_hash     text,
  status      text not null default 'pending' check (status in ('pending', 'open', 'done'))
);

-- لو الجدول كان موجود من نسخة قديمة: نضيف الحالة بالشكل الجديد
alter table public.suggestions add column if not exists status text not null default 'pending';

create index if not exists suggestions_status_idx     on public.suggestions (status);
create index if not exists suggestions_created_at_idx on public.suggestions (created_at desc);

-- 2) التصويتات: صوت واحد لكل جهاز لكل اقتراح
create table if not exists public.suggestion_votes (
  suggestion_id uuid not null references public.suggestions(id) on delete cascade,
  voter_id      text not null,
  created_at    timestamptz not null default now(),
  primary key (suggestion_id, voter_id)
);

create index if not exists suggestion_votes_sugg_idx on public.suggestion_votes (suggestion_id);

-- 3) RLS مقفول على الجدولين: مفيش أي قراءة أو كتابة مباشرة من المتصفح.
--    القراءة العامة والكتابة كلها بتمر على /api/suggest بالـservice role.
alter table public.suggestions enable row level security;
alter table public.suggestion_votes enable row level security;

-- لو كان فيه policies قديمة على suggestions، امسحها (الأنون مش محتاجها):
-- drop policy if exists "public read" on public.suggestions;
-- drop policy if exists "public insert" on public.suggestions;

-- 4) استعلامات بتفيدك
-- كل اللي مستني المراجعة:
--   select created_at, kind, rating, message from public.suggestions where status = 'pending' order by created_at desc;
-- اللوحة العامة مرتّبة بالتصويتات:
--   select s.id, s.status, s.rating, s.message, count(v.*) as votes
--   from public.suggestions s left join public.suggestion_votes v on v.suggestion_id = s.id
--   where s.status in ('open','done') group by s.id order by votes desc, s.created_at desc;
-- متوسط التقييم وعدد اللي قيّموا:
--   select round(avg(rating)::numeric, 2) as avg_rating, count(*) filter (where rating is not null) as rated
--   from public.suggestions where status in ('open','done');
-- تحويل اقتراح لـ«اتنفّذ» (بدل الصفحة):
--   update public.suggestions set status = 'done' where id = '...';
