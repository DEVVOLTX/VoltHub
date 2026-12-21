-- ============================================================
--  VoltHub — فحص أمان القاعدة (٢١ ديسمبر ٢٠٢٦)
--  الملف ده مش بيغيّر أي حاجة: بيقرا بس، وبيطبع تقرير.
--  شغّله في Supabase → SQL Editor → Run، وابعت النتيجة.
-- ============================================================

-- ============================================================
--  ١) الجدول الكبير: كل جدول، RLS شغال ولا لأ، ومين يقدر يعمل إيه
--     «anon» = أي زائر من غير حساب. أي YES في عمود anon لازم يبقى
--     مقصود (زي قراءة الإشعارات العامة)، وأي YES في عمود الكتابة غلط.
-- ============================================================

select c.relname                                              as "الجدول",
       case when c.relrowsecurity then 'شغال' else 'مقفول!' end as "RLS",
       case when has_table_privilege('anon', c.oid, 'SELECT') then 'YES' else '-' end as "anon قراءة",
       case when has_table_privilege('anon', c.oid, 'INSERT')
              or has_table_privilege('anon', c.oid, 'UPDATE')
              or has_table_privilege('anon', c.oid, 'DELETE') then 'YES' else '-' end as "anon كتابة",
       case when has_table_privilege('authenticated', c.oid, 'SELECT') then 'YES' else '-' end as "مستخدم قراءة",
       case when has_table_privilege('authenticated', c.oid, 'INSERT')
              or has_table_privilege('authenticated', c.oid, 'UPDATE')
              or has_table_privilege('authenticated', c.oid, 'DELETE') then 'YES' else '-' end as "مستخدم كتابة"
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public'
   and c.relkind = 'r'
   and c.relname in (
     'certificates', 'certificate_requests', 'user_progress',
     'suggestions', 'suggestion_votes',
     'push_subscriptions', 'push_log', 'push_notifications', 'admin_audit'
   )
 order by c.relname;


-- ============================================================
--  ٢) السياسات نفسها — عشان تشوف شروطها مش بس وجودها
--     المهم: أي سياسة على user_progress أو push_notifications لازم
--     يكون فيها شرط على صاحب الصف (auth.uid)، مش «true» على الطول.
-- ============================================================

select tablename  as "الجدول",
       policyname as "السياسة",
       cmd        as "نوعها",
       roles      as "لمين",
       qual       as "شرط القراءة/التعديل",
       with_check as "شرط الكتابة"
  from pg_policies
 where schemaname = 'public'
   and tablename in ('certificates', 'certificate_requests', 'user_progress',
                     'suggestions', 'suggestion_votes', 'push_subscriptions',
                     'push_log', 'push_notifications', 'admin_audit')
 order by tablename, policyname;


-- ============================================================
--  ٣) الحكم النهائي: صف واحد لكل مشكلة حقيقية.
--     لو النتيجة فاضية تمامًا = مفيش مشكلة في الأربع نقاط دي.
-- ============================================================

with t as (
  select c.relname as name, c.oid, c.relrowsecurity as rls,
         has_table_privilege('anon', c.oid, 'SELECT')          as anon_sel,
         has_table_privilege('anon', c.oid, 'INSERT')          as anon_ins,
         has_table_privilege('anon', c.oid, 'UPDATE')          as anon_upd,
         has_table_privilege('anon', c.oid, 'DELETE')          as anon_del,
         has_table_privilege('authenticated', c.oid, 'SELECT') as auth_sel
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r'
)
select 'خطر' as "الحكم", name as "الجدول", 'الجدول مقفول من غير RLS — أي حد بالـanon key يقدر يقرا ويكتب' as "المشكلة"
  from t where not rls and (anon_sel or anon_ins or anon_upd or anon_del)
union all
select 'خطر', name, 'الزائر (anon) يقدر يكتب في الجدول من المتصفح'
  from t where anon_ins or anon_upd or anon_del
union all
select 'خطر', name, 'الزائر (anon) يقدر يقرا الجدول — المفروض يبقى السيرفر بس'
  from t
 where anon_sel and name in ('certificates', 'certificate_requests', 'user_progress',
                             'suggestions', 'suggestion_votes', 'push_subscriptions', 'push_log')
union all
select 'خطر', 'push_notifications', 'الجدول مش موجود — مركز الإشعارات شغال بقايمة محلية بس'
 where not exists (select 1 from t where name = 'push_notifications')
union all
select 'تنبيه', 'push_notifications', 'الزائر يقدر يقرا إشعارات موجّهة لناس — لازم شرط user_id = auth.uid()'
 where exists (select 1 from t where name = 'push_notifications' and anon_sel)
   and not exists (
     select 1 from pg_policies
      where schemaname = 'public' and tablename = 'push_notifications'
        and cmd in ('SELECT', 'ALL')
        and coalesce(qual, '') ilike '%auth.uid%'
   )
union all
select 'تنبيه', 'user_progress', 'مفيش شرط صاحب الصف في سياسة القراءة — أي حساب يقرا تقدم أي حد'
 where exists (select 1 from t where name = 'user_progress' and auth_sel)
   and not exists (
     select 1 from pg_policies
      where schemaname = 'public' and tablename = 'user_progress'
        and cmd in ('SELECT', 'ALL')
        and coalesce(qual, '') ilike '%auth.uid%'
   )
union all
select 'تنبيه', 'admin_audit', 'جدول التدقيق مش موجود — الإجراءات الإدارية مش بتتسجل'
 where not exists (select 1 from t where name = 'admin_audit');


-- ============================================================
--  ٤) إصلاح جاهز: لو النتيجة فوق طلعت «خطر» على user_progress،
--     السطور دي بتقفل الجدول على صاحبه بس. (معلّقة عن قصد — شوف
--     النتيجة الأول، وبعدين شيل التعليق ونفّذ.)
-- ============================================================

-- alter table public.user_progress enable row level security;
-- drop policy if exists user_progress_own on public.user_progress;
-- create policy user_progress_own on public.user_progress
--   for all to authenticated
--   using (user_id = auth.uid())
--   with check (user_id = auth.uid());
-- revoke all on public.user_progress from anon;
