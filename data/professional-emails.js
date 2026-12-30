/* ============================================================
   VoltHub — إيميلات مهنية (data/professional-emails.js)
   ------------------------------------------------------------
   المحتوى بس. العرض والفلترة في js/professional-emails.js.

   الشكل:
     sections[] — كل قسم: { id, title, en, icon, c, note, items[] }
       كل جملة: { w: اللي بتكتبه على السريع (غلط/عامّي)،
                  r: اللي المفروض تكتبه (مهني)،
                  ar: معناها بالعربي }
     letter     — إيميل كامل متبني من الجمل: { subject, lines[] }
                  كل سطر: { t: النص الإنجليزي، hl: الجملة اللي جوه السطر (تتلوّن) }

   الـ٣٠ جملة والخطابات هنا من كاروسيل «إيميلات مهنية» (٣٠ ديسمبر ٢٠٢٦)
   — مكتوبة من الأول لـ VoltHub، مش منقولة من أي كتاب أو موقع.
   ============================================================ */
window.VH_EMAILS = {
  sections: [
    { id: 'opening', title: 'البداية', en: 'Opening', icon: 'chat', c: '#34d399',
      note: 'أول سطرين في الإيميل بيقولوا مين بيكتب ولمين وليه. هنا بتتظبط اللهجة من غير ما تبان وقح أو سايح.',
      items: [
        { w: "Hey, how's it going?", r: 'I hope this email finds you well.', ar: 'أتمنى تكون بخير.' },
        { w: "I'm writing to say...", r: "I'm writing to ask about...", ar: 'بكتبلك أسأل عن...' },
        { w: 'Got your message.', r: 'Thank you for getting back to me.', ar: 'شكرا إنك رديت عليّ.' },
        { w: "Sorry I'm late replying", r: 'Apologies for the late reply.', ar: 'آسف على تأخير الرد.' },
        { w: 'You told me before...', r: 'As mentioned in our last call,', ar: 'زي ما قلنا في المكالمة الأخيرة،' }
      ] },

    { id: 'requests', title: 'الطلبات', en: 'Requests', icon: 'hand', c: '#60a5fa',
      note: 'الطلب المباشر بيبان أمر. الصيغة اللي هنا بتطلب نفس الحاجة بس بتسيب للطرف التاني باب يقول لأ.',
      items: [
        { w: 'I want two more days.', r: 'Would it be possible to have two more days?', ar: 'ينفع يبقى فيه يومين كمان؟' },
        { w: 'Send me the file.', r: 'Could you please send me the file?', ar: 'ممكن تبعتلي الملف؟' },
        { w: 'I need your help.', r: "I'd appreciate your help with this.", ar: 'هكون شاكر لو ساعدتني في ده.' },
        { w: 'Change the meeting time.', r: 'Could we move the meeting to Tuesday?', ar: 'ينفع نأجل الاجتماع للثلاث؟' },
        { w: 'Answer me today.', r: "I'd be grateful for a reply by the end of the day.", ar: 'هكون ممتن لو رديت قبل آخر اليوم.' }
      ] },

    { id: 'followups', title: 'المتابعة', en: 'Follow-ups', icon: 'arrow', c: '#fbbf24',
      note: 'المتابعة أخطر جزء: سطر واحد بيبان إلحاح. الفرق بين «رد عليّ» و«بطمن بس» هو الصياغة.',
      items: [
        { w: 'Did you see my email?', r: 'I wanted to follow up on my previous email.', ar: 'بحاول أتابع الإيميل اللي بعته.' },
        { w: "You didn't reply.", r: "I haven't heard back yet, so I'm checking in.", ar: 'لسه مجاليش رد، فحبيت أطمن.' },
        { w: 'Any news??', r: 'Do you have any updates on this?', ar: 'فيه أي جديد بخصوص ده؟' },
        { w: "I'm still waiting.", r: "I'm following up to see if there's any progress.", ar: 'بتواصل أشوف فيه تقدم ولا لأ.' },
        { w: 'Please reply fast.', r: 'Whenever you have a moment, an update would help.', ar: 'لما يبقى عندك وقت، أي تحديث هيفرق معايا.' }
      ] },

    { id: 'apologies', title: 'الاعتذار والمشاكل', en: 'Apologies & Problems', icon: 'heart', c: '#fb7185',
      note: 'لما تغلط أو تتأخر: اعترف بالغلطة، اشرح السبب، وحدّد ميعاد الحل. من غير الثلاثة دول الاعتذار بيبان تمثيل.',
      items: [
        { w: 'Sorry, my bad.', r: 'I sincerely apologise for the mistake.', ar: 'بعتذر بصدق عن الغلطة.' },
        { w: "I can't come.", r: "Unfortunately, I won't be able to attend.", ar: 'للأسف مش هقدر أحضر.' },
        { w: "It's late because...", r: 'The delay was caused by...', ar: 'التأخير كان بسبب...' },
        { w: "There's a problem.", r: "I'd like to flag an issue we've run into.", ar: 'عايز أنبهك لمشكلة قابلتنا.' },
        { w: "I'll fix it soon.", r: "I'll have this resolved by Monday.", ar: 'هكون خلصتها قبل الاثنين.' }
      ] },

    { id: 'sending', title: 'الإرسال والمرفقات', en: 'Sending & Attachments', icon: 'brief', c: '#22d3ee',
      note: 'لحظة ما تبعت ملف: قول إنه مرفق، وإنه إيه، وإنك مستني تأكيد وصول. الجمل دي بتوفر عليك إيميل تاني.',
      items: [
        { w: 'File is down there.', r: 'Please find the file attached.', ar: 'الملف مرفق مع الإيميل.' },
        { w: 'I attached everything.', r: "I've attached the documents you asked for.", ar: 'رفقت المستندات اللي طلبتها.' },
        { w: 'Open this link.', r: 'You can access the file through the link below.', ar: 'تقدر توصل للملف من اللينك اللي تحت.' },
        { w: "Tell me if it's broken.", r: "Please let me know if the attachment doesn't open.", ar: 'قولي لو المرفق مش بيفتح.' },
        { w: "That's it.", r: "Please confirm once you've received it.", ar: 'أكدي لما تستلمه.' }
      ] },

    { id: 'closing', title: 'الختام', en: 'Closing', icon: 'sun', c: '#a78bfa',
      note: 'آخر سطر هو اللي بيفضل في دماغ القارئ. «Bye» بتقفل الباب، والسطر المهني بيسيبه مفتوح للمرة الجاية.',
      items: [
        { w: 'Bye.', r: 'Best regards,', ar: 'مع أطيب التحيات.' },
        { w: 'Thanks a lot!!', r: 'Thank you for your time and support.', ar: 'شكرا على وقتك ودعمك.' },
        { w: 'Waiting for your reply.', r: 'I look forward to hearing from you.', ar: 'مستني ردك.' },
        { w: 'Ask me anything.', r: "Please don't hesitate to reach out with any questions.", ar: 'لو عندك أي سؤال مترددش تكلمني.' },
        { w: "That's all from me.", r: 'Thank you again, and have a great day.', ar: 'شكرا تاني، ويوم سعيد.' }
      ] }
  ],

  /* إيميل كامل من الجمل — كل سطر فيه hl = الجملة اللي جاية من الأقسام */
  letter: {
    subject: 'Report deadline — request for two extra days',
    lines: [
      { t: 'Dear Mr. Hassan,' },
      { t: 'I hope this email finds you well.', hl: 'I hope this email finds you well.' },
      { t: "I'm writing to ask whether we could move the report deadline to Thursday. We ran into a delay with the data export, and I'd like the numbers verified before sending.", hl: "I'm writing to ask" },
      { t: "Please find the current draft attached. I'd appreciate it if you could check the charts section.", hl: 'Please find the current draft attached.' },
      { t: "I'll have the final version with you by Wednesday evening. Thank you for your time and support.", hl: 'Thank you for your time and support.' },
      { t: 'Best regards,' },
      { t: 'Amr' }
    ]
  }
};
