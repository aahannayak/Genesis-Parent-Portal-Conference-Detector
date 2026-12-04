// ==UserScript==
// @name         Genesis Conference Slot Checker
// @namespace    genesis.slot.checker
// @description  Navigating bot that sweeps the Conferences list and each event page to detect slot availability.
// @match        https://parents.edison.k12.nj.us/genesis/parents*
// @grant        none
// @changelog   v5: 30 seconds per run by default, with slower polling options.
// ==/UserScript==
(() => {
  if (window.__gsc4) return; window.__gsc4 = true;
  function boot() {
    if (!document.body) { setTimeout(boot, 300); return; }
    if (window.__gscNav) window.__gscNav = false;
    var old = document.getElementById('gsc');
    if (old && !window.__gsc4built) { try { old.remove(); } catch (e) {} }
    if (document.getElementById('gsc')) return;
    window.__gsc4built = true;
    var NORE = /no available conferences have been found/i;
    function sid() { var m = location.href.match(/studentid=(\d+)/); return m ? m[1] : '3040904'; }
    function listUrl() { return location.origin + '/genesis/parents?tab1=studentdata&tab2=conferences&tab3=conferences&action=form&studentid=' + sid(); }
    function isList() { return /tab3=conferences/.test(location.href) && !/calendarEvent/.test(location.href); }
    function isUpdate() { return /tab3=update/.test(location.href); }
    function detect() {
      var t = document.body ? (document.body.innerText || '') : '';
      if (!/conference/i.test(t)) return { s: 'unknown', r: 'Not on a conference page' };
      if (NORE.test(t)) return { s: 'no', r: 'No available conferences on this event page' };
      return { s: 'yes', r: 'No-slot message is gone - possible opening!' };
    }
    function beep() {
      try {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        var c = new C();
        [0, 0.3, 0.6, 0.9].forEach(function (d, i) {
          var o = c.createOscillator(); var g = c.createGain();
          o.connect(g); g.connect(c.destination);
          o.frequency.value = i % 2 ? 880 : 660;
          o.start(c.currentTime + d); o.stop(c.currentTime + d + 0.25);
        });
        setTimeout(function () { try { c.close(); } catch (e) {} }, 1800);
      } catch (e) {}
    }
    function getOn() { try { return sessionStorage.getItem('__gsc_on') !== '0'; } catch (e) { return true; } }
    function setOn(v) { try { sessionStorage.setItem('__gsc_on', v ? '1' : '0'); } catch (e) {} }
    function getC() { try { return Number(sessionStorage.getItem('__gsc_c') || '0'); } catch (e) { return 0; } }
    function bumpC() { try { sessionStorage.setItem('__gsc_c', String(getC() + 1)); } catch (e) {} }
    var st = document.createElement('style');
    st.textContent = '#gsc{position:fixed;right:12px;bottom:12px;z-index:999999;font-family:Arial,sans-serif;background:#fff;border:2px solid #333;border-radius:10px;padding:10px;width:290px;font-size:13px;color:#111;box-shadow:0 4px 16px rgba(0,0,0,.3)}#gsc button{margin:2px 4px 0 0;padding:3px 8px;cursor:pointer}#gsc-dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;background:#999}';
    try { document.head.appendChild(st); } catch (e) {}
    var p = document.createElement('div'); p.id = 'gsc';
    p.innerHTML = '<div><span id="gsc-dot"></span><b id="gsc-s">Starting bot...</b></div><div id="gsc-r" style="margin:4px 0;color:#444"></div><div id="gsc-t" style="color:#555;font-size:12px"></div><div style="margin-top:6px">Step <select id="gsc-i"><option value="5">5s</option><option value="10">10s</option><option value="15">15s</option><option value="30" selected>30s</option><option value="60">60s</option></select> <span id="gsc-n" style="color:#555"></span></div><div style="margin-top:6px"><button id="gsc-go">Stop bot</button><button id="gsc-c">Check now</button><button id="gsc-b">Test sound</button></div><div style="margin-top:4px"><button id="gsc-list">Go to list</button> <button id="gsc-h">Hide</button></div><label style="display:block;margin-top:4px;font-size:12px"><input type="checkbox" id="gsc-a" checked> sound alert</label>';
    document.body.appendChild(p);
    function q(s) { return p.querySelector(s); }
    var timer = null; var last = '';
    function render(x) {
      var dot = q('#gsc-dot');
      q('#gsc-r').textContent = x.r;
      q('#gsc-t').textContent = 'Last ' + new Date().toLocaleTimeString() + ' | cycles ' + getC();
      if (x.s === 'yes') {
        dot.style.background = '#0a0';
        var e = q('#gsc-s'); e.textContent = 'SLOTS AVAILABLE - book now!'; e.style.color = '#0a0';
        try { document.title = 'SLOTS AVAILABLE'; } catch (e2) {}
        if (last !== 'yes') {
          try { if (q('#gsc-a').checked) beep(); } catch (e3) {}
          try {
            if ('Notification' in window) {
              if (Notification.permission === 'granted') new Notification('Slot AVAILABLE!', { body: x.r });
              else if (Notification.permission !== 'denied') Notification.requestPermission();
            }
          } catch (e4) {}
        }
      } else if (x.s === 'no') {
        dot.style.background = '#c00';
        var n = q('#gsc-s'); n.textContent = 'No slots yet - bot running'; n.style.color = '#c00';
        try { document.title = 'No slots - Conferences'; } catch (e5) {}
      } else { dot.style.background = '#999'; q('#gsc-s').textContent = 'Bot working...'; }
      last = x.s;
    }
    function getDelay() { try { return Number(q('#gsc-i').value) || 30; } catch (e) { return 30; } }
    function sched(fn) {
      if (timer) clearTimeout(timer);
      var d = getDelay(); var r = d;
      try { q('#gsc-n').textContent = ' next in ' + d + 's'; } catch (e) {}
      var iv = setInterval(function () {
        r--;
        if (r <= 0) clearInterval(iv);
        try { q('#gsc-n').textContent = ' next in ' + Math.max(r, 0) + 's'; } catch (e) {}
      }, 1000);
      timer = setTimeout(function () { clearInterval(iv); if (getOn()) fn(); }, d * 1000);
    }
    function goList() { location.href = listUrl(); }
    function goNext() {
      var ls = Array.prototype.slice.call(document.querySelectorAll('a[href*="calendarEvent"]'));
      if (!ls.length) { sched(function () { location.reload(); }); return; }
      var idx = 0;
      try { idx = Number(sessionStorage.getItem('__gsc_i') || '0') || 0; } catch (e) {}
      var a = ls[idx % ls.length];
      try { sessionStorage.setItem('__gsc_i', String((idx + 1) % ls.length)); } catch (e) {}
      bumpC();
      try { a.click(); } catch (e) {}
      setTimeout(function () { try { location.href = a.href; } catch (e) {} }, 1500);
    }
    function run() {
      try { q('#gsc-go').textContent = getOn() ? 'Stop bot' : 'Start bot'; } catch (e) {}
      if (!getOn()) { try { q('#gsc-n').textContent = ' paused'; } catch (e) {} return; }
      if (isUpdate()) {
        var r = detect();
        if (r.s === 'yes') { render(r); setOn(false); try { q('#gsc-go').textContent = 'Start bot'; q('#gsc-n').textContent = ' FOUND - stopped'; } catch (e) {} return; }
        render({ s: 'no', r: r.r + ' - back to list...' });
        sched(goList);
      } else if (isList()) {
        var ls = document.querySelectorAll('a[href*="calendarEvent"]');
        render({ s: 'no', r: 'List: ' + ls.length + ' event(s). Opening schedule page...' });
        sched(goNext);
      } else {
        render({ s: 'unknown', r: 'Going to Conferences list...' });
        sched(goList);
      }
    }
    q('#gsc-go').onclick = function () { var on = !getOn(); setOn(on); try { q('#gsc-go').textContent = on ? 'Stop bot' : 'Start bot'; } catch (e) {} if (on) run(); else if (timer) clearTimeout(timer); };
    q('#gsc-c').onclick = function () { render(detect()); };
    q('#gsc-b').onclick = beep;
    q('#gsc-list').onclick = function () { setOn(true); goList(); };
    q('#gsc-h').onclick = function () { p.style.display = 'none'; setOn(false); if (timer) clearTimeout(timer); };
    q('#gsc-i').onchange = function () { if (getOn()) run(); };
    run();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();