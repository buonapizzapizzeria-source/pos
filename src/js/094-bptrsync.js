
/* ===== POS · Sincronizzazione traduzioni (dizionario IT ⇄ AR) tra tutti i dispositivi ===== */
(function(){
'use strict';
if(window.__bpTrSync) return; window.__bpTrSync = true;
var KEY = 'bp_ar_extra', META = 'bp_ar_meta', ROW = 3, TOMB_MS = 90 * 86400000;
var SQL = "create table if not exists extras_config (id int primary key, data jsonb not null default '{}', updated_at timestamptz default now());\n" +
 "alter table extras_config enable row level security;\n" +
 "drop policy if exists \"extras_read\" on extras_config;\n" +
 "create policy \"extras_read\" on extras_config for select using (true);\n" +
 "drop policy if exists \"extras_tr_write\" on extras_config;\n" +
 "create policy \"extras_tr_write\" on extras_config for all to authenticated using (id = 3) with check (id = 3);\n" +
 "do $$ begin alter publication supabase_realtime add table extras_config; exception when others then null; end $$;";
var proto = Storage.prototype, nSet = proto.setItem, nRem = proto.removeItem;
var applying = false, state = 'unknown', busy = false, again = false, pushT = null;

function rd(k){ try{ return JSON.parse(localStorage.getItem(k) || '{}') || {}; }catch(e){ return {}; } }
function wr(k, v){ nSet.call(localStorage, k, JSON.stringify(v)); }
var snap = rd(KEY);

/* registra ogni modifica locale del dizionario con data/ora (anche cancellazioni) */
function track(map){
  var meta = rd(META), now = Date.now(), changed = false, k;
  for(k in map){ if(Object.prototype.hasOwnProperty.call(map, k)){
    if(snap[k] !== map[k] || !meta[k] || meta[k].del){ meta[k] = {ts: now}; changed = true; }
  } }
  for(k in snap){ if(Object.prototype.hasOwnProperty.call(snap, k) && !(k in map)){ meta[k] = {ts: now, del: 1}; changed = true; } }
  snap = Object.assign({}, map);
  try{ wr(META, meta); }catch(e){}
  if(changed) schedule(600);
}
proto.setItem = function(k, v){
  nSet.apply(this, arguments);
  if(this === localStorage && k === KEY && !applying){ try{ track(JSON.parse(v) || {}); }catch(e){} }
};
proto.removeItem = function(k){
  nRem.apply(this, arguments);
  if(this === localStorage && k === KEY && !applying){ track({}); }
};

function build(){
  var map = rd(KEY), meta = rd(META), out = {};
  Object.keys(meta).forEach(function(k){
    if(meta[k].del) out[k] = {d: 1, t: meta[k].ts};
    else if(k in map) out[k] = {a: map[k], t: meta[k].ts};
  });
  Object.keys(map).forEach(function(k){ if(!out[k]) out[k] = {a: map[k], t: 1}; });
  return out;
}
function same(a, b){
  var ka = Object.keys(a), kb = Object.keys(b);
  if(ka.length !== kb.length) return false;
  for(var i = 0; i < ka.length; i++){ var x = a[ka[i]], y = b[ka[i]]; if(!y || x.t !== y.t || !!x.d !== !!y.d || x.a !== y.a) return false; }
  return true;
}
function merge(local, remote){
  var res = {}, now = Date.now();
  Object.keys(Object.assign({}, local, remote)).forEach(function(k){
    var a = local[k], b = remote[k], w = !a ? b : !b ? a : (b.t > a.t ? b : a);
    if(w.d && now - w.t > TOMB_MS) return;
    res[k] = w;
  });
  return res;
}
function applyLocal(res){
  var map = {}, meta = {};
  Object.keys(res).forEach(function(k){ var e = res[k]; if(e.d){ meta[k] = {ts: e.t, del: 1}; } else { map[k] = e.a; meta[k] = {ts: e.t}; } });
  applying = true;
  try{
    wr(KEY, map); wr(META, meta); snap = Object.assign({}, map);
    if(window.BPAR && typeof window.BPAR.replaceExtra === 'function') window.BPAR.replaceExtra(map);
  }catch(e){ console.warn('[bp] traduzioni', e); }
  applying = false;
  try{ if(typeof renderTranslationSection === 'function') renderTranslationSection(); }catch(e){}
}

async function sync(){
  if(busy){ again = true; return; }
  if(typeof sb === 'undefined' || !sb || !navigator.onLine){ if(state !== 'on') state = 'local'; ui(); return; }
  busy = true;
  try{
    var r = await sb.from('extras_config').select('data').eq('id', ROW).maybeSingle();
    if(r.error){ state = 'off'; busy = false; ui(); return; }
    var remote = (r.data && r.data.data && r.data.data.t) || {};
    var local = build(), res = merge(local, remote);
    if(!same(res, local)) applyLocal(res);
    if(!same(res, remote)){
      var w = await sb.from('extras_config').upsert({id: ROW, data: {t: res}, updated_at: new Date().toISOString()});
      state = w.error ? 'off' : 'on';
    }else state = 'on';
  }catch(e){ state = 'off'; }
  busy = false; ui();
  if(again){ again = false; schedule(300); }
}
function schedule(ms){ clearTimeout(pushT); pushT = setTimeout(sync, ms || 500); }

/* stato visibile nel Gestore Traduzioni */
function ui(){
  var c = document.getElementById('translationsSection'); if(!c) return;
  var el = document.getElementById('bpTrSyncSt');
  if(!el){ el = document.createElement('div'); el.id = 'bpTrSyncSt'; el.style.cssText = 'margin-top:10px;padding:8px;border-radius:8px;font-size:11px;font-weight:700'; c.appendChild(el); }
  if(state === 'on'){ el.style.background = '#f0fdf4'; el.style.color = '#166534'; el.textContent = '☁️ Traduzioni sincronizzate con tutti i dispositivi'; return; }
  if(state === 'unknown' || (state === 'local' && !navigator.onLine)){ el.style.background = '#f2f4f7'; el.style.color = '#475467'; el.textContent = '⏳ Connessione...'; return; }
  el.style.background = '#fffaeb'; el.style.color = '#b54708';
  el.innerHTML = '⚠️ Traduzioni salvate solo su questo dispositivo: esegui lo script SQL su Supabase per sincronizzarle <button type="button" class="blue btn-sm" id="bpTrSql">📋 Copia SQL</button>';
  var b = document.getElementById('bpTrSql');
  if(b) b.onclick = function(){ try{ navigator.clipboard.writeText(SQL); b.textContent = '✅ Copiato'; }catch(x){ prompt('Copia ed esegui in Supabase > SQL Editor:', SQL); } };
}
var origRender = window.renderTranslationSection;
if(typeof origRender === 'function'){
  window.renderTranslationSection = function(){ var r = origRender.apply(this, arguments); ui(); return r; };
}

var iv = setInterval(function(){
  if(typeof sb !== 'undefined' && sb){
    clearInterval(iv); sync();
    try{ sb.channel('bp-translations').on('postgres_changes', {event: '*', schema: 'public', table: 'extras_config'}, function(p){
      var id = p && ((p.new && p.new.id) || (p.old && p.old.id)); if(id === undefined || id === ROW) schedule(300);
    }).subscribe(); }catch(e){}
    try{ sb.auth.onAuthStateChange(function(){ schedule(1200); }); }catch(e){}
  }
}, 1000);
document.addEventListener('visibilitychange', function(){ if(!document.hidden) schedule(300); });
window.addEventListener('online', function(){ schedule(300); });
setInterval(function(){ if(!document.hidden) sync(); }, 60000);
window.bpTrSync = {sync: sync, sql: SQL, state: function(){ return state; }};
})();
