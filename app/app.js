/* app.js – the shared shell for every China Palace ordering page (16.12.2026).
   Menu (phone: bottom tabs, computer: left menu), personal login (name + own PIN, once per device),
   store CP / BY for managers, and one way to talk to the Google back end.
   A page includes:  <link rel="stylesheet" href="app.css"> <script src="../config.js"></script> <script src="app.js"></script>
   and defines  CP.page({id:'today', title:'Today', run: function(me){ ... }})  */
(function(){
  var API = window.CP_API_URL, ME_KEY = 'cp-me-v1';
  var ADM = ['ran','charlotte'], BAR = ['iacob','mladen'];
  var norm = function(s){ return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').trim().toLowerCase(); };
  var esc = function(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); };
  var me = null; try { me = JSON.parse(localStorage.getItem(ME_KEY)||'null'); } catch(e){}
  /* 17.12 roles: only Ran, Charlotte, Wandee, Iacob, Mladen, Magda order (server checks it too). Others: no Order tab, History instead. */
  var ACC_KEY = 'cp-acc-v1', acc = null; try { acc = JSON.parse(localStorage.getItem(ACC_KEY)||'null'); if (acc && me && acc.name && norm(acc.name)!==norm(me.name)) acc = null; } catch(e){}
  var canOrder = function(){ return !acc || acc.canOrder !== false; };
  var BY = /[?&]store=by\b/i.test(location.search);
  var I = {
    hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
    today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    count:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3M9 11h6M9 15h4"/></svg>',
    order:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/></svg>',
    recv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 18h2"/></svg>',
    gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    arch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/></svg>'
  };
  var q = BY ? '?store=by' : '';   // absolute paths: the same menu works on /app/ pages and on the pages in the site root
  var NAV = [
    {id:'today', label:'Today', href:'/app/index.html'+q, icon:I.today},
    {id:'count', label:'Count', href:'/inventory.html'+q, icon:I.count},
    {id:'order', label:'Order', href:'/order2.html'+q, icon:I.order},
    {id:'recv',  label:'Receive', href:'/app/deliveries.html'+q, icon:I.recv},
    {id:'cal',   label:'Calendar', href:'/app/calendar.html'+q, icon:I.cal},   /* 16.12.2026 delivery calendar */
    {id:'settings', label:'Settings', href:'/app/settings.html'+q, icon:I.gear}   // 16.12: My PIN / account for everyone, People & PINs for Ran/Charlotte
  ];
  var CP = window.CP = {
    esc:esc, norm:norm, BY:BY,
    me:function(){ return me; },
    isAdm:function(){ return !!me && ADM.indexOf(norm(me.name))>=0; },
    isBar:function(){ return !!me && BAR.indexOf(norm(me.name))>=0; },
    /* call the Google back end: CP.api('dlvList', {days:30}).then(...) */
    api:function(fn){
      var args = Array.prototype.slice.call(arguments,1);
      var body = JSON.stringify({fn:fn, args:args, who:me&&me.name, ppin:me&&me.pin, pin:localStorage.getItem('cp-pin')||''});
      var tries = 0;
      function go(){
        var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function(){ ac.abort(); }, 45000);
        return fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:body, redirect:'follow', signal:ac&&ac.signal})
          .then(function(r){ return r.text(); })
          .then(function(x){
            if (t) clearTimeout(t);
            var j; try { j = JSON.parse(x); } catch(e){ throw new Error('The server did not answer. Try again.'); }
            if (j.pinWrong) { CP.logout(true); throw new Error('Please log in again.'); }
            if (!j.ok) throw new Error(j.error||'Server error');
            return j.result;
          }, function(e){
            if (t) clearTimeout(t);
            if (tries++ < 1) return new Promise(function(r){ setTimeout(r,1500); }).then(go);
            throw new Error('No connection. Check the internet and try again.');
          });
      }
      return go();
    },
    toast:function(m){ var t=document.getElementById('cp-toast'); if(!t)return; t.textContent=m; t.style.display='block'; clearTimeout(t._h); t._h=setTimeout(function(){t.style.display='none';},2500); },
    logout:function(silent){ try { if (me && /^t\./.test(String(me.pin||''))) fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({fn:'accLogout', args:[], who:me.name, ppin:me.pin}), keepalive:true}); if (me) localStorage.removeItem('cp-mpin-'+norm(me.name)); } catch(e){}
      localStorage.removeItem(ME_KEY); localStorage.removeItem(ACC_KEY); acc=null; me=null; if(!silent) location.reload(); else login(); },
    page:function(p){ CP._p = p; if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', start); else start(); }
  };
  function navList(){
    var co = canOrder(), L = NAV.filter(function(n){ return co || n.id!=='order'; });
    if (!co) L.splice(2, 0, {id:'hist', label:'History', href:'/app/history.html'+q, icon:I.hist});
    return L;
  }
  function navHtml(cls, badge){
    return navList().map(function(n){
      return '<a href="'+n.href+'" class="'+(n.id===CP._p.id?'on':'')+'"'+(n.id===CP._p.id?' aria-current="page"':'')+' data-nav="'+n.id+'">'+n.icon+'<span>'+n.label+'</span>'+(badge&&badge[n.id]?'<b class="dot">'+badge[n.id]+'</b>':'')+'</a>';
    }).join('');
  }
  function shell(){
    var p = CP._p, main = document.getElementById('page');
    document.title = p.title + ' · CP Ordering';
    var side = document.createElement('nav'); side.className='cp-side'; side.setAttribute('aria-label','Menu');
    var mgr = CP.isAdm();
    side.innerHTML = '<div class="brand"><span class="cp-logo">CP</span><span>China Palace<small>Ordering'+(BY?' · Bao Ying':'')+'</small></span></div>'
      + navHtml()
      + (mgr ? '<div class="sec">Manager</div><a href="/check.html">'+I.check+'<span>Data check</span></a><a href="/order.html?v=sub">'+I.arch+'<span>Stock count records</span></a>'
             + '<a href="'+(BY?location.pathname:location.pathname+'?store=by')+'"><span class="cp-store" style="margin-left:-2px">'+(BY?'CP':'BY')+'</span><span>Switch to '+(BY?'China Palace':'Bao Ying (test)')+'</span></a>' : '')
      + '<div class="foot"><div>'+esc(me.name)+'</div><button type="button" id="cp-out">Log out</button></div>';
    var top = document.createElement('header'); top.className='cp-top';
    top.innerHTML = '<span class="cp-logo">CP</span><h1>'+esc(p.title)+'</h1>'+(BY?'<span class="cp-store">BY</span>':'')+'<button class="cp-me" id="cp-me" type="button">'+esc(me.name)+' ▾</button>';
    var tabs = document.createElement('nav'); tabs.className='cp-tabs'; tabs.setAttribute('aria-label','Menu'); tabs.innerHTML = navHtml();
    var toast = document.createElement('div'); toast.className='toast'; toast.id='cp-toast';
    document.body.insertBefore(side, document.body.firstChild);
    document.body.insertBefore(top, side.nextSibling);
    document.body.appendChild(tabs); document.body.appendChild(toast);
    main.classList.add('cp-main');
    document.getElementById('cp-out').onclick = function(){ CP.logout(); };
    var menu = document.createElement('div'); menu.id='cp-menu'; menu.hidden=true;
    menu.style.cssText='position:fixed;right:10px;top:calc(60px + env(safe-area-inset-top));z-index:30;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 30px #0002;padding:6px;min-width:220px';
    menu.innerHTML = '<div class="mut small" style="padding:8px 10px">Logged in as <b>'+esc(me.name)+'</b></div>'
      + (mgr ? '<a class="btn block" style="margin-top:4px" href="'+(BY?location.pathname:location.pathname+'?store=by')+'">Switch to '+(BY?'China Palace':'Bao Ying (test)')+'</a><a class="btn block" style="margin-top:6px" href="/check.html">Data check</a>' : '')
      + (canOrder() ? '<a class="btn block" style="margin-top:6px" href="/app/history.html'+q+'">🕘 My counts (history)</a>' : '')
      + '<a class="btn block" style="margin-top:6px" href="/app/settings.html'+q+'">⚙ Settings · PIN'+(mgr?'s':'')+'</a>'
      + '<button class="btn block" style="margin-top:6px" type="button" id="cp-out2">Log out</button>';
    document.body.appendChild(menu);
    document.getElementById('cp-out2').onclick = function(){ CP.logout(); };
    document.getElementById('cp-me').onclick = function(ev){ ev.stopPropagation(); menu.hidden = !menu.hidden; };
    document.addEventListener('click', function(ev){ if (!menu.hidden && !menu.contains(ev.target)) menu.hidden = true; });
  }
  CP.badge = function(b){ document.querySelectorAll('.cp-tabs, .cp-side').forEach(function(n){ n.querySelectorAll('a[data-nav]').forEach(function(a){ var d=a.querySelector('.dot'); var v=b[a.dataset.nav]; if(v){ if(!d){d=document.createElement('b');d.className='dot';a.appendChild(d);} d.textContent=v; } else if(d) d.remove(); }); }); };
  /* 16.12: Forgot PIN – a 6-digit code is e-mailed to the address Ran/Charlotte saved for this person (Settings → People) */
  function forgot(name0){
    var w = document.getElementById('cp-login'); if (!w) return;
    var f = w.querySelector('form'), st = 1, nm = name0 || '';
    function raw(fn, a){ return fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({fn:fn, args:[a]})}).then(function(r){ return r.json(); }).then(function(j){ if (!j.ok) throw new Error(j.error||'Server error'); return j.result; }); }
    function draw(info){
      f.innerHTML = '<span class="cp-logo" style="width:44px;height:44px;font-size:16px">CP</span><h2>Forgot PIN</h2>'
        + (st===1 ? '<div class="mut small">We send a code to your e-mail.</div><label for="fg-n">Your name</label><input id="fg-n" autocomplete="username" value="'+esc(nm)+'">'
                  : '<div class="mut small">'+esc(info||'')+'</div><label for="fg-c">Code from the e-mail</label><input id="fg-c" class="pin" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••">'
                    + '<label for="fg-p">New PIN (4 digits)</label><input id="fg-p" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password" placeholder="••••">'
                    + '<label for="fg-p2">New PIN again</label><input id="fg-p2" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password" placeholder="••••">')
        + '<div class="err" id="fg-e"></div><button class="btn brand block" id="fg-b">'+(st===1?'Send code':'Save new PIN')+'</button>'
        + '<button type="button" id="fg-x" style="margin-top:12px;background:none;border:0;color:var(--mut,#6b665f);font-weight:600;font-size:15px;padding:6px 0;cursor:pointer">← Back to log in</button>';
      f.querySelector('#fg-x').onclick = function(){ w.remove(); login(); };
      var e = f.querySelector('#fg-e'), b = f.querySelector('#fg-b');
      f.onsubmit = function(ev){
        ev.preventDefault(); e.textContent='';
        if (st===1) {
          nm = f.querySelector('#fg-n').value.trim().replace(/\s+/g,' '); if (!nm) { e.textContent='Write your name.'; return; }
          b.disabled=true; b.textContent='Sending…';
          raw('accForgot', {name:nm}).then(function(r){
            if (!r.sent) { e.textContent='We have no e-mail for '+nm+'. Ask Ran or Charlotte for a new PIN.'; b.disabled=false; b.textContent='Send code'; return; }
            st=2; draw('Code sent to '+r.to+'. Check your e-mail (also spam). Valid 15 min.');
          }).catch(function(x){ e.textContent=x.message; b.disabled=false; b.textContent='Send code'; });
        } else {
          var c=f.querySelector('#fg-c').value.replace(/\D/g,''), p1=f.querySelector('#fg-p').value.replace(/\D/g,''), p2=f.querySelector('#fg-p2').value.replace(/\D/g,'');
          if (c.length!==6) { e.textContent='The code has 6 digits.'; return; }
          if (p1.length!==4) { e.textContent='The new PIN has 4 digits.'; return; }
          if (p1!==p2) { e.textContent='The two PINs are not the same.'; return; }
          b.disabled=true; b.textContent='Saving…';
          raw('accReset', {name:nm, code:c, nw:p1}).then(function(){
            me = {name:nm.charAt(0).toUpperCase()+nm.slice(1), pin:p1};
            return CP.api('invPinCheck', me.name, p1).then(function(ok){ if(!ok) throw new Error('Saved, but log in failed. Try to log in.'); localStorage.setItem(ME_KEY, JSON.stringify(me)); try{localStorage.setItem('cp-inv-who', me.name);localStorage.setItem('cp-mpin-'+norm(me.name), p1);}catch(x){} location.reload(); });
          }).catch(function(x){ me=null; e.textContent=x.message; b.disabled=false; b.textContent='Save new PIN'; });
        }
      };
      var first = f.querySelector('input'); if (first) first.focus();
    }
    draw();
  }
  function login(){
    if (document.getElementById('cp-login')) return;
    var w = document.createElement('div'); w.className='login'; w.id='cp-login';
    var last = localStorage.getItem('cp-inv-who')||'';
    w.innerHTML = '<form autocomplete="off"><span class="cp-logo" style="width:44px;height:44px;font-size:16px">CP</span><h2>China Palace · Ordering</h2><div class="mut small">Log in once on this phone or computer.</div>'
      + '<label for="lg-n">Your name</label><input id="lg-n" autocomplete="username" value="'+esc(last && last!=='*' ? last : '')+'" placeholder="e.g. Kateryna">'
      + '<label for="lg-p">Your PIN</label><input id="lg-p" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" placeholder="••••">'
      + '<div class="err" id="lg-e"></div><button class="btn brand block" id="lg-b">Log in</button>'
      + '<button type="button" class="lnk" id="lg-f" style="margin-top:12px;background:none;border:0;color:var(--brand,#c3242b);font-weight:700;font-size:15px;padding:6px 0;cursor:pointer">Forgot PIN?</button>'
      + '<div class="mut small" style="margin-top:6px">New staff: your first PIN is 8888 (or the PIN in your welcome e-mail).</div></form>';
    document.body.appendChild(w);
    w.querySelector('#lg-f').onclick = function(){ forgot(w.querySelector('#lg-n').value.trim()); };
    var n = w.querySelector('#lg-n'), pn = w.querySelector('#lg-p'), e = w.querySelector('#lg-e'), b = w.querySelector('#lg-b');
    (n.value ? pn : n).focus();
    w.querySelector('form').onsubmit = function(ev){
      ev.preventDefault();
      var name = n.value.trim().replace(/\s+/g,' '), pin = pn.value.replace(/\D/g,'');
      if (!name) { e.textContent='Write your name.'; return; }
      if (pin.length!==4) { e.textContent='The PIN has 4 digits.'; return; }
      name = name.charAt(0).toUpperCase() + name.slice(1);
      b.disabled = true; b.textContent = 'Checking…'; e.textContent='';
      me = {name:name, pin:pin};
      CP.api('invPinCheck', name, pin).then(function(ok){
        if (!ok) throw new Error('Name or PIN is wrong. Forgot it? Tap "Forgot PIN?" below.');
        localStorage.setItem(ME_KEY, JSON.stringify(me));
        try { localStorage.setItem('cp-inv-who', name); localStorage.setItem('cp-inv-who-by', name); localStorage.setItem('cp-mpin-'+norm(name), pin); } catch(x){}
        acc = null; refreshAcc(function(){ location.reload(); });
      }).catch(function(x){ me=null; b.disabled=false; b.textContent='Log in'; e.textContent = /log in again/i.test(x.message) ? 'Name or PIN is wrong.' : x.message; pn.value=''; pn.focus(); });
    };
  }
  /* 17.12: ask the server what this person may do; reload once if the menu must change */
  /* 17.12 security: the device keeps a login token (t.…) from the server, not the PIN. A device that still has the PIN swaps it once. */
  function refreshAcc(cb){
    if (!me) return;
    var plain = /^\d{4}$/.test(String(me.pin||''));
    CP.api(plain ? 'accLogin' : 'accMe').then(function(a){
      if (!a || !a.name) { if (cb) cb(); return; }
      if (a.token) { me.pin = a.token; try { localStorage.setItem(ME_KEY, JSON.stringify(me)); localStorage.setItem('cp-mpin-'+norm(me.name), a.token); localStorage.removeItem('cp-pin'); } catch(e){} }
      var before = canOrder(); acc = {name:me.name, canOrder:!!a.canOrder, role:a.role, orders:a.orders, mustChange:!!a.mustChange, t:Date.now()};
      try { localStorage.setItem(ACC_KEY, JSON.stringify(acc)); } catch(e){}
      if (cb) cb(); else if (before !== canOrder()) location.reload(); else if (acc.mustChange) pinModal();
    }).catch(function(){ if (cb) cb(); });
  }
  /* 17.12: still on the start PIN 8888 → must choose an own PIN before going on */

  /* 20.12 pin-relax: easy-PIN rule only blocks 8888, 0000, 1234, 4321, 1111…; every refusal is a big red 3-language box, boxes cleared, cursor back in box 1 */
  var PIN_MSG = {weak:"This PIN is too easy. Choose other 4 numbers, for example 4729.\nNot 1234, 0000, 8888 or 1111.\nPIN นี้ง่ายเกินไป เลือกเลข 4 ตัวอื่น เช่น 4729\nห้ามใช้ 1234, 0000, 8888 หรือเลขซ้ำ เช่น 1111\n这个 PIN 太简单。请换 4 个数字，例如 4729。\n不能用 1234、0000、8888、1111。", same:"The two PINs are not the same. Write the same 4 numbers in both boxes.\nPIN สองช่องไม่เหมือนกัน ใส่เลข 4 ตัวเดียวกันทั้งสองช่อง\n两个格子的 PIN 不一样。请输入相同的 4 个数字。", len:"The PIN must have 4 numbers.\nPIN ต้องมี 4 ตัวเลข\nPIN 要 4 个数字。", fail:"PIN not saved. Try again.\nไม่ได้บันทึก PIN ลองอีกครั้ง\nPIN 没有保存，请再试一次。"};
  function pinWeak(p){ return p==='8888' || p==='0000' || p==='1234' || p==='4321' || /^(\d)\1{3}$/.test(p); }
  function pinShowErr(box, inputs, kind, extra){
    box.style.cssText = 'display:block;border:3px solid #c2242b;background:#fdecec;color:#8a1118;font-size:18px;font-weight:700;line-height:1.45;padding:12px 14px;border-radius:10px;margin:12px 0;white-space:pre-line;text-align:left';
    box.setAttribute('role','alert'); box.textContent = PIN_MSG[kind] + (extra ? '\n(' + extra + ')' : '');
    inputs.forEach(function(i){ i.value=''; });
    try { box.scrollIntoView({block:'center'}); } catch(x){}
    if (inputs[0]) inputs[0].focus();
  }
  function pinKind(msg){ return /easy|8888|other than|guess/i.test(String(msg||'')) ? 'weak' : 'fail'; }
  function pinModal(){
    if (!me || document.getElementById('cp-login')) return;
    var w = document.createElement('div'); w.className='login'; w.id='cp-login'; w.style.zIndex='200';
    w.innerHTML = '<form autocomplete="off"><span class="cp-logo" style="width:44px;height:44px;font-size:16px">CP</span><h2>Choose your own PIN</h2>'
      + '<div class="mut small">Hi '+esc(me.name)+'! You still have the start PIN 8888. Choose your own 4 numbers, for example 4729. Not 1234, 0000, 8888 or 1111.<br>ใส่เลข 4 ตัวใหม่ของคุณเอง เช่น 4729 · 请自己选 4 个数字，例如 4729</div>'
      + '<label for="pc-1">New PIN</label><input id="pc-1" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password" placeholder="••••">'
      + '<label for="pc-2">New PIN again</label><input id="pc-2" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password" placeholder="••••">'
      + '<div class="err" id="pc-e"></div><button class="btn brand block" id="pc-b">Save my PIN</button></form>';
    document.body.appendChild(w);
    var f = w.querySelector('form'), e = w.querySelector('#pc-e'), b = w.querySelector('#pc-b');
    w.querySelector('#pc-1').focus();
    f.onsubmit = function(ev){
      ev.preventDefault(); e.textContent=''; e.style.cssText='';
      var i1 = w.querySelector('#pc-1'), i2 = w.querySelector('#pc-2');
      var p1 = i1.value.replace(/\D/g,''), p2 = i2.value.replace(/\D/g,'');
      if (p1.length!==4) { pinShowErr(e,[i1,i2],'len'); return; }
      if (p1!==p2) { pinShowErr(e,[i1,i2],'same'); return; }
      if (pinWeak(p1)) { pinShowErr(e,[i1,i2],'weak'); return; }
      b.disabled=true; b.textContent='Saving…';
      CP.api('invPinChange', {who:me.name, old:'8888', nw:p1}).then(function(){
        me.pin = p1; try { localStorage.setItem(ME_KEY, JSON.stringify(me)); } catch(x){}
        acc && (acc.mustChange = false);
        refreshAcc(function(){ w.remove(); CP.toast && CP.toast('Your new PIN is saved ✓'); });
      }).catch(function(x){ b.disabled=false; b.textContent='Save my PIN'; var k=pinKind(x&&x.message); pinShowErr(e,[w.querySelector('#pc-1'),w.querySelector('#pc-2')],k,k==='fail'?(x&&x.message):''); });
    };
  }
  CP.canOrder = canOrder; CP.acc = function(){ return acc; };
  function guard(){ if (me && CP._p && CP._p.id==='order' && !canOrder()) { location.replace('/app/history.html'+q); return true; } return false; }
  function start(){
    if (!me) { login(); return; }
    if (guard()) return;
    shell(); refreshAcc(); if (acc && acc.mustChange) pinModal();
    try { CP._p.run(me); } catch(e){ console.error(e); }
  }
  /* CP.wrap – puts the same menu around an older page that has its own header and logic
     (Count, Order, Lists as sent, Data check, goods-receiving checklist).
     o = {id, title, login:true|false, fixed:{'.foot':0,'#up':84}}  fixed = the page's own bars fixed to the
     bottom (selector: its normal distance from the bottom in px) – lifted above the phone tabs, moved right of the PC menu.
     login:false (checklist opened from WhatsApp): no login asked; the menu only shows when someone is logged in. */
  CP.wrap = function(o){
    CP._p = o;
    function go(){
      if (!me) { if (o.login !== false) login(); return; }
      if (guard()) return;
      if (acc && acc.mustChange) pinModal();
      setTimeout(function(){ refreshAcc(); }, 1500);
      var mgr = CP.isAdm();
      var side = document.createElement('nav'); side.className='cp-side'; side.setAttribute('aria-label','Menu');
      side.innerHTML = '<div class="brand"><span class="cp-logo">CP</span><span>China Palace<small>Ordering'+(BY?' · Bao Ying':'')+'</small></span></div>'
        + navHtml()
        + (mgr ? '<div class="sec">Manager</div><a href="/check.html"'+(o.id==='check'?' class="on"':'')+'>'+I.check+'<span>Data check</span></a><a href="/order.html?v=sub"'+(o.id==='arch'?' class="on"':'')+'>'+I.arch+'<span>Stock count records</span></a>'
               + '<a href="'+(BY?location.pathname:location.pathname+'?store=by')+'"><span class="cp-store" style="margin-left:-2px">'+(BY?'CP':'BY')+'</span><span>Switch to '+(BY?'China Palace':'Bao Ying (test)')+'</span></a>' : '')
        + '<div class="foot"><div>'+esc(me.name)+'</div><button type="button" id="cp-out">Log out</button></div>';
      var tabs = document.createElement('nav'); tabs.className='cp-tabs'; tabs.setAttribute('aria-label','Menu'); tabs.innerHTML = navHtml();
      document.body.insertBefore(side, document.body.firstChild);
      document.body.appendChild(tabs);
      document.body.classList.add('cp-wrapped'); if (o.dark) document.body.classList.add('cp-dark');
      document.getElementById('cp-out').onclick = function(){ CP.logout(); };
      var pb = parseFloat(getComputedStyle(document.body).paddingBottom) || 0, css = '@media (max-width:899px){body.cp-wrapped{padding-bottom:calc('+(pb+64)+'px + env(safe-area-inset-bottom))}';
      var fx = o.fixed || {};
      Object.keys(fx).forEach(function(sel){ css += 'body.cp-wrapped '+sel+'{bottom:calc('+(fx[sel]+64)+'px + env(safe-area-inset-bottom))}body.cp-kb '+sel+'{bottom:'+fx[sel]+'px}'; });
      css += '}@media (min-width:900px){' + Object.keys(fx).map(function(sel){ return 'body.cp-wrapped '+sel; }).join(',') + (Object.keys(fx).length ? '{left:var(--cp-side)}' : '') + '}';
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      /* phone: hide the tabs while the keyboard is open (typing a number), like the page hides its own bar */
      document.addEventListener('focusin', function(e){ if (e.target.matches && e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select')) document.body.classList.add('cp-kb'); });
      document.addEventListener('focusout', function(){ setTimeout(function(){ var a=document.activeElement; if (!(a && a.matches && a.matches('input,textarea,select'))) document.body.classList.remove('cp-kb'); }, 50); });
    }
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', go); else go();
  };
  if ('serviceWorker' in navigator && /^\/app\//.test(location.pathname)) window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
})();
