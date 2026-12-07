// Stand-in for google.script.run on pages hosted outside Google.
// Each call goes to the Apps Script web app (Api.gs, doPost) and comes back as JSON.
// text/plain body = no CORS preflight, so the browser can talk to script.google.com directly.
// Shop PIN: asked once, kept on this phone; asked again if it is wrong or was changed.
(function(){
  var API = window.CP_API_URL, KEY = 'cp-pin', asking = null;
  function getPin(again){
    var p = again ? '' : (localStorage.getItem(KEY) || '');
    if (p) return Promise.resolve(p);
    if (!asking) asking = new Promise(function(res){
      setTimeout(function(){
        var v = window.prompt(again ? 'Wrong PIN. Write the 4-digit shop PIN:' : 'Write the 4-digit shop PIN:') || '';
        v = v.replace(/\D/g, '');
        if (v) localStorage.setItem(KEY, v);
        asking = null; res(v);
      }, 0);
    });
    return asking;
  }
  function call(name, args, ok, fail, tries){
    tries = tries || 0;
    getPin(tries > 0).then(function(pin){
      if (!pin) throw new Error('PIN needed. Reload the page and write the shop PIN.');
      return fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({fn:name, args:args, pin:pin}), redirect:'follow'});
    })
      .then(function(r){ return r.text(); })
      .then(function(t){
        var j; try { j = JSON.parse(t); } catch(e) { throw new Error('Server did not answer with data. Ask the manager to check the web app access is set to "Anyone" (Alle).'); }
        if (j.pinWrong) {
          localStorage.removeItem(KEY);
          if (tries < 2) { call(name, args, ok, fail, tries + 1); return; }
          throw new Error('Wrong PIN. Reload the page to try again.');
        }
        if (j.ok) { if (ok) ok(j.result); } else { throw new Error(j.error || 'Server error'); }
      })
      .catch(function(e){
        var m = e && e.message || String(e);
        if (/Failed to fetch|NetworkError|Load failed/i.test(m)) m = 'No connection to the server. Check internet and try again.';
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
