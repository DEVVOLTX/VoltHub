/* ---------- Auth (local, PBKDF2 via WebCrypto) ---------- */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
async function hash(pw,salt){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,256));
}
async function register(u,p){
  u=u.trim().toLowerCase();
  if(u.length<3)throw 'اسم المستخدم 3 حروف على الأقل';
  if(p.length<6)throw 'الباسورد 6 حروف على الأقل';
  const users=LS.get('users',{});
  if(users[u])throw 'الاسم ده موجود';
  const salt=crypto.getRandomValues(new Uint8Array(16));
  users[u]={salt:hex(salt),h:await hash(p,salt)};LS.set('users',users);
  LS.set('session',u);
}
async function login(u,p){
  u=u.trim().toLowerCase();const x=LS.get('users',{})[u];
  if(!x||await hash(p,unhex(x.salt))!==x.h)throw 'اسم المستخدم أو الباسورد غلط';
  LS.set('session',u);
}
const me=()=>LS.get('session',null);
const logout=()=>{localStorage.removeItem('session');unlocked=false;route('home')};
const dk=k=>'d:'+me()+':'+k;           // per-user data key
const D={get:(k,d)=>LS.get(dk(k),d),set:(k,v)=>LS.set(dk(k),v)};
let unlocked=false;

/* ---------- Auth view ---------- */
let authMode='login';
function authView(){
  return `<div class="top"><div class="logo" style="font-size:34px">VoltHub</div></div>
  <div class="card"><h2>${authMode==='login'?'تسجيل الدخول':'حساب جديد'}</h2>
  <p class="dim">الحسابات محلية على جهازك بس. الباسورد بيتشفر (PBKDF2) ومفيش حاجة بتتبعت لأي سيرفر.</p>
  <input id="u" placeholder="اسم المستخدم" autocomplete="username" autocapitalize="none">
  <input id="p" type="password" placeholder="الباسورد" autocomplete="${authMode==='login'?'current-password':'new-password'}">
  <div class="msg" id="m"></div>
  <button class="btn" style="width:100%" onclick="doAuth()">${authMode==='login'?'دخول':'إنشاء حساب'}</button>
  <p class="dim" style="text-align:center;cursor:pointer" onclick="authMode=authMode==='login'?'reg':'login';render()">${authMode==='login'?'معندكش حساب؟ سجّل':'عندك حساب؟ ادخل'}</p></div>`;
}
async function doAuth(){
  try{await(authMode==='login'?login:register)($('#u').value,$('#p').value);route('home')}
  catch(e){$('#m').textContent=typeof e==='string'?e:'حصل خطأ. جرب متصفح حديث وعلى HTTPS.'}
}

