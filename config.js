// The Apps Script web app that stores everything in Google Sheets / Drive.
window.CP_API_URL = 'https://script.google.com/macros/s/AKfycbwgT_Dyf3GXYkgv9atve0YlhSEu0B-Oz5N5Lk4KyQeRZs1-Ku6ZmeTxt34_ISCeNqB6/exec';
// 29.12.2026: people who work in the new app land there from every old link, bookmark and icon. Add a name = that person too. [] = off.
window.CP_NEW = ['ran'];
(function () {
  try {
    var p = location.pathname, m = /^\/(app\/(index|calendar)\.html|app\/|inventory\.html|order2\.html|order\.html|order-day\.html)$/.exec(p);
    if (!m || window.top !== window.self) return;
    // "Old version" and "Bao Ying" in the new app, ?old=1 and ?store=by: the old pages stay open in this tab until one hour without use
    var now = Date.now(), old = Number(sessionStorage.getItem('cp-old')) || 0;
    if (/[?&](old=1|store=by)\b/i.test(location.search) || now - old < 36e5) { sessionStorage.setItem('cp-old', String(now)); return; }
    var me = JSON.parse(localStorage.getItem('cp-me-v1') || 'null');
    if (!me || window.CP_NEW.indexOf(String(me.name || '').trim().toLowerCase()) < 0) return;
    // numbers written on the old Count page and not sent yet: stay, so that they are not left behind
    if (p === '/inventory.html') { var d = (JSON.parse(localStorage.getItem('cp-inv-draft-v1') || '{}') || {}), s = d.state || {}; if (d.extra || Object.keys(s).some(function (k) { var v = s[k] || {}; return Object.keys(v).some(function (f) { return typeof v[f] !== 'object' && v[f] !== '' && v[f] !== false && v[f] != null; }); })) return; }
    var to = /inventory/.test(p) ? 'count' : /order/.test(p) ? 'order' : /calendar/.test(p) ? 'calendar' : '';
    if (to) localStorage.setItem('cp-one-at', JSON.stringify({ t: now, p: to, s: [] }));
    location.replace('/new/');
  } catch (e) {}
})();
