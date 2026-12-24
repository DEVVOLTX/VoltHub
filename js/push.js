/* ============================================================
   VoltHub — إشعارات المتصفح (Web Push) — js/push.js
   ملف مستقل: بيعرّف window.VHPush وخلاص. مفيش أي طلب صلاحية
   ولا اشتراك بيحصل لوحده — كل حاجة بتبدأ من ضغطة زرار من المستخدم.
   ============================================================ */
(function () {
  'use strict';

  /* المفتاح العام VAPID. ده مفتاح عام بطبيعته (زي الـanon key) وبيتبعت
     للمتصفح في كل اشتراك — عادي جدًا يبان في الكود.
     المفتاح الخاص بيقعد في Vercel env وبس. */
  var VAPID_PUBLIC = 'BPpa2ofJ-oNJFsb4noIka6ErB-Fqqh1IC5kVAVOV1Qf_A6lDpG6cuwZR6TU-9TbC9KoVpxlsHHS4p-RFUr9yWAo';

  var API = '/api/push-subscribe';
  var SESSION_KEY = 'volthub.auth.v1';

  function supported() {
    return !!(window.isSecureContext &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window);
  }

  /* آيفون/آيباد: الإشعارات شغالة بس لو الموقع متثبّت على الشاشة (iOS 16.4+). */
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function installed() {
    return window.navigator.standalone === true ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }

  function urlB64ToUint8Array(base64) {
    var pad = '='.repeat((4 - base64.length % 4) % 4);
    var raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  /* توكن الحساب لو المستخدم داخل، عشان الإشعار يتربط بحسابه.
     لو مش داخل، بنسجّل الجهاز كضيف — وده مسموح. */
  function accessToken() {
    try {
      var s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      return (s && typeof s.access_token === 'string') ? s.access_token : '';
    } catch (e) { return ''; }
  }

  function ready() {
    return navigator.serviceWorker.ready;
  }

  function status() {
    if (!supported()) return Promise.resolve({ supported: false, subscribed: false, permission: 'unsupported' });
    return ready().then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      return {
        supported: true,
        subscribed: !!sub,
        permission: Notification.permission
      };
    }).catch(function () {
      return { supported: true, subscribed: false, permission: Notification.permission };
    });
  }

  function post(method, payload) {
    return fetch(API, {
      method: method,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j.ok) throw new Error((j && j.error) || ('http_' + r.status));
        return j;
      });
    });
  }

  /* enable — لازم تتنادى من ضغطة زرار (click)، مش من load.
     fields: مصفوفة ids المجالات اللي المستخدم بيتابعها (اختياري). */
  function enable(fields) {
    if (!supported()) {
      return Promise.reject(new Error(isIOS() && !installed() ? 'ios_install_first' : 'unsupported'));
    }
    // طلب الصلاحية الأول قبل أي await: سفاري بيرفض الطلب لو اتأخر
    var perm = Notification.requestPermission();
    return Promise.resolve(perm).then(function (p) {
      if (p !== 'granted') throw new Error(p === 'denied' ? 'denied' : 'dismissed');
      return ready();
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        if (sub) return sub;
        return reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC)
        });
      });
    }).then(function (sub) {
      var json = sub.toJSON();
      return post('POST', {
        subscription: { endpoint: json.endpoint, keys: json.keys },
        fields: Array.isArray(fields) ? fields : [],
        access_token: accessToken()
      }).then(function () { return { ok: true, subscribed: true }; });
    });
  }

  function disable() {
    if (!supported()) return Promise.resolve({ ok: true, subscribed: false });
    return ready().then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      if (!sub) return { ok: true, subscribed: false };
      var endpoint = sub.endpoint;
      return post('DELETE', { endpoint: endpoint }).catch(function () {
        /* لو السيرفر مش لاقي الاشتراك أصلًا، بنكمل ونلغي من المتصفح */
        return {};
      }).then(function () {
        return sub.unsubscribe();
      }).then(function () { return { ok: true, subscribed: false }; });
    });
  }

  /* sync — لما المستخدم يتابع/يشيل مجال، بنحدّث قايمة المجالات على السيرفر.
     لو مش مشترك أصلًا، مفيش أي حاجة بتحصل. */
  function sync(fields) {
    return status().then(function (st) {
      if (!st.subscribed) return { ok: true, subscribed: false };
      return ready().then(function (reg) {
        return reg.pushManager.getSubscription();
      }).then(function (sub) {
        if (!sub) return { ok: true, subscribed: false };
        var json = sub.toJSON();
        return post('POST', {
          subscription: { endpoint: json.endpoint, keys: json.keys },
          fields: Array.isArray(fields) ? fields : [],
          access_token: accessToken()
        }).then(function () { return { ok: true, subscribed: true }; });
      });
    });
  }

  window.VHPush = {
    publicKey: VAPID_PUBLIC,
    supported: supported,
    needsInstall: function () { return isIOS() && !installed(); },
    status: status,
    enable: enable,
    disable: disable,
    sync: sync
  };
})();
