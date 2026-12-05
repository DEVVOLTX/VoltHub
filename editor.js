/* ---------- Editor ---------- */
let curLang='python';
function editor(){
  return `<div class="card"><select id="lang" onchange="curLang=this.value;setTemplate()">${Object.entries(LANGS).map(([k,v])=>`<option value="${k}" ${k===curLang?'selected':''}>${v.n}</option>`).join('')}</select>
  <div class="sym" id="sym"></div>
  <textarea class="code" id="code" spellcheck="false" autocapitalize="none" autocomplete="off"></textarea>
  <div class="row"><button class="btn" onclick="runCode()">▶ تشغيل</button><button class="btn g" onclick="saveSnippet()">💾 حفظ</button><button class="btn g" onclick="setTemplate()">قالب فاضي</button></div>
  <pre id="out" class="dim">النتيجة هتظهر هنا</pre>
  <div class="dim">JavaScript بيشتغل فورًا. Python بيشتغل بعد تحميل Pyodide (محتاج نت أول مرة). Java وC++ للكتابة بس هنا.</div></div>`;
}
function initEditor(){
  const saved=D.get('draft:'+curLang,null);
  $('#code').value=saved??LANGS[curLang].t;
  $('#code').oninput=e=>D.set('draft:'+curLang,e.target.value);
  $('#sym').innerHTML=LANGS[curLang].s.map(c=>`<button onclick="ins(this.textContent)">${esc(c)}</button>`).join('')+`<button onclick="ins('  ')">tab</button>`;
}
function setTemplate(){D.set('draft:'+curLang,LANGS[curLang].t);initEditor()}
function ins(t){const a=$('#code'),s=a.selectionStart;a.setRangeText(t,s,a.selectionEnd,'end');a.focus();a.dispatchEvent(new Event('input'))}
let pyo=null;
async function runCode(){
  const code=$('#code').value,out=$('#out');out.className='';out.textContent='';
  if(curLang==='javascript'){
    const log=[];const f=(...a)=>log.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));
    try{const r=new Function('console',code)({log:f,error:f,warn:f});out.textContent=log.join('\n')||(r!==undefined?String(r):'(تم من غير مخرجات)')}
    catch(e){out.textContent='خطأ: '+e.message}
  }else if(curLang==='python'){
    out.textContent='جاري تحميل Python...';
    try{
      if(!pyo){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';s.onload=ok;s.onerror=()=>no(new Error('مفيش نت'));document.head.appendChild(s)});pyo=await loadPyodide()}
      let buf='';pyo.setStdout({batched:s=>buf+=s+'\n'});pyo.setStderr({batched:s=>buf+=s+'\n'});
      await pyo.runPythonAsync(code);out.textContent=buf||'(تم من غير مخرجات)';
    }catch(e){out.textContent='خطأ: '+e.message}
  }else out.textContent='التشغيل هنا لـ JavaScript وPython. انسخ الكود لمترجم '+LANGS[curLang].n+' (مثلاً onecompiler.com).';
}
function saveSnippet(){
  const t=prompt('اسم المقتطف؟');if(!t)return;
  const s=D.get('snips',[]);s.unshift({id:Date.now(),t,l:curLang,c:$('#code').value});D.set('snips',s);alert('اتحفظ ✅');
}

/* ---------- Snippets ---------- */
function snippets(){
  const s=D.get('snips',[]);
  return `<div class="card"><h3>📌 مقتطفاتي</h3>${s.length?s.map(x=>`<div class="item"><div style="flex:1"><b>${esc(x.t)}</b> <span class="dim">${LANGS[x.l].n}</span></div><button class="btn g sm" onclick="openSnip(${x.id})">فتح</button><button class="btn g sm" onclick="delSnip(${x.id})">🗑</button></div>`).join(''):'<p class="dim">لسه مفيش مقتطفات. احفظ من المحرر.</p>'}</div>`;
}
function openSnip(id){const x=D.get('snips',[]).find(a=>a.id===id);curLang=x.l;D.set('draft:'+x.l,x.c);route('editor')}
function delSnip(id){if(confirm('مسح؟')){D.set('snips',D.get('snips',[]).filter(a=>a.id!==id));render()}}

/* ---------- Timer (pomodoro) ---------- */
let tm={left:25*60,run:false,mode:'focus',h:null};
function timer(){
  const m=String(Math.floor(tm.left/60)).padStart(2,'0'),s=String(tm.left%60).padStart(2,'0');
  return `<div class="card"><div class="dim" style="text-align:center">${tm.mode==='focus'?'تركيز 25 دقيقة':'راحة 5 دقائق'}</div><div class="timer" id="tmv">${m}:${s}</div>
  <div class="row"><button class="btn" onclick="tmToggle()">${tm.run?'⏸ إيقاف':'▶ ابدأ'}</button><button class="btn g" onclick="tmReset('focus')">تركيز</button><button class="btn g" onclick="tmReset('break')">راحة</button></div>
  <p class="dim" style="text-align:center">جلسات مكتملة النهارده: ${D.get('pomo:'+day(),0)}</p></div>`;
}
function tmToggle(){
  if(tm.run){clearInterval(tm.h);tm.run=false}
  else{tm.run=true;tm.h=setInterval(()=>{tm.left--;if(tm.left<=0){clearInterval(tm.h);tm.run=false;if(tm.mode==='focus')D.set('pomo:'+day(),D.get('pomo:'+day(),0)+1);try{navigator.vibrate&&navigator.vibrate([300,100,300])}catch{}alert('خلص الوقت ✅');tmReset(tm.mode==='focus'?'break':'focus');return}
    const v=$('#tmv');if(v&&view==='timer')v.textContent=String(Math.floor(tm.left/60)).padStart(2,'0')+':'+String(tm.left%60).padStart(2,'0')},1000)}
  if(view==='timer')render();
}
function tmReset(m){clearInterval(tm.h);tm={left:m==='focus'?1500:300,run:false,mode:m,h:null};if(view==='timer')render()}

