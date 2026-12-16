// Stand-in for google.script.run on pages hosted outside Google.
// Each call goes to the Apps Script web app (Api.gs, doPost) and comes back as JSON.
// text/plain body = no CORS preflight, so the browser can talk to script.google.com directly.
// Shop PIN: asked once, kept on this phone; asked again if it is wrong or was changed.
(function(){
  var API = window.CP_API_URL, KEY = 'cp-pin', asking = null;
  // Read-only calls: if Google does not answer in time, try again (a request sometimes hangs).
  // 12.12b: max 3 tries, each waiting longer (base, 1.6x, 2.6x, max 90 s) – before, 6 quick tries made Google run the same work many times at once.
  var READS = {getData:1, getThumbs:1, countGetData:1, checkPin:1, checklistData:1, invGetData:1, orderGetData:1};
  // Saves that carry a send id (cid): the server gives back the first answer if it already saved, so these may be tried again too.
  var SAFE_WRITES = {invSubmit:1};
  function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function post(body, base, n){
    n = n || 0;
    if (!base || !window.AbortController) return fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:body, redirect:'follow'});
    var ac = new AbortController(), t = setTimeout(function(){ ac.abort(); }, Math.min(base * Math.pow(1.6, n), Math.max(base, 90000)));
    return fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:body, redirect:'follow', signal:ac.signal})
      .then(function(r){ return r.text().then(function(x){ clearTimeout(t); return {text:function(){ return x; }}; }); })
      .catch(function(e){ clearTimeout(t); if (n < 2) return wait(n ? 3000 : 1000).then(function(){ return post(body, base, n + 1); }); throw e; });
  }
  // 16.12.2026: logged in to the CP Ordering app (own name + own PIN, key cp-me-v1) → no shop PIN needed; the server checks the personal PIN.
  function me(){ if (window.CP_NO_PIN) return null; try { var m = JSON.parse(localStorage.getItem('cp-me-v1') || 'null'); return m && m.name && m.pin ? m : null; } catch(e) { return null; } }
  function getPin(again){
    if (window.CP_NO_PIN) return Promise.resolve('-');
    if (me() && !again) return Promise.resolve(localStorage.getItem(KEY) || '-'); // pages that need no PIN (delivery checklist: the random delivery id is the key)
    var p = again ? '' : (localStorage.getItem(KEY) || '');
    if (p) return Promise.resolve(p);
    if (!asking) asking = new Promise(function(res){
      // small PIN box on the page (window.prompt is blocked in some in-app browsers)
      var show = function(){
        var bg = document.createElement('div');
        bg.style.cssText = 'position:fixed;inset:0;background:#000a;z-index:99;display:flex;align-items:center;justify-content:center;font:17px system-ui,sans-serif';
        bg.innerHTML = '<form style="background:#fff;color:#1a1817;border-radius:14px;padding:20px;width:min(320px,90vw)">'
          + '<div style="font-weight:700;margin-bottom:10px">' + (again ? 'Wrong PIN. Try again:' : 'Shop PIN (4 digits)') + '</div>'
          + '<input inputmode="numeric" autocomplete="off" maxlength="8" style="width:100%;height:48px;font-size:24px;text-align:center;letter-spacing:6px;border:2px solid #888;border-radius:10px;box-sizing:border-box;background:#fff;color:#1a1817;-webkit-text-fill-color:#1a1817;caret-color:#c3242b;color-scheme:light">'
          + '<button style="margin-top:12px;width:100%;height:48px;border:0;border-radius:10px;background:#c3242b;color:#fff;font-weight:700;font-size:17px">OK</button></form>';
        document.body.appendChild(bg);
        var inp = bg.querySelector('input'); inp.focus();
        bg.querySelector('form').onsubmit = function(ev){
          ev.preventDefault();
          var v = inp.value.replace(/\D/g, '');
          if (!v) return;
          localStorage.setItem(KEY, v); bg.remove(); asking = null; res(v);
        };
      };
      if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
    });
    return asking;
  }
  function call(name, args, ok, fail, tries, busy){
    tries = tries || 0; busy = busy || 0;
    var safe = SAFE_WRITES[name] && args && args[0] && args[0].cid;
    getPin(tries > 0).then(function(pin){
      if (!pin) throw new Error('PIN needed. Reload the page and write the shop PIN.');
      var m = me(); return post(JSON.stringify(m ? {fn:name, args:args, pin:pin, who:m.name, ppin:m.pin} : {fn:name, args:args, pin:pin}), READS[name] ? (window.CP_READ_TIMEOUT || 10000) : (safe ? 40000 : 0));
    })
      .then(function(r){ return r.text(); })
      .then(function(t){
        var j; try { j = JSON.parse(t); } catch(e) { throw new Error('Server did not answer with data. Ask the manager to check the web app access is set to "Anyone" (Alle).'); }
        if (j.pinWrong) {
          if (me()) { localStorage.removeItem('cp-me-v1'); location.reload(); return; }   // personal PIN changed elsewhere → log in again
          localStorage.removeItem(KEY);
          if (tries < 2) { call(name, args, ok, fail, tries + 1); return; }
          throw new Error('Wrong PIN. Reload the page to try again.');
        }
        if (j.ok) { if (ok) ok(j.result); return; }
        // 12.12b: Google busy (lock / too many at once) → a safe save waits a moment and tries again (max 2 more times)
        if (safe && busy < 2 && /lock|timed out|too many|try again|Service/i.test(j.error || '')) {
          wait(3000 + busy * 4000).then(function(){ call(name, args, ok, fail, tries, busy + 1); }); return;
        }
        throw new Error(j.error || 'Server error');
      })
      .catch(function(e){
        var m = e && e.message || String(e);
        if (/Failed to fetch|NetworkError|Load failed|abort/i.test(m)) m = 'No connection to the server. Check internet and try again.';
        if (fail) fail(new Error(m)); else console.error(m);
      });
  }
  function runner(ok, fail){
    return new Proxy({}, {get: function(_, p){
      if (p === 'withSuccessHandler') return function(f){ return runner(f, fail); };
      if (p === 'withFailureHandler') return function(f){ return runner(ok, f); };
      if (p === 'withUserObject') return function(){ return runner(ok, fail); };
      return function(){ call(String(p), Array.prototype.slice.call(arguments), ok, fail); };
    }});
  }
  window.google = window.google || {};
  window.google.script = {run: runner(null, null)};
})();
