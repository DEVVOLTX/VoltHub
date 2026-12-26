-- ============================================================
--  VoltHub — هوية اللاعب والجيميفيكيشن (المرحلة ١)
--  الصق ده كله في Supabase → SQL Editor → Run. مرة واحدة بس.
--  آمن لو شغّلته تاني (if not exists / drop policy if exists).
--
--  كل الجداول هنا جديدة. مفيش أي لمس لجدول موجود،
--  و user_progress وكل مفاتيح التقدم القديمة شغالة زي ما هي.
--
--  الشكل متعمّد كده عشان دمج التقدم بين الأجهزة (المرحلة ٤)
--  يبقى ممكن من غير إعادة بناء الجداول:
--    • الخطوات  → صف لكل (مستخدم، مجال، خطوة)  ⇒ الدمج = OR، وكل مجال لوحده
--    • الـXP     → سجل معاملات بمفتاح فريد       ⇒ مفيش منح مكرر مهما تكرر السينك
--    • الإنجازات → إدخال بس، مفيش حذف           ⇒ عمرها ما بتضيع
--    • الستريك   → صف لكل يوم                    ⇒ الدمج = أعلى قيمة
-- ============================================================

-- 1) بروفايل اللاعب: الهوية الثابتة على السيرفر
--    member_id هو اللي بيظهر في الكارنيه (VH-XXXX-XXXX)، وبيتحسب من user_id
--    فالجهاز التاني بيطلع نفس الرقم.
create table if not exists public.player_profiles (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  member_id    text not null unique,
  public_name  text,
  show_public  boolean not null default true,   -- يظهر في صفحة /members/{id} ولا لأ
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- 2) الخطوات المكتملة: صف مستقل لكل خطوة في كل مجال
--    (لو خزّنّاها blob واحد زي user_progress، الدمج بيبقى تخمين)
create table if not exists public.progress_steps (
  user_id     uuid not null references auth.users(id) on delete cascade,
  roadmap_id  text not null,
  step_id     text not null,
  done        boolean not null default true,
  done_at     timestamptz,
  updated_at  timestamptz not null default now(),
  primary key (user_id, roadmap_id, step_id)
);

create index if not exists progress_steps_user_idx
  on public.progress_steps (user_id, roadmap_id);

-- 3) سجل الـXP: كل منح XP بيتكتب مرة واحدة بمفتاح فريد
--    نفس المفتاح تاني = مفيش خصم ولا إضافة، الـinsert بيترفض (23505)
--    وده اللي بيخلي إعادة السينك آمنة.
create table if not exists public.xp_events (
  id          bigserial primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  event_key   text not null,                 -- مثال: step:cyber:s7  /  exam:cyber:field
  source      text not null,                 -- step | exam | challenge | streak | quest | manual
  amount      integer not null check (amount > 0),
  roadmap_id  text,
  step_id     text,
  created_at  timestamptz not null default now(),
  unique (user_id, event_key)
);

create index if not exists xp_events_user_idx
  on public.xp_events (user_id, created_at desc);

-- 4) الإنجازات والشارات: إدخال بس
create table if not exists public.user_achievements (
  user_id         uuid not null references auth.users(id) on delete cascade,
  achievement_id  text not null,             -- challenge:cyber  /  exam:cyber:stage3  /  streak:30
  kind            text not null default 'badge',
  earned_at       timestamptz not null default now(),
  meta            jsonb,
  primary key (user_id, achievement_id)
);

-- 5) الأيام النشطة: صف لكل يوم (الستريك بيتحسب منها)
create table if not exists public.activity_days (
  user_id  uuid not null references auth.users(id) on delete cascade,
  day      date not null,
  steps    integer not null default 0,
  primary key (user_id, day)
);

-- 6) القفل: الكلاينت مبيقراش ومبيكتبش في الجداول دي مباشرة.
--    السيرفر (service role في Vercel) هو اللي بيكتب، فمفيش طريق
--    يزوّر بيه حد الـXP أو الشارات من المتصفح.
alter table public.player_profiles   enable row level security;
alter table public.progress_steps    enable row level security;
alter table public.xp_events         enable row level security;
alter table public.user_achievements enable row level security;
alter table public.activity_days     enable row level security;

revoke all on public.player_profiles   from anon, authenticated;
revoke all on public.progress_steps    from anon, authenticated;
revoke all on public.xp_events         from anon, authenticated;
revoke all on public.user_achievements from anon, authenticated;
revoke all on public.activity_days     from anon, authenticated;

-- ============================================================
--  قواعد الدمج لكل نوع (المرحلة ٤) — دي اللي الجداول دي مبنية عليها
--    خطوة   : done = done OR done   (إضافة بس، مفيش رجوع للورا من جهاز تاني)
--    XP     : insert ... on conflict (user_id, event_key) do nothing
--    شارة   : insert ... on conflict do nothing   (مبتتمسحش أبدًا)
--    يوم    : steps = greatest(المحلي، الجاي)
--    مجال   : كل مجال صفوفه لوحده، فمجال بيتقدمش بيأثر على التاني
-- ============================================================
