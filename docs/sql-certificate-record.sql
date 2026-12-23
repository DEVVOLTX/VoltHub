-- ============================================================
-- VoltHub — سجل الشهادة الكامل (٢١ ديسمبر ٢٠٢٦)
-- نفّذ الملف ده مرة واحدة في Supabase → SQL Editor.
-- كل سطر تحته شرحه بسطر واحد، والملف آمن لو اتنفّذ أكتر من مرة
-- (كل الأوامر بـ if not exists).
-- ============================================================

-- ١) وقت المذاكرة الحقيقي (بالثواني) اللي اتسجل على المنصة قبل إصدار الشهادة
alter table public.certificates add column if not exists study_seconds integer not null default 0;

-- ٢) نتيجة كل امتحان مرحلة وقت الإصدار: [{stage_index, stage_title, score, total, percent, passed, at}]
alter table public.certificates add column if not exists exam_results jsonb not null default '[]'::jsonb;

-- ٣) المشاريع المسلّمة + تقييم الـAI لكل واحد: [{id, url, title, kind, submitted_at, ai:{does, quality, note, model}, fingerprint}]
alter table public.certificates add column if not exists projects jsonb not null default '[]'::jsonb;

-- ٤) إيميل صاحب الشهادة: بيربط الشهادة بحسابه (هو الوحيد اللي يقدر يضيف مشاريع)، ومش بيرجع في الـAPI العام
alter table public.certificates add column if not exists holder_email text;

-- ٥) حالة الشهادة: active (سارية) أو revoked (موقوفة)
alter table public.certificates add column if not exists status text not null default 'active';

-- ٦) بصمة السجل: HMAC على بيانات الشهادة وقت الإصدار، وبتتقارن كل مرة صفحة التحقق تفتح
alter table public.certificates add column if not exists record_hash text;

-- ٧) لقطة السجل في طلب الشهادة، عشان الموافقة تنقلها لصف الشهادة نفسه
alter table public.certificate_requests add column if not exists record_snapshot jsonb not null default '{}'::jsonb;

-- ٨) البحث دايماً بالكود، فالفهرس ده بيخلي التحقق أسرع ويمنع تكرار الكود
create unique index if not exists certificates_code_key on public.certificates (code);

-- ٩) الشهادات والطلبات مقفولة على المتصفح: القراءة والكتابة بقت من الـAPI بمفتاح السيرفر بس
alter table public.certificates enable row level security;
alter table public.certificate_requests enable row level security;

-- ١٠) منع قراءة جدول الشهادات بالـanon key من المتصفح — صفحة /verify بقت بتقرا من /api/record
revoke select on public.certificates from anon;
revoke select on public.certificates from authenticated;

-- ١١) نفس الكلام على الطلبات (كانت مقفولة أصلاً — السطرين تأكيد)
revoke select on public.certificate_requests from anon;
revoke select on public.certificate_requests from authenticated;

-- ============================================================
-- لو صفحة /cert القديمة وقفت بعد السطرين ١٠ (لو دالة verify_certificate
-- مش SECURITY DEFINER)، رجّعها بالسطرين دول بس:
-- grant select on public.certificates to anon, authenticated;
-- ============================================================

-- ============================================================
-- للتأكد إن كل حاجة اتظبطت (اختياري):
-- select column_name, data_type from information_schema.columns
--  where table_name = 'certificates' order by ordinal_position;
-- ============================================================

-- ١٢) إيميل صاحب الطلب على الطلب نفسه: بيتنقل لعمود holder_email وقت الموافقة،
--     وهو اللي بيخلي صاحب الشهادة يقدر يضيف مشاريع عليها بعد كده
alter table public.certificate_requests add column if not exists email text;
