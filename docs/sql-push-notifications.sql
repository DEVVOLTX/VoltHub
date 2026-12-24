-- ============================================================
--  VoltHub — جداول إشعارات الويب (Web Push)
--  الصق ده كله في Supabase → SQL Editor → Run. مرة واحدة بس.
--  آمن لو شغّلته تاني (if not exists).
-- ============================================================

-- 1) الأجهزة المسجلة
create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  endpoint    text not null unique,          -- عنوان خدمة الـpush الخاص بالجهاز
  p256dh      text not null,                 -- مفتاح تشفير الجهاز
  auth        text not null,                 -- مفتاح تشفير الجهاز
  user_id     uuid references auth.users(id) on delete set null,  -- لو داخل بحساب
  fields      text[] not null default '{}',  -- المجالات اللي بيتابعها
  lang        text not null default 'ar',
  ua          text,                          -- اسم المتصفح (للتشخيص بس)
  fail_count  int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists push_subscriptions_user_idx
  on public.push_subscriptions (user_id);
create index if not exists push_subscriptions_fields_idx
  on public.push_subscriptions using gin (fields);

-- 2) سجل الإرسال: بيمنع نفس الإشعار يتبعت مرتين لنفس الجهاز
create table if not exists public.push_log (
  id          bigserial primary key,
  dedupe_key  text not null,
  endpoint    text not null,
  kind        text,
  sent_at     timestamptz not null default now(),
  unique (dedupe_key, endpoint)
);

create index if not exists push_log_sent_idx on public.push_log (sent_at);

-- 3) القفل: مفيش أي policy = anon و authenticated مش قادرين يقرأوا أو يكتبوا.
--    الـservice role (اللي في Vercel) بس هو اللي بيوصل للجدولين.
alter table public.push_subscriptions enable row level security;
alter table public.push_log enable row level security;

revoke all on public.push_subscriptions from anon, authenticated;
revoke all on public.push_log from anon, authenticated;

-- 4) اختياري: نظّف سجل الإرسال كل فترة (مش ضروري، الجدول صغير)
-- delete from public.push_log where sent_at < now() - interval '30 days';
