// The Apps Script web app that stores everything in Google Sheets / Drive.
window.CP_API_URL = 'https://script.google.com/macros/s/AKfycbwgT_Dyf3GXYkgv9atve0YlhSEu0B-Oz5N5Lk4KyQeRZs1-Ku6ZmeTxt34_ISCeNqB6/exec';
// 29.12.2026 (Ran): China Palace and Ying Ying use only the new app. Every old link, bookmark and icon opens the matching new page.
// ONE STEP BACK: change true to false in the next line. The old pages then open again for everybody.
window.CP_NEW = true;
// 29.12.2026 (Ran): Bao Ying too. ONE STEP BACK for Bao Ying alone: change true to false here, then Jian and Magda get their old pages again.
window.CP_NEW_BY = true;
// 29.12.2026 (Ran): the kinds of box for prepped food in Count: [key, English, 中文, word in the note, picture: crate | tub | flat | long | other, second line English, second line 中文].
// Names can be changed here; keep the key. Culina box = Culinakassen Ara 25 l, white, 53 x 40 x 14 cm, with lid (9550030).
// 30.12.2026: names and pictures after Ran's photos of the basement freezer (big white crates marked Gilde, square clear tubs, long clear boxes with a flat lid).
window.CP_BOX = {
  meat: [['n', 'Big crate', '大箱', 'Gilde crate', 'crate', 'Gilde', 'Gilde'], ['s', 'Tub', '方盒', 'square tub', 'tub', 'Square', '透明'], ['m', 'Flat box', '扁箱', 'Culina box', 'flat', 'Culina 25 L', 'Culina 25 L'], ['c', 'Long box', '长盒', 'long clear box', 'long', 'Clear 5–6 L', '透明 5–6 L'], ['o', 'Other', '其他', 'other', 'other']],
  rest: [['c', 'Long box', '长盒', 'long clear box', 'long', 'Clear 5–6 L', '透明 5–6 L'], ['n', 'Big crate', '大箱', 'Gilde crate', 'crate', 'Gilde', 'Gilde'], ['o', 'Other', '其他', 'other', 'other']]
};
(function () {
  function run() {
  try {
    if (!window.CP_NEW || window.top !== window.self) return;
    var q = /^\/mottak\.html$/.test(location.pathname) && !/[?&]old=1\b/.test(location.search) && /[?&]d=([\w-]+)/.exec(location.search);
    if (q) { location.replace('/new/?d=' + q[1]); return; }                           // checklist links from WhatsApp: China Palace and Bao Ying, no login
    var m = /^\/(?:(app)\/(index|calendar|deliveries|history|settings)(?:\.html)?|(app)\/|(inventory|order2|order-day|order|check|count)(?:\.html)?)$/.exec(location.pathname);
    if (!m) return;
    var by = /[?&]store=by\b/i.test(location.search);                                  // Bao Ying: same app, own data
    if (/[?&]old=1\b/.test(location.search)) return;                                   // ?old=1 = look at this one old page. 01.01.2027: the next page is the new app again (before, the whole tab stayed old for an hour)
    var now = Date.now();
    var J = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
    var me = J('cp-me-v1'), acc = J('cp-acc-v1'), n = String(me && me.name || '').trim().toLowerCase(), o = acc && String(acc.name || '').trim().toLowerCase() === n && acc.orders || [];
    if (n === 'ran test') return;                                                     // the login for checks
    by = by || ['jian', 'jian zhang', 'magda'].indexOf(n) >= 0 || o.length && o.every(function (x) { return /^by$/i.test(x); });
    if (by && !window.CP_NEW_BY) return;
    if (by) localStorage.setItem('cp-store', JSON.stringify({ s: 'by', who: '', t: now })); else localStorage.removeItem('cp-store');
    var at = { t: now, p: ({ calendar: 'calendar', deliveries: 'receive', history: 'count', settings: 'me', inventory: 'count', order2: 'order', 'order-day': 'order', order: 'count', check: 'me/odd', count: 'count' })[m[2] || m[4]] || 'today', s: [] };
    if (m[2] === 'history' || m[4] === 'order') at.ct = 'rec';                          // Stock count records
    localStorage.setItem('cp-one-at', JSON.stringify(at));
    location.replace('/new/');
  } catch (e) {}
  }
  run();
  window.addEventListener('pageshow', function (e) { if (e.persisted) run(); });      // Back to an old page the browser kept: also the new app
})();
