/* nav.js – one top bar on every ordering page (16.12.2026).
   Home · Count · Order · Deliveries. Keeps ?store=by. Managers (Ran/Charlotte PIN on this phone) also see Check.
   Include with <script src="nav.js?v=1" defer></script>. No server call, no effect on the page's own code. */
(function(){
  if (window.__cpNav) return; window.__cpNav = 1;
  var p = location.pathname.split('/').pop() || 'index.html';
  var by = /[?&]store=by\b/i.test(location.search);
  var adm = false; try { adm = !!(localStorage.getItem('cp-mpin-ran') || localStorage.getItem('cp-mpin-charlotte')); } catch (e) {}
  var q = by ? '?store=by' : '';
  var L = [
    ['index.html', '🏠', 'Home', ['index.html', '']],
    ['inventory.html' + q, '📋', 'Count', ['inventory.html', 'grocery.html']],
    ['order2.html' + q, '🛒', 'Order', ['order2.html', 'order.html']],
    ['deliveries.html' + q, '📦', 'Deliveries', ['deliveries.html', 'mottak.html']]
  ];
  if (adm) L.push(['check.html', '🔎', 'Check', ['check.html']]);
  var css = '#cpnav{display:flex;gap:4px;align-items:center;padding:6px 8px;background:#1a1817;font:600 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}'
    + '#cpnav::-webkit-scrollbar{display:none}'
    + '#cpnav a{flex:0 0 auto;display:flex;align-items:center;gap:5px;color:#e9e4dd;text-decoration:none;padding:8px 10px;border-radius:8px;min-height:36px;box-sizing:border-box}'
    + '#cpnav a.on{background:#c3242b;color:#fff}#cpnav a:not(.on):active{background:#333}'
    + '#cpnav .by{margin-left:auto;flex:0 0 auto;background:#ffe600;color:#1a1817;border-radius:6px;padding:4px 7px;font-size:12px}'
    + '@media print{#cpnav{display:none}}';
  function go(){
    if (document.getElementById('cpnav')) return;
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    var n = document.createElement('nav'); n.id = 'cpnav'; n.setAttribute('aria-label', 'Ordering pages');
    n.innerHTML = L.map(function(x){
      var on = x[3].indexOf(p) >= 0;
      return '<a href="' + x[0] + '"' + (on ? ' class="on" aria-current="page"' : '') + '><span aria-hidden="true">' + x[1] + '</span>' + x[2] + '</a>';
    }).join('') + (by ? '<span class="by">Bao Ying</span>' : '');
    document.body.insertBefore(n, document.body.firstChild);
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
