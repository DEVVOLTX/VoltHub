-- ============================================================
-- VoltHub — معرّف اللاعب على صف الحساب (المرحلة ٢)
-- ------------------------------------------------------------
-- اللي بيعمله: بيضيف عمود member_id على جدول user_progress، وبيدّي
-- كل صف موجود معرّف فورًا، وبيخلي أي صف جديد ياخد معرّف افتراضي لو
-- الكلاينت ما بعتش واحد. الشكل: VH-XXX-XXXX
--
-- إزاي تشغّله: Supabase → SQL Editor → New query → الصق الملف كله →
-- Run. آمن إنك تشغّله أكتر من مرة.
-- ============================================================

-- ١) العمود
alter table public.user_progress
  add column if not exists member_id text;

-- ٢) معرّف افتراضي لأي صف بيتكتب من غير معرّف
alter table public.user_progress
  alter column member_id set default ('VH-USR-' || upper(substr(md5(random()::text), 1, 4)));

-- ٣) معرّف واحد ما يتكررش على حسابين
create unique index if not exists user_progress_member_id_uniq
  on public.user_progress (member_id)
  where member_id is not null;

-- ٤) الحسابات القديمة اللي ملهاش معرّف: بتاخد واحد دلوقتي
update public.user_progress
   set member_id = default
 where member_id is null;

-- ٥) خلي PostgREST يشوف العمود الجديد من غير ما تستنى
notify pgrst, 'reload schema';

-- ٦) تحقق: المفروض بدون_معرّف = 0
select count(*) filter (where member_id is null) as "بدون_معرّف",
       count(*)                                  as "الإجمالي"
  from public.user_progress;

-- ٧) تحقق: مفيش تكرار
select member_id, count(*)
  from public.user_progress
 group by member_id
having count(*) > 1;

-- ملاحظة عن الصلاحيات: العمود الجديد بياخد نفس صلاحيات الصف، فسياسات
-- RLS الموجودة على user_progress بتغطيه زي ما هي. مفيش GRANT إضافي.
