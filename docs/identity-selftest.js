#!/usr/bin/env node
/* فحص ذاتي لكارت اللاعب — القاعدة اللي بيمسكها:
   الشيب اللي على الكارت والأرقام اللي جواه لازم يطلعوا من نفس المصدر.
   لو الكارت بيقول «تقدم الجهاز» يبقى مستحيل يعرض أرقام الحساب، والعكس.

   التشغيل:  node docs/identity-selftest.js
   بيرجع كود 1 لو أي حالة فشلت. */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var SRC = fs.readFileSync(path.join(__dirname, '..', 'js', 'identity.js'), 'utf8');

/* ---------- بيئة متصفح مصغّرة ---------- */
function makeEnv() {
  var store = {};
  var localStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem: function (k, v) { store[k] = String(v); },
    removeItem: function (k) { delete store[k]; },
    clear: function () { store = {}; }
  };
  function el() {
    return {
      style: {}, innerHTML: '', textContent: '', className: '',
      setAttribute: function () { }, getAttribute: function () { return null; },
      appendChild: function () { }, removeChild: function () { }, addEventListener: function () { },
      classList: { add: function () { }, remove: function () { } },
      querySelector: function () { return null; }, querySelectorAll: function () { return []; },
      contains: function () { return false; }, closest: function () { return null; }
    };
  }
  var document = {
    readyState: 'complete', hidden: false,
    body: el(), documentElement: el(), head: el(),
    getElementById: function () { return null; },
    createElement: function () { return el(); },
    addEventListener: function () { },
    querySelector: function () { return null; },
    querySelectorAll: function () { return []; }
  };
  var window = {
    localStorage: localStorage,
    addEventListener: function () { },
    matchMedia: function () { return { matches: false }; },
    crypto: require('crypto').webcrypto,
    document: document
  };
  window.window = window;
  return { window: window, document: document, localStorage: localStorage };
}

/* ---------- تشغيل identity.js جوه البيئة ---------- */
function load() {
  var env = makeEnv();
  var ctx = {
    window: env.window, document: env.document, localStorage: env.localStorage,
    navigator: {}, crypto: env.window.crypto,
    setInterval: function () { return 0; }, setTimeout: function () { return 0; },
    clearInterval: function () { }, clearTimeout: function () { },
    requestAnimationFrame: function () { return 0; },
    console: console, Date: Date, Math: Math, JSON: JSON, Object: Object,
    Array: Array, String: String, Number: Number, Boolean: Boolean, Uint8Array: Uint8Array,
    isNaN: isNaN, parseInt: parseInt, parseFloat: parseFloat, encodeURIComponent: encodeURIComponent
  };
  vm.runInNewContext(SRC, ctx, { filename: 'identity.js' });
  if (!ctx.window.VHIdentity) throw new Error('identity.js did not expose VHIdentity');
  return { env: env, ctx: ctx, api: ctx.window.VHIdentity };
}

/* ---------- بيانات كل حالة ---------- */
function seed(env, user, tag, data) {
  var ls = env.localStorage;
  ls.clear();
  ls.setItem('volthub.identity.v1', JSON.stringify({ deviceId: 'dev-AMR7K2', tag: 'AMR' }));
  if (tag) ls.setItem('volthub.owner.v1', tag);
  ls.setItem('volthub.xp.v1', JSON.stringify({ total: data.xp }));
  var prog = {};
  for (var i = 0; i < data.steps; i++) {
    var f = 'f' + (1 + Math.floor(i / 12));
    prog[f] = prog[f] || {};
    prog[f]['s' + i] = true;
  }
  ls.setItem('volthub.roadmaps.progress.v1', JSON.stringify(prog));
  env.window.VHAuth = {
    state: function () { return { user: user, conflict: null }; },
    isEnabled: function () { return true; },
    onChange: function () { },
    owner: function () { return tag || 'guest'; }
  };
}

var USER = { id: 'user-1', name: 'عمرو', email: 'amr@volthub.app' };
var ACC = { xp: 6590, steps: 842 };
var DEV = { xp: 1240, steps: 63 };

var CASES = [
  { name: 'زائر + بيانات جهاز', user: null, tag: 'guest', data: DEV, expect: 'device' },
  { name: 'زائر + بيانات حساب سايبة', user: null, tag: 'user-1', data: ACC, expect: 'syncing' },
  { name: 'داخل + بيانات حسابه', user: USER, tag: 'user-1', data: ACC, expect: 'account' },
  { name: 'داخل + لسه على بيانات الجهاز', user: USER, tag: 'guest', data: DEV, expect: 'syncing' },
  { name: 'داخل + مفيش وسم خالص', user: USER, tag: null, data: ACC, expect: 'account' },
  { name: 'زائر + مفيش وسم خالص', user: null, tag: null, data: DEV, expect: 'device' }
];

var LABEL = { account: 'حسابك', device: 'تقدم الجهاز', syncing: 'بيتزامن…' };
var fmt = function (v) { return String(Number(v) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

var fails = 0, passes = 0;
function check(ok, msg) {
  if (ok) { passes++; return; }
  fails++;
  console.log('  FAIL  ' + msg);
}

console.log('identity self-test — source binding\n');

CASES.forEach(function (c) {
  var t = load();
  seed(t.env, c.user, c.tag, c.data);
  var s = t.api.stats();
  var html = t.api.cardPreview({});
  var other = (c.expect === 'account') ? DEV : ACC;
  var mine = (c.expect === 'account') ? ACC : (c.expect === 'device' ? DEV : null);

  console.log('· ' + c.name);

  /* 1) المصدر نفسه */
  check(s.source === c.expect, 'source = ' + s.source + ' (متوقع ' + c.expect + ')');

  /* 2) الشيب بيقول نفس المصدر */
  check(s.sourceLabel === LABEL[c.expect], 'label = "' + s.sourceLabel + '" (متوقع "' + LABEL[c.expect] + '")');
  check(html.indexOf('vhi-src--' + c.expect) !== -1, 'chip class vhi-src--' + c.expect + ' مش موجود في الكارت');
  check(html.indexOf(LABEL[c.expect]) !== -1, 'نص الشيب "' + LABEL[c.expect] + '" مش موجود في الكارت');
  Object.keys(LABEL).forEach(function (k) {
    if (k === c.expect) return;
    check(html.indexOf(LABEL[k]) === -1, 'الكارت فيه شيب تاني ("' + LABEL[k] + '")');
  });

  /* 3) الأرقام بتاعة نفس المصدر بس */
  if (mine) {
    check(html.indexOf(fmt(mine.xp)) !== -1, 'XP ' + fmt(mine.xp) + ' مش موجود في الكارت');
    check(html.indexOf(fmt(other.xp)) === -1, 'XP بتاع المصدر التاني (' + fmt(other.xp) + ') ظاهر على الكارت');
    check(html.indexOf(fmt(other.steps)) === -1, 'خطوات المصدر التاني (' + fmt(other.steps) + ') ظاهرة على الكارت');
    check(s.xp === mine.xp, 'stats().xp = ' + s.xp + ' (متوقع ' + mine.xp + ')');
    check(s.steps === mine.steps, 'stats().steps = ' + s.steps + ' (متوقع ' + mine.steps + ')');
  } else {
    check(s.xp === 0 && s.steps === 0, 'وقت التزامن لازم مفيش أرقام — طلع xp=' + s.xp + ' steps=' + s.steps);
    check(html.indexOf(fmt(ACC.xp)) === -1 && html.indexOf(fmt(DEV.xp)) === -1,
      'وقت التزامن ظهر XP من مصدر ما');
  }

  /* 4) المستوى ما يناقضش الـXP */
  check(s.level === t.api.levelFromXP(s.xp).level,
    'المستوى ' + s.level + ' مش مطابق للـXP ' + s.xp);

  /* 5) المعرّف ثابت لنفس الصاحب */
  var again = t.api.stats().memberId;
  check(again === s.memberId, 'المعرّف اتغير بين قراءتين: ' + s.memberId + ' / ' + again);
});

/* 6) المعرّف بيتغير لما الصاحب يتغير — وثابت لما يفضل هو */
(function () {
  var a = load(); seed(a.env, USER, 'user-1', ACC);
  var b = load(); seed(b.env, USER, 'user-1', ACC);
  var g = load(); seed(g.env, null, 'guest', DEV);
  console.log('· ثبات المعرّف');
  check(a.api.stats().memberId === b.api.stats().memberId, 'نفس الحساب طلع معرّفين مختلفين');
  check(a.api.stats().memberId !== g.api.stats().memberId, 'الحساب والجهاز طلعوا نفس المعرّف');
  console.log('  حساب: ' + a.api.stats().memberId + ' · جهاز: ' + g.api.stats().memberId);
})();

/* 7) جمع الأسماء المعدودة — القواعد العربية عند 0 / 1 / 2 / 3-10 / 11+ */
(function () {
  var t = load();
  var CASES2 = [
    ['field', 'مجال', 'مجالان', 'مجالات', 'مجالًا'],
    ['step', 'خطوة', 'خطوتان', 'خطوات', 'خطوةً'],
    ['badge', 'شارة', 'شارتان', 'شارات', 'شارةً'],
    ['day', 'يوم', 'يومان', 'أيام', 'يومًا'],
    ['exam', 'اختبار', 'اختباران', 'اختبارات', 'اختبارًا']
  ];
  console.log('· جمع الأسماء المعدودة');
  CASES2.forEach(function (c) {
    var kind = c[0], one = c[1], two = c[2], few = c[3], many = c[4];
    var want = { 0: few, 1: one, 2: two, 3: few, 8: few, 11: many, 100: many };
    Object.keys(want).forEach(function (k) {
      var got = t.api.plural(Number(k), kind);
      check(got === want[k], kind + ' عند ' + k + ' = "' + got + '" (متوقع "' + want[k] + '")');
    });
    /* الرقم والنص لازم يطلعوا مع بعض من نفس الدالة */
    check(t.api.count(8, kind) === '8 ' + few, 'count(8,' + kind + ') = "' + t.api.count(8, kind) + '"');
    check(t.api.count(100, kind) === '100 ' + many, 'count(100,' + kind + ') = "' + t.api.count(100, kind) + '"');
  });

  /* 8) الشيبس والأرقام في الكارت بيستخدموا نفس القاعدة */
  var a = load(); seed(a.env, USER, 'user-1', ACC);
  var html = a.api.cardPreview({});
  var s = a.api.stats();
  check(html.indexOf(t.api.plural(s.fields, 'field')) !== -1,
    'بلاطة المجالات مش مكتوبة بالجمع الصح (العدد ' + s.fields + ')');
  check(html.indexOf(t.api.plural(s.steps, 'step')) !== -1,
    'بلاطة الخطوات مش مكتوبة بالجمع الصح (العدد ' + s.steps + ')');
  check(html.indexOf(t.api.plural(s.badgesCount, 'badge')) !== -1,
    'بلاطة الشارات مش مكتوبة بالجمع الصح (العدد ' + s.badgesCount + ')');
  check(html.indexOf(t.api.plural(s.streak, 'day')) !== -1,
    'بلاطة الستريك مش مكتوبة بالجمع الصح (العدد ' + s.streak + ')');
})();

console.log('\n' + passes + ' نجحت · ' + fails + ' فشلت');
process.exit(fails ? 1 : 0);
