# الحساب والمزامنة (Supabase)

الملفات المسؤولة: `supabase-config.js` (المفاتيح) و`supabase-auth.js` (كل منطق الحساب والمزامنة).
مفيش أي حاجة تانية في الموقع بتتكلم مع Supabase غير الملفين دول.

## اللي بيشتغل دلوقتي

- إنشاء حساب ودخول وخروج بالإيميل والباسورد بس (مفيش جوجل ولا أي مزوّد تاني).
- الجلسة بتفضل مفتوحة بعد ما تقفل الصفحة أو تقفل المتصفح، وبتتجدّد لوحدها قبل ما تنتهي.
- التقدم بيترفع على جدول `public.user_progress`، وRLS بتمنع أي مستخدم يقرا أو يكتب غير صفّه هو.
- `localStorage` بيفضل شغال ككاش أوفلاين: التطبيق بيقرا منه على طول، والمزامنة كلها في طبقة واحدة (`supabase-auth.js`)، مش في ١٢ مكان.
- أول دخول: لو الحساب فاضي والتقدم اللي على الجهاز فيه حاجة، بيترفع مرة واحدة. لو الحساب فيه بيانات، بتنزل على الجهاز والصفحة بتتحدّث.
- «رستر التطبيق»: تأكيد، بعدها يمسح التقدم والملاحظات والمفضلة وخطة الشهور وكل مفاتيح `volthub.*` من الجهاز، ويفرّغ صف المستخدم في السيرفر. الحساب نفسه بيفضل، وبعدها الصفحة بتعمل reload.
- مفتاح Gemini (`volthub.ai.settings.v1`) مش بيتزامن ومش بيتمسح في الرستر. بيفضل على الجهاز.

## خطوات الإعداد (مرة واحدة، من لوحة Supabase)

المشروع: `imogigcsqdmzmaizbejq` (`https://imogigcsqdmzmaizbejq.supabase.co`).

### 1) جدول التقدم والـRLS

SQL Editor ← New query ← الصق ده ← Run.

```sql
-- جدول تقدم كل مستخدم: صف واحد لكل مستخدم
create table if not exists public.user_progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- قفل الجدول: مفيش قراءة أو كتابة غير بسياسة
alter table public.user_progress enable row level security;

drop policy if exists "read own progress"   on public.user_progress;
drop policy if exists "insert own progress" on public.user_progress;
drop policy if exists "update own progress" on public.user_progress;

create policy "read own progress" on public.user_progress
  for select to authenticated
  using (auth.uid() = user_id);

create policy "insert own progress" on public.user_progress
  for insert to authenticated
  with check (auth.uid() = user_id);

create policy "update own progress" on public.user_progress
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- الصلاحيات: المسجّل بس، والأنون ممنوع تمامًا
revoke all on public.user_progress from anon;
grant select, insert, update on public.user_progress to authenticated;
```

بعد ما تشغّل الـSQL، اتأكد من Table Editor إن الجدول موجود، ومن Authentication ← Policies إن التلات سياسات ظاهرين.

### 2) روابط الإيميل (URL Configuration)

Authentication ← URL Configuration:

- **Site URL**: `https://volt-hub-tau.vercel.app`
- **Redirect URLs**: ضيف `https://volt-hub-tau.vercel.app/**`، ولو بتجرّب محلي ضيف `http://localhost:8909/**` كمان.

من غير الخطوة دي، لينك تأكيد الحساب ولينك الباسورد الجديد هيروحوا على `localhost:3000` ومش هيشتغلوا.

### 3) تأكيد الإيميل

المشروع دلوقتي فيه **Confirm email = ON**، يعني أي حساب جديد لازم يضغط اللينك اللي في الرسالة قبل ما يقدر يدخل. الكود بيقول للمستخدم كده بالعربي لو حاول يدخل قبل التأكيد.

لو عايز الحساب يشتغل على طول من غير رسالة تأكيد: Authentication ← Sign In / Providers ← Email ← اقفل **Confirm email**. (الأأمن تسيبه ON.)

### 4) SMTP (مهم لو الموقع هيتستخدم بجد)

سوبابيز بيبعت رسايل التأكيد والباسورد من سيرفر تجريبي، وده محدود بعدد رسايل قليل في الساعة. لو الرسايل بقت بتتأخر أو مش بتوصل: Authentication ← Emails ← SMTP Settings ← حط SMTP بتاعك (Resend أو Gmail أو أي مزوّد).

### 5) الدخول بجوجل و GitHub وفيسبوك

الأزرار التلاتة ظاهرة في صفحة الحساب تحت فورم الإيميل على طول. لو المزوّد مش متفعّل في سوبابيز، المستخدم بيشوف رسالة عربي واضحة («لسه مش متفعّل على السيرفر») بدل ما يتنقل لصفحة خطأ.

كل مزوّد محتاج تطبيق OAuth عند المزوّد نفسه، وبعدها تحط الـClient ID والـSecret في سوبابيز. **Callback URL** اللي بتحطه عند المزوّد هو نفسه للتلاتة:

```
https://imogigcsqdmzmaizbejq.supabase.co/auth/v1/callback
```

وبعدها في سوبابيز: Authentication ← Sign In / Providers ← اختار المزوّد ← فعّله ← الصق Client ID و Client Secret ← Save.

- **جوجل:** Google Cloud Console ← APIs & Services ← Credentials ← Create credentials ← OAuth client ID ← نوع Web application ← Authorized redirect URIs = الـCallback اللي فوق. لازم تعمل Consent screen (External)، ولو التطبيق لسه في وضع Testing ضيف إيميلك في Test users، وإلا الدخول هيتقفل.
- **GitHub:** GitHub ← Settings ← Developer settings ← OAuth Apps ← New OAuth App ← Authorization callback URL = الـCallback.
- **فيسبوك:** developers.facebook.com ← Create App ← نوع Consumer ← Add product «Facebook Login» ← Settings ← Valid OAuth Redirect URIs = الـCallback. ولازم التطبيق يكون Live، وإلا الدخول هيشتغل معاك انت بس.

الـSite URL والـRedirect URLs اللي في الخطوة ٢ هي اللي المزوّد بيرجع عليها بعد الدخول، فمتغيرهاش.

## اللي بيتزامن

| المفتاح | إيه ده |
| --- | --- |
| `volthub.roadmaps.progress.v1` | علامات الخطوات |
| `volthub.roadmaps.dates.v1` | تواريخ الإنجاز |
| `volthub.roadmaps.challenges.v1` | تحديات ٧ أيام |
| `volthub.roadmaps.exams.v1` | الامتحانات |
| `volthub.roadmaps.favorites.v1` | المفضلة |
| `volthub.roadmaps.notes.v1` | الملاحظات |
| `volthub.roadmaps.recent.v1` | آخر اللي اتفتح |
| `volthub.plan.v1` | خطة الشهور |
| `volthub.activity.v1` | سجل النشاط |
| `volthub.tools.cat.v1` | تصنيفات الأدوات |

مش بيتزامن: `volthub.ai.settings.v1` (مفتاح Gemini).

## إزاي تجرب

1. افتح `https://volt-hub-tau.vercel.app/#/account`.
2. «حساب جديد» ← إيميل حقيقي ← باسورد ٦ حروف أو أكتر.
3. بص على الإيميل، اضغط لينك التأكيد، هتلاقي نفسك داخل على `#/account` ومكتوب إن إيميلك اتأكد.
4. علّم خطوتين في أي مسار، وبعد شوية اضغط «زامن دلوقتي».
5. افتح الموقع من متصفح تاني، سجّل دخول بنفس الحساب، التقدم هينزل لوحده.
6. «تسجيل خروج» ← التقدم بيفضل على الجهاز. «رستر التطبيق» ← يمسح كل حاجة ويرجّع من الأول.

## لو ظهر خطأ

| الرسالة | السبب والحل |
| --- | --- |
| «جدول user_progress لسه مش موجود» | الـSQL في الخطوة ١ ما اتشغّلش. |
| «السيرفر رفض القراءة» | الصلاحيات (GRANT) أو سياسات الـRLS ناقصة. |
| «لازم تفعّل إيميلك الأول» | Confirm email شغال، افتح رسالة التأكيد. |
| «الإيميل أو الباسورد غلط» | بيانات الدخول نفسها. |
| «بعتنالك رسائل كتير» | حد رسايل سوبابيز، استنى دقيقة أو ظبط SMTP. |
