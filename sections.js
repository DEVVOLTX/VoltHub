/* ---------- Home ---------- */
function home(){
  const l=Object.values(LANGS)[0],all=Object.values(LANGS).flatMap(x=>x.cmd.map(c=>[x.n,c]));
  const [ln,c]=all[dailyIdx(all.length)];
  const tasks=todayTasks();
  return `<div class="card"><div class="dim">أمر النهارده · ${esc(ln)}</div><pre style="margin:8px 0 0">${esc(c)}</pre></div>
  <div class="card"><div class="row" style="justify-content:space-between"><b>مهام النهارده</b><span class="dim">${tasks.done}/${tasks.total}</span></div>
  <div style="height:8px;background:#0c1317;border-radius:8px;margin-top:8px"><div style="height:8px;width:${tasks.total?tasks.done/tasks.total*100:0}%;background:var(--ac);border-radius:8px;box-shadow:0 0 10px var(--ac)"></div></div></div>
  <div class="grid">${SECTIONS.map(s=>`<div class="tile" onclick="route('${s[0]}')"><i>${s[1]}</i>${s[2]}</div>`).join('')}</div>`;
}
function todayTasks(){
  const p=D.get('prayer:'+day(),{}),g=D.get('gym:'+day(),null);
  const done=PRAYERS.filter(x=>p[x]).length+(g&&g.length?1:0);
  return {done,total:PRAYERS.length+1};
}

/* ---------- Sections ---------- */
const back=t=>`<button class="back" onclick="route('home')">→ رجوع</button><h2 style="margin-bottom:10px">${t}</h2>`;
function secProg(){
  return back('💻 برمجة')+`<div class="grid">${Object.entries(LANGS).map(([k,v])=>`<div class="tile" onclick="curLang='${k}';route('editor')"><i class="big" style="font-style:normal;font-size:20px;color:var(--ac)">${v.n}</i><span class="dim">قالب فاضي</span></div>`).join('')}</div>
  <div class="card" style="margin-top:12px"><b>أوامر اليوم</b>${Object.values(LANGS).map(v=>`<div class="item"><span class="dim">${v.n}</span><code style="direction:ltr;font-family:'JetBrains Mono';color:var(--ice)">${esc(v.cmd[dailyIdx(v.cmd.length)])}</code></div>`).join('')}</div>`;
}
function secList(title,tips,key){
  const notes=D.get('notes:'+key,'');
  return back(title)+`<div class="card"><b>نصيحة النهارده</b><p class="ans">${esc(tips[dailyIdx(tips.length)])}</p></div>
  <div class="card"><b>كل النقاط</b>${tips.map(t=>`<div class="item">${esc(t)}</div>`).join('')}</div>
  <div class="card"><b>ملاحظاتي</b><textarea rows="5" oninput="D.set('notes:${key}',this.value)">${esc(notes)}</textarea></div>`;
}
function study(){
  const hist=D.get('qa',[]);
  return back('📚 دراسة')+`<div class="card"><b>حلّال الأسئلة (Gemini)</b>
  <p class="dim">اكتب سؤالك واتشرح خطوة بخطوة. المفتاح بتحطه في الإعدادات ومتخزن عندك بس.</p>
  <textarea id="q" rows="4" placeholder="اكتب السؤال هنا"></textarea>
  <select id="subj"><option>رياضة</option><option>فيزياء</option><option>كيمياء</option><option>أحياء</option><option>برمجة</option><option>عام</option></select>
  <button class="btn" style="width:100%" onclick="ask()">حل السؤال</button><div id="ans" class="ans" style="margin-top:10px"></div></div>
  <div class="card"><b>آخر الأسئلة</b>${hist.slice(0,8).map(h=>`<div class="item" style="display:block"><div class="dim">${esc(h.q.slice(0,80))}</div><details><summary>الحل</summary><div class="ans">${esc(h.a)}</div></details></div>`).join('')||'<p class="dim">فاضي</p>'}</div>`;
}
async function ask(){
  const key=D.get('gkey',''),q=$('#q').value.trim(),a=$('#ans');
  if(!key){a.textContent='حط مفتاح Gemini في الإعدادات الأول ⚙️';return}
  if(!q)return;a.textContent='بيفكر...';
  const model=D.get('gmodel','gemini-2.0-flash');
  try{
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
      body:JSON.stringify({systemInstruction:{parts:[{text:'أنت مدرس صبور لطالب مصري في ثانوي. المادة: '+$('#subj').value+'. اشرح الحل خطوة بخطوة بالعربي المبسط، واذكر القانون المستخدم، وفي الآخر اكتب الإجابة النهائية.'}]},contents:[{role:'user',parts:[{text:q}]}]})});
    const j=await r.json();
    if(!r.ok)throw new Error(j.error?.message||r.status);
    const t=j.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||'مفيش رد';
    a.textContent=t;const h=D.get('qa',[]);h.unshift({q,a:t});D.set('qa',h.slice(0,50));
  }catch(e){a.textContent='خطأ: '+e.message}
}
function prayer(){
  const p=D.get('prayer:'+day(),{});
  const streak=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);return PRAYERS.filter(x=>(D.get('prayer:'+d,{}))[x]).length}).reduce((a,b)=>a+b,0);
  return back('🕌 صلاة')+`<div class="card"><b>صلوات النهارده</b>${PRAYERS.map(x=>`<label class="item"><span>${x}</span><input type="checkbox" class="chk" style="width:22px;height:22px" ${p[x]?'checked':''} onchange="togPrayer('${x}',this.checked)"></label>`).join('')}</div>
  <div class="card"><b>آخر 7 أيام</b><p class="big" style="font-size:30px;color:var(--ac)">${streak}/35</p></div>
  <div class="card dim">مواعيد الصلاة بتختلف حسب مدينتك، راجعها من تطبيق الأذان عندك.</div>`;
}
function togPrayer(x,v){const p=D.get('prayer:'+day(),{});p[x]=v;D.set('prayer:'+day(),p)}
function gym(){
  const l=D.get('gym:'+day(),[]);
  return back('🏋️ تمرين')+`<div class="card"><b>سجل تمرين</b><select id="gw">${WORKOUTS.map(w=>`<option>${w}</option>`).join('')}</select>
  <input id="gn" type="number" inputmode="numeric" placeholder="العدد"><button class="btn" style="width:100%" onclick="addGym()">إضافة</button></div>
  <div class="card"><b>النهارده</b>${l.map((x,i)=>`<div class="item"><span>${esc(x.w)}: ${esc(x.n)}</span><button class="btn g sm" onclick="delGym(${i})">🗑</button></div>`).join('')||'<p class="dim">لسه</p>'}</div>`;
}
function addGym(){const n=$('#gn').value;if(!n)return;const l=D.get('gym:'+day(),[]);l.push({w:$('#gw').value,n});D.set('gym:'+day(),l);render()}
function delGym(i){const l=D.get('gym:'+day(),[]);l.splice(i,1);D.set('gym:'+day(),l);render()}

/* ---------- Personal (locked) ---------- */
function personal(){
  if(!unlocked)return back('🔒 أمور شخصية')+`<div class="card"><p>القسم ده مقفول. اكتب الباسورد بتاع حسابك.</p><input id="pp" type="password" placeholder="الباسورد"><div class="msg" id="m"></div><button class="btn" style="width:100%" onclick="unlock()">فتح</button></div>`;
  const sub=D.get('psub','boys'),items=D.get('personal:'+sub,[]);
  return back('🔓 أمور شخصية')+`<div class="row" style="margin-bottom:10px"><button class="btn ${sub==='boys'?'':'g'}" onclick="D.set('psub','boys');render()">ولاد</button><button class="btn ${sub==='girls'?'':'g'}" onclick="D.set('psub','girls');render()">بنات</button></div>
  <div class="card"><input id="pn" placeholder="اسم / عنوان"><textarea id="pt" rows="3" placeholder="ملاحظات"></textarea><button class="btn" style="width:100%" onclick="addP('${sub}')">إضافة</button></div>
  <div class="card">${items.map((x,i)=>`<div class="item"><div><b>${esc(x.n)}</b><div class="dim ans">${esc(x.t)}</div></div><button class="btn g sm" onclick="delP('${sub}',${i})">🗑</button></div>`).join('')||'<p class="dim">فاضي</p>'}</div>
  <button class="btn g" onclick="unlocked=false;route('home')">🔒 اقفل</button>`;
}
async function unlock(){
  const x=LS.get('users',{})[me()];
  if(x&&await hash($('#pp').value,unhex(x.salt))===x.h){unlocked=true;render()}else $('#m').textContent='الباسورد غلط';
}
function addP(s){const n=$('#pn').value.trim();if(!n)return;const l=D.get('personal:'+s,[]);l.unshift({n,t:$('#pt').value});D.set('personal:'+s,l);render()}
function delP(s,i){const l=D.get('personal:'+s,[]);l.splice(i,1);D.set('personal:'+s,l);render()}

/* ---------- Settings ---------- */
function settings(){
  return back('⚙️ الإعدادات')+`<div class="card"><b>مفتاح Gemini</b><p class="dim">من aistudio.google.com/apikey. بيتخزن في جهازك بس وبيتبعت لجوجل مباشرة.</p>
  <input id="gk" type="password" dir="ltr" placeholder="API key" value="${esc(D.get('gkey',''))}">
  <input id="gm" dir="ltr" placeholder="الموديل" value="${esc(D.get('gmodel','gemini-2.0-flash'))}">
  <button class="btn" onclick="D.set('gkey',$('#gk').value.trim());D.set('gmodel',$('#gm').value.trim()||'gemini-2.0-flash');alert('اتحفظ ✅')">حفظ</button></div>
  <div class="card"><button class="btn g" style="width:100%" onclick="logout()">تسجيل خروج (${esc(me())})</button></div>`;
}
