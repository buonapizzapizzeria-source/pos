/* ===== b38.502 · كلام بالصوت في وضع العربية =====
   دوسة واحدة على الشريط 🎤، تقول كلمة، والبرنامج يعمل ويرد بالصوت (طلياني زي باقي الأصوات). السمع بلغة المايك اللي مختارها (bpVoiceLang).
   مفيش هنا أي حفظ: كل أمر بيدوس على نفس الزرار الموجود في كارت العربية (429). اللي بيغيّر حاجة (خرجت / سلّمت / ابعت المسودة) بيسأل «sì؟» الأول، ولو ما سمعش رد ما بيعملش حاجة. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpCarVoice || !W.bpCar2) return;
 var V = {st: '', tx: '', an: '', lk: null}, rec = null, tm = 0, base = W.bpCarView;
 function X(){ return W.bpCarX; }
 function L(it, ar){ return X().lang() === 'it' ? it : ar; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function n0(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9\u0600-\u06ff ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
 /* الترتيب مهم: الأخص الأول */
 var CM = [
  ['stop', /^(stop|basta|annulla|niente|lascia stare|خلاص|بس|الغي|كفايه|ولا حاجه)( .*)?$/],
  ['new', /nuovo ordine|ordine nuovo|اوردر جديد|طلب جديد/],
  ['draft', /bozza|telefonata|مسوده|المكالمه/],
  ['send', /manda|invia (in|al|l)|ابعته|ابعت (الاوردر|المسوده|للمحل)|للمحل/],
  ['way', /in arrivo|sto arrivando|messaggio|في الطريق|ف الطريق|رساله/],
  ['here', /sono (qui|sotto|arrivat)|انا تحت|انا وصلت|^وصلت$/],
  ['done', /consegnat|fatto|finito|سلمت|اتسلم|تم التسليم|وصلته|وصلتها|خلصته/],
  ['out', /\bparto\b|partit[oa]|esco|uscit[oa]|خرجت|طلعت|اتحركت|ماشي/],
  ['next', /prossim|successiv|\bdopo\b|الجاي|اللي بعد|بعدها|بعده/],
  ['call', /chiama|telefona|اتصل|كلم|رن علي/],
  ['go', /portami|naviga|mappa|strada|indicazion|وصلني|وديني|الخريطه|خريطه|مابس/],
  ['money', /resto|quanto (deve|paga|prendo)|soldi|incass|الباقي|الحساب|هاخد كام|ادفع|يدفع|كام فلوس/],
  ['eta', /quanto tempo|tempo|fra quanto|ميعاد|معاد|وقت|امتي|قد ايه/],
  ['shop', /negozio|quanti ordin|situazione|المحل|كام اوردر|كام طلب|الدنيا/],
  ['where', /dove|indirizzo|\bvia\b|عنوان|فين/],
  ['read', /leggi|ripeti|chi e|ancora|اقرا|كرر|تاني|مين/]];
 var YES = /^(si|ok|okay|va bene|confermo|certo|esatto|giusto|ايوه|ايوا|اه|تمام|نعم|صح|اكد|ماشي|اوكي|يلا)( |$)/, NO = /^(no|annulla|stop|aspetta|لا|لاه|استني|الغي)( |$)/;
 function parse(t){ var n = n0(t); if(!n) return ''; for(var i = 0; i < CM.length; i++) if(CM[i][1].test(n)) return CM[i][0]; return '?'; }
 function txt(h){ var d = D.createElement('div'); d.innerHTML = h || ''; return d.textContent.replace(/→/g, ', ').replace(/\s+/g, ' ').replace(/€/g, 'euro').trim(); }
 function scr(){ return D.getElementById('bpCarScr'); }
 function q(s){ var m = scr(); return m && m.querySelector(s); }
 function paint(){ if(!scr()) return; var b = q('.vb'); if(b){ var h = D.createElement('div'); h.innerHTML = bar(); b.parentNode.replaceChild(h.firstChild, b); } }
 function bar(){
  var on = V.st === 'l', a = V.lk; return '<div class="vb' + (on ? ' on' : V.st === 's' ? ' sp1' : '') + '">' + (a ? '<a class="vl" data-cv="lk" href="' + E(a.h) + '"' + (/^http/.test(a.h) ? ' target="_blank" rel="noopener"' : '') + '>' + a.t + '</a>' : '') +
   '<button type="button" class="vm" data-cv="mic" aria-pressed="' + on + '"><i>' + (on ? '👂' : '🎤') + '</i><span><b>' + (on ? (V.ask ? L('Rispondi', 'رد بصوتك') : L('Ti ascolto…', 'سامعك…')) : V.an ? '<bdi>' + E(V.an) + '</bdi>' : L('Tocca e parla', 'دوس واتكلم')) + '</b><small>' + (V.tx ? '«<bdi>' + E(V.tx) + '</bdi>»' : L('prossima · consegnato · chiama · portami · resto', 'الجاية · سلّمت · اتصل · وصّلني · الباقي')) + '</small></span></button></div>';
 }
 function set(o){ Object.assign(V, o); paint(); clearTimeout(tm); if(!V.st) tm = setTimeout(function(){ if(!V.st){ V.tx = V.an = ''; V.lk = null; paint(); } }, 20000); }
 /* الرد، وبعد ما الصوت يخلص (عشان المايك ما يسمعش نفسه) then */
 function answer(t, then){
  set({st: 's', an: t}); X().say(t, true); var t0 = Date.now(), sp = false; (function w(){ var s = W.speechSynthesis; if(s && (s.speaking || s.pending)) sp = true; var d = Date.now() - t0; if(d < 700 || (sp && s.speaking && d < 15000)) return setTimeout(w, 120); if(!sp && d < Math.min(2500, 400 + t.length * 20)) return setTimeout(w, 120); if(V.st === 's') set({st: ''}); if(then) then(); })();
 }
 function listen(cb, ask){
  var SR = W.SpeechRecognition || W.webkitSpeechRecognition; if(!SR){ set({st: '', an: L('La voce funziona in Chrome o nell’app 1.3', 'الصوت بيشتغل في كروم أو التطبيق 1.3')}); return; }
  try{ W.speechSynthesis && speechSynthesis.cancel(); }catch(e){} var got = '', dn = false, r = rec = new SR(), end = function(){ if(dn) return; dn = true; clearTimeout(k); if(rec === r) rec = null; if(!scr()) return; set({st: '', ask: 0}); cb(got); };
  try{ r.lang = typeof bpVoiceLang === 'function' ? bpVoiceLang() : 'it-IT'; }catch(e){ r.lang = 'it-IT'; } r.interimResults = true; r.continuous = false; r.maxAlternatives = 3; r.bpSilenceMs = 900;
  r.onresult = function(e){ var s = ''; for(var i = 0; i < e.results.length; i++) s += e.results[i][0].transcript + ' '; got = s.trim(); V.tx = got; paint(); };
  r.onerror = function(e){ if(e && /not-allowed|service/.test(e.error || '')){ dn = true; rec = null; set({st: '', ask: 0, an: L('Microfono non permesso: controlla i permessi', 'المايك مقفول: افتحه من الأذونات')}); } }; r.onend = end;
  var k = setTimeout(function(){ try{ r.stop(); }catch(e){} setTimeout(end, 1500); }, ask ? 7000 : 10000);
  V.lk = null; set({st: 'l', tx: '', an: '', ask: ask ? 1 : 0}); try{ navigator.vibrate && navigator.vibrate(15); }catch(e){} try{ r.start(); }catch(e){ end(); }
 }
 function sure(t, go){ answer(t + ' Di’ sì per confermare.', function(){ if(!scr()) return; listen(function(a){ var n = n0(a); if(YES.test(n) && !NO.test(n)) go(); else answer(n && NO.test(n) ? 'Va bene, annullato.' : 'Non ho sentito un sì: non ho fatto niente.'); }, 1); }); }
 /* اللينكات (اتصال، مابس، رسالة): بنفتحها، ولو المتصفح منعها من غير لمسة الزرار الكبير يفضل موجود */
 function link(el, t, lb){ if(!el || !el.href) return answer('Per questo ordine non posso.'); set({lk: {h: el.getAttribute('href'), t: lb}}); X().say(t, true); set({an: t}); var c2 = el.getAttribute('data-c2'); setTimeout(function(){ try{ var g = c2 ? q('.nb a[data-c2="' + c2 + '"]') : q('.vl'); if(g) g.click(); }catch(e){} }, 900); }
 /* «الزبون دفع إزاي؟» بترد عليها بصوتك برضه، ومن غير رد السؤال يفضل على الشاشة */
 function pay(nm, t0){
  var w = D.getElementById('bpPayAsk'); if(!w){ if(Date.now() - t0 < 2500) return void setTimeout(function(){ pay(nm, t0); }, 150); if(scr()) set({an: '✅ ' + nm}); return; }
  answer('Ha pagato in contanti o con carta?', function(){ if(!w.isConnected || !scr()) return; listen(function(a){ var n = n0(a), k = /cart|بطاق|كارت|فيزا/.test(n) ? 'Carta' : /contant|cash|كاش|نقد/.test(n) ? 'Contanti' : '', b = k && w.isConnected && w.querySelector('[data-m="' + k + '"]'); if(!b) return answer('Non ho capito: scegli sullo schermo, da fermo.'); b.click(); set({an: '✅ ' + nm}); }, 1); });
 }
 function run(t){
  var c = parse(t), C = W.bpCar2.state.C || {}, card = q('.fc'), oid = card && card.getAttribute('data-o'), d = oid && (C.dl || []).filter(function(x){ return String(x.o.id) === oid; })[0], o = d && d.o, nm = o ? o.customer_name || 'cliente' : '', out = o && X().stOf(o) === 'In consegna', B = card && card.getAttribute('data-d') && C.ds.filter(function(b){ return String(b.r.id) === card.getAttribute('data-d'); })[0];
  if(!c) return set({an: L('Non ho sentito niente', 'ما سمعتش حاجة')});
  if(c === 'stop') return set({an: '👌', tx: ''});
  if(c === '?') return answer('Non ho capito. Puoi dire: prossima, consegnato, chiama, portami, resto.');
  if(c === 'new'){ var nb = q('[data-c2=voice]'); return nb ? nb.click() : answer('Non puoi creare ordini da qui.'); }
  if(c === 'next'){ var x = q('[data-c2=next]'); if(!x || x.disabled) return answer(o ? 'È l’unica consegna. ' + X().nextText(d) : 'Nessuna consegna aperta.'); x.click(); var id = q('.fc').getAttribute('data-o'), z = (W.bpCar2.state.C.dl || []).filter(function(y){ return String(y.o.id) === id; })[0]; return z ? answer(X().nextText(z)) : 0; }
  if(c === 'shop' || c === 'eta'){
   if(!C.isM) return answer('Questo lo vede solo il responsabile.'); if(c === 'eta'){ var e = null; try{ e = W.__bpCdApi.eta({rows: [], parsed: {}}); }catch(y){} return answer(e ? 'Di’ al cliente: verso le ' + e.hh + '.' : 'Non riesco a calcolarlo adesso.'); }
   var P; try{ P = bpPiano.plan(); }catch(y){ return answer('Non riesco a leggere il piano.'); } var w = P.rows.filter(function(r){ return r.s === 'Nuovo'; }).length, lt = P.rows.filter(function(r){ return r.s === 'Nuovo' ? r.start < P.now - 2 : r.due < P.now; }).length; return answer(w + ' in attesa, ' + (P.rows.length - w) + ' in preparazione' + (lt ? ', ' + lt + ' in ritardo' : ', nessun ritardo') + '. Consegne aperte: ' + (C.dl || []).length + '.');
  }
  if(c === 'draft') { if(!C.ds || !C.ds.length) return answer('Nessuna bozza in attesa.'); return answer(X().draftText(B || C.ds[0])); }
  if(c === 'send'){ if(!B) return answer('Non c’è una bozza da mandare.'); if(B.lvl !== 'g') return answer('Questa bozza va controllata a mano, da fermo.'); return sure(X().draftText(B) + ' La mando in negozio?', function(){ var b = q('.fc[data-d="' + B.r.id + '"] [data-c2=send]'); if(b){ b.click(); set({an: '⏳'}); } else answer('La bozza è cambiata: non l’ho mandata.'); }); }
  if(B && c === 'read') return answer(X().draftText(B));
  if(B && c === 'call') return link(q('.nb a[href^="tel:"]'), 'Chiamo ' + (B.name || 'il cliente') + '.', '📞 ' + L('Chiama ', 'اتصل بـ ') + E(B.name || B.r.phone || ''));
  if(!o) return answer('Nessuna consegna aperta.');
  if(c === 'read') return answer(X().nextText(d)); if(c === 'where') return answer(nm + ': ' + (o.address || 'indirizzo non scritto') + '.');
  if(c === 'money'){ var r = ''; try{ r = txt(bpRestoTx(o, function(i){ return i; })); }catch(y){} var pd = ''; try{ pd = bpPayKind(o.payment_method); }catch(y){} var ok = pd === 'app'; try{ ok = ok || BP_PAID_RE.test(String(o.notes || '')); }catch(y){} return answer(ok ? nm + ' ha già pagato.' : nm + ' deve ' + (Number(bpNet(o)) || 0).toFixed(2).replace('.', ',') + ' euro, ' + (pd === 'card' ? 'con carta.' : 'in contanti. ' + r)); }
  if(c === 'call') return link(q('.nb a[href^="tel:"]'), 'Chiamo ' + nm + '.', '📞 ' + L('Chiama ', 'اتصل بـ ') + E(nm));
  if(c === 'go') return link(q('.fc a.mp'), 'Ti porto da ' + nm + '.', '🧭 ' + L('Portami da ', 'وصّلني لـ ') + E(nm));
  if(c === 'way' || c === 'here'){ var a = q('.nb a[data-c2]'); if(!a) return answer('Manca il telefono del cliente.'); if(a.getAttribute('data-c2') !== c) return answer(c === 'here' ? 'Prima devi partire.' : 'Sei già partito: puoi dire, sono qui.'); if(c === 'here' && W.bpDoor && bpDoor.can(o)){ bpDoor.open(oid); return answer('Lo chiamo.'); } if(c === 'here') return link(a, 'Preparo il messaggio per ' + nm + '.', '📩 ' + E(nm)); return sure('Segno partito per ' + nm + ' e preparo il messaggio?', function(){ link(q('.nb a[data-c2=way][data-o="' + oid + '"]'), 'Fatto.', '📩 ' + E(nm)); }); }
  if(c === 'out'){ if(out) return answer('Sei già partito per ' + nm + '.'); return sure('Segno partito per ' + nm + '?', function(){ var b = q('.fc[data-o="' + oid + '"] [data-a=out]'); if(!b) return answer('La consegna è cambiata: riprova.'); b.click(); answer('Buon viaggio.'); }); }
  if(c === 'done'){ if(!out) return answer('Non sei ancora partito per ' + nm + '.'); return sure('Segno consegnato a ' + nm + '?', function(){ var b = q('.fc[data-o="' + oid + '"] [data-c2=done]'); if(!b) return answer('La consegna è cambiata: riprova.'); b.click(); set({an: '⏳ ' + nm}); pay(nm, Date.now()); }); }
 }
 W.bpCarView = function(C){ var h = base(C); return h && h.indexOf('<nav class="nb"') > 0 ? h.replace('<nav class="nb"', bar() + '<nav class="nb"') : h; };
 D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#bpCarScr [data-cv]'); if(!b) return; e.stopPropagation(); if(b.getAttribute('data-cv') === 'lk') return void (e.isTrusted && setTimeout(function(){ set({lk: null}); }, 400)); if(rec){ try{ rec.stop(); }catch(x){} return; } listen(run); }, true);
 W.bpCarVoice = {parse: parse, run: run, st: function(){ return V; }};
})();
