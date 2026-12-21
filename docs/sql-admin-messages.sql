-- ============================================================
--  VoltHub — رسايل الأدمن + سجل التدقيق (٢١ ديسمبر ٢٠٢٦)
--  شغّل الملف ده في Supabase → SQL Editor → Run، قبل ما ترفع
--  api/admin.js الجديد. آمن لو شغّلته أكتر من مرة.
-- ============================================================


-- ============================================================
--  ١) جدول الإشعارات اللي مركز الإشعارات في الموقع بيقرا منه
--     كل سطر تحته شرحه.
-- ============================================================

-- الجدول الأساسي: صف واحد لكل إشعار.
-- user_id = null معناها «لكل الزوار»، وأي uuid معناها «للمستخدم ده لوحده».
create table if not exists public.push_notifications (
  id          uuid primary key default gen_random_uuid(),   -- معرّف الإشعار
  user_id     uuid references auth.users(id) on delete cascade, -- null = للكل
  type        text not null default 'admin',                -- admin / content / news / plan / cert / stalled
  title       text not null default '',                     -- العنوان اللي بيبان في البانل
  body        text not null default '',                     -- سطر الشرح
  url         text not null default '',                     -- لينك داخلي يبدأ بـ/
  source      text not null default 'admin',                -- مين كتبه: admin أو النظام
  fingerprint text,                                         -- بصمة بتمنع نفس الرسالة تتكرر
  created_at  timestamptz not null default now()            -- وقت النشر
);

-- لو الجدول كان موجود من نسخة قديمة ناقصة أعمدة، السطور دي بتكمّلها.
alter table public.push_notifications add column if not exists user_id     uuid;
alter table public.push_notifications add column if not exists type        text not null default 'admin';
alter table public.push_notifications add column if not exists title       text not null default '';
alter table public.push_notifications add column if not exists body        text not null default '';
alter table public.push_notifications add column if not exists url         text not null default '';
alter table public.push_notifications add column if not exists source      text not null default 'admin';
alter table public.push_notifications add column if not exists fingerprint text;
alter table public.push_notifications add column if not exists created_at  timestamptz not null default now();

-- فهرسين: واحد لترتيب البانل (الأحدث الأول)، وواحد لإشعارات مستخدم معيّن.
create index if not exists push_notifications_created_idx
  on public.push_notifications (created_at desc);
create index if not exists push_notifications_user_idx
  on public.push_notifications (user_id, created_at desc);

-- سقف الطول في قاعدة البيانات نفسها: لو أي كود غلط حاول يكتب نص طويل، القاعدة ترفضه.
do $$ begin
  alter table public.push_notifications
    add constraint push_notifications_title_len check (char_length(title) between 0 and 120);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.push_notifications
    add constraint push_notifications_body_len check (char_length(body) between 0 and 600);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.push_notifications
    add constraint push_notifications_url_internal check (url = '' or url like '/%');
exception when duplicate_object then null; end $$;


-- ============================================================
--  ٢) قواعد الوصول (RLS) — أهم جزء في الملف
--     المركز بيقرا الجدول من المتصفح بالـanon key، فالقاعدة لازم
--     تسمح بالقراءة بس، وكل واحد يشوف إشعاراته هو + العام.
-- ============================================================

alter table public.push_notifications enable row level security;

-- نشيل أي صلاحية قديمة، وبعدها ندي قراءة بس.
revoke all on public.push_notifications from anon, authenticated;
grant select on public.push_notifications to anon, authenticated;

-- سياسة القراءة: الإشعار العام (user_id فاضي) بيبان للكل،
-- والإشعار الموجّه بيبان لصاحبه بس. المتصفح اللي مش داخل بحساب
-- (anon) مالوش auth.uid، فبيشوف العام وبس.
drop policy if exists push_notifications_read on public.push_notifications;
create policy push_notifications_read on public.push_notifications
  for select
  to anon, authenticated
  using (user_id is null or user_id = auth.uid());

-- مفيش أي سياسة insert/update/delete = محدش يقدر يكتب من المتصفح.
-- الكتابة بتحصل من السيرفر بمفتاح الـservice role بس.


-- ============================================================
--  ٣) سجل تدقيق الإدارة: كل موافقة/رفض/إيقاف/رسالة بتتسجل هنا
--     بشكل ثابت. الجدول مقفول تمامًا على المتصفح.
-- ============================================================

create table if not exists public.admin_audit (
  id      bigserial primary key,                            -- رقم الصف
  at      timestamptz not null default now(),               -- وقت الإجراء
  action  text not null,                                    -- approve / reject / edit / message / status:revoked …
  target  text,                                             -- رقم الطلب أو كود الشهادة أو رقم الرسالة
  detail  jsonb not null default '{}'::jsonb,               -- تفاصيل صغيرة (عدد أجهزة الـpush مثلًا)
  ip_hash text                                              -- بصمة الجهاز مشفّرة (مش الآيبي نفسه)
);

create index if not exists admin_audit_at_idx on public.admin_audit (at desc);

alter table public.admin_audit enable row level security;
revoke all on public.admin_audit from anon, authenticated;
revoke all on sequence public.admin_audit_id_seq from anon, authenticated;


-- ============================================================
--  ٤) تأكيد إن كل حاجة اتظبطت — المفروض تشوف ٣ صفوف:
--     push_notifications: rls=on · select=YES · write=NO
--     admin_audit:        rls=on · select=NO  · write=NO
--     والسياسة push_notifications_read موجودة.
-- ============================================================

select c.relname as "الجدول", c.relrowsecurity as "RLS شغال",
       has_table_privilege('anon', c.oid, 'SELECT') as "anon يقرا",
       has_table_privilege('anon', c.oid, 'INSERT') as "anon يكتب"
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relname in ('push_notifications', 'admin_audit')
 order by c.relname;

select tablename as "الجدول", policyname as "السياسة", cmd as "نوعها", roles as "لمين"
  from pg_policies
 where schemaname = 'public' and tablename = 'push_notifications';


-- ============================================================
--  ٥) اختياري: تنظيف الإشعارات الأقدم من ٩٠ يوم (بيقلّل حجم القراءة)
--     شغّله من وقت للتاني لو حبيت.
-- ============================================================
-- delete from public.push_notifications where created_at < now() - interval '90 days';
