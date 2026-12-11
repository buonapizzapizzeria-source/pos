// Injected before any page script. Records: timers, DOM writes (with source stack), layout shifts, element moves.
(function(){
  var T0 = performance.now(); Error.stackTraceLimit = 30;
  var R = window.__bpm = {t0: T0, marks: {}, timers: [], writes: [], shifts: [], appVisibleAt: null, firstPaintAt: null};
  var SELF = /instrument|__puppeteer|pptr|playwright/;
  function src(all){ var out = [];
    var s = (new Error()).stack || ''; var ls = s.split('\n');
    for (var i = 1; i < ls.length; i++){
      var l = ls[i];
      if (/__bpmw|instrument|<anonymous>|eval at/.test(l)) continue;
      var m = l.match(/at (?:(\S+) \()?(?:https?:\/\/[^\/]+)?\/?([^:\s()]*):(\d+):(\d+)/);
      if (m){ var f = {fn: m[1] || '?', file: m[2] || 'index.html', line: +m[3], col: +m[4]}; if (!all) return f; out.push(f); if (out.length >= 8) break; }
    }
    return all ? out : {fn: '?', file: '?', line: 0, col: 0};
  }
  function now(){ return performance.now() - T0; }
  function desc(n){
    if (!n || n.nodeType !== 1) return n && n.parentElement ? desc(n.parentElement) + '>#text' : '?';
    var d = n.tagName.toLowerCase(); if (n.id) d += '#' + n.id;
    var c = (typeof n.className === 'string' ? n.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    if (c.length) d += '.' + c.join('.');
    return d;
  }
  // timers
  var _si = window.setInterval;
  window.setInterval = function(fn, ms){ var st = src(true), s = st[0] || {}; R.timers.push({ms: ms || 0, at: now(), fn: s.fn, file: s.file, line: s.line, stack: st}); return _si.apply(this, arguments); };
  // DOM write instrumentation (only after app becomes visible, to keep the cost low before)
  var ON = false; R.on = function(v){ ON = v; };
  function rec(kind, target){
    if (!ON) return;
    try { if (target && target.nodeType === 1 && !target.isConnected) return; } catch(e){}
    var s = src(); R.writes.push({k: kind, t: Math.round(now()), d: desc(target), fn: s.fn, file: s.file, line: s.line});
  }
  function wrapM(proto, name, kind, tgt){
    var o = proto[name]; if (typeof o !== 'function') return;
    proto[name] = function __bpmw(){ rec(kind, tgt ? tgt(this, arguments) : this); return o.apply(this, arguments); };
  }
  function wrapS(proto, name, kind, tgt){
    var d = Object.getOwnPropertyDescriptor(proto, name); if (!d || !d.set) return;
    Object.defineProperty(proto, name, {configurable: true, enumerable: d.enumerable, get: d.get, set: function __bpmw(v){ rec(kind, tgt ? tgt(this) : this); return d.set.call(this, v); }});
  }
  wrapM(Node.prototype, 'appendChild', 'append'); wrapM(Node.prototype, 'insertBefore', 'insert'); wrapM(Node.prototype, 'removeChild', 'remove'); wrapM(Node.prototype, 'replaceChild', 'replace');
  wrapM(Element.prototype, 'append', 'append'); wrapM(Element.prototype, 'prepend', 'insert'); wrapM(Element.prototype, 'before', 'insert'); wrapM(Element.prototype, 'after', 'insert');
  wrapM(Element.prototype, 'insertAdjacentHTML', 'html'); wrapM(Element.prototype, 'insertAdjacentElement', 'insert');
  wrapM(Element.prototype, 'setAttribute', 'attr'); wrapM(Element.prototype, 'removeAttribute', 'attr');
  wrapS(Element.prototype, 'innerHTML', 'html'); wrapS(Element.prototype, 'outerHTML', 'html'); wrapS(Element.prototype, 'className', 'class');
  wrapS(Node.prototype, 'textContent', 'text'); wrapS(HTMLElement.prototype, 'innerText', 'text');
  ['add', 'remove', 'toggle', 'replace'].forEach(function(n){
    var o = DOMTokenList.prototype[n];
    DOMTokenList.prototype[n] = function __bpmw(){
      // ignore no-op class changes (they do not restyle)
      if (ON){ var a = arguments[0]; var has = this.contains(a); var noop = (n === 'add' && has) || (n === 'remove' && !has) || (n === 'toggle' && arguments.length > 1 && !!arguments[1] === has);
        if (!noop) rec('class', this.__el || null); }
      return o.apply(this, arguments);
    };
  });
  var _cl = Object.getOwnPropertyDescriptor(Element.prototype, 'classList');
  Object.defineProperty(Element.prototype, 'classList', {configurable: true, get: function(){ var l = _cl.get.call(this); try { l.__el = this; } catch(e){} return l; }});
  var _st = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'style');
  var styleOwner = new WeakMap();
  Object.defineProperty(HTMLElement.prototype, 'style', {configurable: true, get: function(){ var s = _st.get.call(this); styleOwner.set(s, this); return s; }, set: _st.set});
  var CP = CSSStyleDeclaration.prototype;
  Object.getOwnPropertyNames(CP).forEach(function(p){
    var d = Object.getOwnPropertyDescriptor(CP, p); if (!d || !d.set || p === 'parentRule') return;
    Object.defineProperty(CP, p, {configurable: true, enumerable: d.enumerable, get: d.get, set: function __bpmw(v){ if (ON && String(d.get.call(this)) !== String(v)) rec('style:' + p, styleOwner.get(this)); return d.set.call(this, v); }});
  });
  var _sp = CP.setProperty; CP.setProperty = function __bpmw(p, v, pr){ if (ON && this.getPropertyValue(p) !== String(v)) rec('style:' + p, styleOwner.get(this) || document.documentElement); return _sp.apply(this, arguments); };
  // layout shifts
  try {
    new PerformanceObserver(function(l){ l.getEntries().forEach(function(e){ if (e.hadRecentInput) return;
      R.shifts.push({t: Math.round(e.startTime - T0), v: e.value, src: (e.sources || []).slice(0, 4).map(function(s){ return desc(s.node); })}); }); }).observe({type: 'layout-shift', buffered: true});
  } catch(e){}
  try { new PerformanceObserver(function(l){ l.getEntries().forEach(function(e){ R.marks[e.name] = Math.round(e.startTime - T0); }); }).observe({type: 'paint', buffered: true}); } catch(e){}
  document.addEventListener('DOMContentLoaded', function(){ R.marks.dcl = Math.round(now()); });
  window.addEventListener('load', function(){ R.marks.load = Math.round(now()); });
  function curtainGone(){ var h = document.documentElement; if (!h.classList.contains('bp-curtain')) return true; try { var c = getComputedStyle(h, '::before'); return c.visibility === 'hidden' || +c.opacity === 0; } catch(e){ return false; } }
  // app visible watcher
  (function poll(){
    var a = document.getElementById('app');
    if (a && !a.classList.contains('hidden') && R.appVisibleAt === null) R.appVisibleAt = Math.round(now());
    if (a && !a.classList.contains('hidden') && curtainGone()){ R.revealAt = Math.round(now()); requestAnimationFrame(function(){ requestAnimationFrame(function(){ R.firstPaintAt = Math.round(now()); ON = true; startGeo(); }); }); return; }
    requestAnimationFrame(poll);
  })();
  // geometry tracking of visible interactive/structural elements
  var geo = R.geo = {frames: 0, moves: {}};
  function key(e){ return desc(e) + (e.id ? '' : '@' + (e.textContent || '').trim().slice(0, 18)); }
  function snap(){
    var out = new Map(), vw = innerWidth, vh = innerHeight;
    document.querySelectorAll('button, header, nav, input, select, textarea, [role=button], .tab, .chip, [id]').forEach(function(e){
      var r = e.getBoundingClientRect(); if (!r.width || !r.height) { out.set(e, null); return; }
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) { out.set(e, null); return; }
      var cs = getComputedStyle(e);
      out.set(e, [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), cs.backgroundColor, cs.color, cs.fontSize, cs.visibility, cs.opacity].join('|'));
    });
    return out;
  }
  var prev = null, stopAt = 0;
  function startGeo(){ prev = snap(); stopAt = now() + (window.__BPM_WINDOW || 8000); R.geo.base = prev.size; requestAnimationFrame(step); }
  function step(){
    var cur = snap(), t = Math.round(now()); geo.frames++; var ch0 = 0;
    cur.forEach(function(v, e){
      var p = prev.has(e) ? prev.get(e) : undefined;
      if (p === undefined){ if (v) { var k = key(e); (geo.moves[k] = geo.moves[k] || {n: 0, appear: 0, ts: []}).appear++; geo.moves[k].ts.push(t); } return; }
      if (p !== v){ var k2 = key(e); var m = geo.moves[k2] = geo.moves[k2] || {n: 0, appear: 0, ts: [], kinds: {}};
        m.n++; if (m.ts.length < 12) m.ts.push(t);
        m.kinds = m.kinds || {};
        var a = (p || '').split('|'), b = (v || '').split('|');
        var kind = !p ? 'show' : !v ? 'hide' : (a[0] !== b[0] || a[1] !== b[1]) ? 'move' : (a[2] !== b[2] || a[3] !== b[3]) ? 'resize' : 'paint';
        m.kinds[kind] = (m.kinds[kind] || 0) + 1; ch0++; }
    });
    if (ch0) (geo.cf = geo.cf || []).push([t, ch0]);
    prev = cur;
    if (now() < stopAt) requestAnimationFrame(step); else R.geoDone = true;
  }
})();
