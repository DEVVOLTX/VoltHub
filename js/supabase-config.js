/* VoltHub — إعدادات Supabase للمتصفح.
   الـanon key مفتاح عام بطبيعته: من الطبيعي يبان في الصفحة، وRLS بتمنعه من أي كتابة.
   املأ القيمتين من Supabase → Project Settings → API. لو سيبتهم فاضيين، الصفحة بتشتغل
   بالشهادات المدمجة في cert.js زي ما هي. */
window.VOLTHUB_SB = {
  url: 'https://imogigcsqdmzmaizbejq.supabase.co',
  anonKey: 'sb_publishable__Ydp_NMAnWieYQNoo_owaw_HNWNiWQn',
  timeoutMs: 3500
};
