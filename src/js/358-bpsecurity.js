/* b38.246 · الخزنة ← «🛡️ الأمان»: إشعارات الأمان لموبايل المالك + تحقق بخطوتين (TOTP) عند فتح الخزنة. الفرض في القاعدة: sql/security_01.sql */
(function(){
 function h(tag, cls, text){ var x = document.createElement(tag); if(cls) x.className = cls; if(text != null) x.textContent = text; return x; }
 function btn(cls, text, fn){ var b = h('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
 function rpc(n, a){ return Promise.resolve(sb.rpc(n, a || {})).then(function(r){ if(r.error) throw r.error; return r.data; }); }
 function mfa(p){ return Promise.resolve(p).then(function(r){ if(r.error) throw r.error; return r.data; }); }
 function codeInput(){ var i = h('input'); i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = 6; i.autocomplete = 'one-time-code'; i.placeholder = 'كود 6 أرقام'; i.style.textAlign = 'center'; i.style.direction = 'ltr'; return i; }
 function factors(){ return mfa(sb.auth.mfa.listFactors()).then(function(d){ return (d && d.all) || []; }); }
 function endpoint(){
  if(!('serviceWorker' in navigator)) return Promise.resolve(null);
  return navigator.serviceWorker.getRegistration().then(function(r){ return r && r.pushManager ? r.pushManager.getSubscription() : null; }).then(function(s){ return s ? s.endpoint : null; }).catch(function(){ return null; });
 }

 /* عند فتح الخزنة: القاعدة طلبت الكود */
 window.bpSecMfa = function(box, done){
  var inp = codeInput(), err = h('div', 'err'), busy = false;
  var ok = btn('btn', 'تأكيد', function(){
   var code = inp.value.trim(); if(busy || !/^\d{6}$/.test(code)){ err.textContent = 'اكتب الـ6 أرقام'; return; }
   busy = true; err.textContent = '…';
   factors().then(function(all){
    var f = all.filter(function(x){ return x.status === 'verified' && x.factor_type === 'totp'; })[0];
    if(!f) throw new Error('nofactor');
    return mfa(sb.auth.mfa.challengeAndVerify({factorId: f.id, code: code}));
   }).then(function(){ done(); }, function(){ busy = false; inp.value = ''; err.textContent = 'الكود غلط أو انتهى، جرّب الكود الجديد'; });
  });
  inp.onkeydown = function(e){ if(e.key === 'Enter') ok.click(); };
  box.textContent = '';
  [h('div', 'big', '🔢'), h('h3', '', 'التحقق بخطوتين'), h('div', 'vm', 'افتح Google Authenticator واكتب كود «POS».'), inp, err, ok].forEach(function(x){ box.appendChild(x); });
  setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 50);
 };

 function card(title){ var c = h('div', 'vc'), t = h('div', 'vr'); t.appendChild(h('div', 'vtt', title)); c.appendChild(t); c.style.display = 'flex'; c.style.flexDirection = 'column'; c.style.gap = '8px'; return c; }
 function toggle(label, on, fn){
  var b = btn('btn' + (on ? '' : ' sec'), (on ? '🟢 شغال · ' : '⚪ مطفي · ') + label, function(){ b.textContent = '…'; fn(!on); });
  b.style.height = 'auto'; b.style.minHeight = '46px'; return b;
 }

 function notifyCard(c, redraw){
  endpoint().then(function(ep){
   return rpc('bp_vault_sec_get', {p_endpoint: ep}).then(function(d){
    if(!c.isConnected) return;
    var fail = function(){ alert(bpTrS('ما اتحفظش. اقفل الخزنة وافتحها تاني.')); redraw(); };
    c.appendChild(h('div', 'vm', d.devices ? 'أجهزة بتستقبل: ' + d.devices : '⚠️ مفيش جهاز بيستقبل لسه'));
    if(!ep) c.appendChild(h('div', 'vm', 'الجهاز ده مش مفعّل عليه الإشعارات. فعّلها من زرار 📲 فوق، وارجع هنا.'));
    else c.appendChild(toggle('استقبل على الجهاز ده', d.here, function(v){ rpc('bp_vault_sec_device', {p_endpoint: ep, p_on: v}).then(function(r){ if(!r.ok) alert(bpTrS('فعّل 📲 من جديد على الجهاز ده')); redraw(); }, fail); }));
    [['new_device', 'دخول من جهاز جديد'], ['vault_fail', 'كلمة سر خزنة غلط'], ['password', 'تغيير كلمة سر'], ['roles', 'تغيير دور أو صلاحيات']].forEach(function(k){
     c.appendChild(toggle(k[1], d[k[0]], function(v){ rpc('bp_vault_sec_set', {p_key: k[0], p_on: v}).then(redraw, fail); }));
    });
   });
  }).catch(function(){ if(c.isConnected) c.appendChild(h('div', 'err', '⚠️ الإعدادات ما اتقرتش')); });
 }

 function mfaCard(c, redraw){
  factors().then(function(all){
   if(!c.isConnected) return;
   var on = all.filter(function(x){ return x.status === 'verified' && x.factor_type === 'totp'; });
   var err = h('div', 'err');
   if(on.length){
    c.appendChild(h('div', 'vm', '🟢 مفعّل. الكود بيتطلب عند فتح الخزنة.'));
    c.appendChild(btn('btn sec', 'اطفي التحقق بخطوتين', function(){
     if(!confirm(bpTrS('تطفي التحقق بخطوتين؟'))) return;
     Promise.all(on.map(function(f){ return mfa(sb.auth.mfa.unenroll({factorId: f.id})); })).then(redraw, function(){ err.textContent = 'ما اتطفاش. اقفل الخزنة وافتحها بالكود وجرّب تاني.'; });
    }));
    c.appendChild(err); return;
   }
   c.appendChild(h('div', 'vm', 'محتاج تطبيق Google Authenticator. أول مرة تتفعّل، حساب المالك بيخرج من أي جهاز تاني.'));
   var go = btn('btn', 'فعّل التحقق بخطوتين', function(){
    go.disabled = true; err.textContent = '…';
    /* محاولة قديمة ما اكتملتش تتشال الأول */
    Promise.all(all.filter(function(x){ return x.status !== 'verified'; }).map(function(f){ return mfa(sb.auth.mfa.unenroll({factorId: f.id})).catch(function(){}); }))
    .then(function(){ return mfa(sb.auth.mfa.enroll({factorType: 'totp', friendlyName: 'POS ' + Date.now(), issuer: 'POS'})); })
    .then(function(d){
     if(!c.isConnected) return;
     go.remove(); err.textContent = '';
     var a = h('a', 'btn', '📲 ضيفه في Authenticator (على نفس الموبايل)'); a.href = d.totp.uri; a.style.cssText = 'display:flex;align-items:center;justify-content:center;text-decoration:none;background:#111827;color:#fff;border-radius:12px;min-height:46px;font-weight:900';
     var img = h('img'); img.alt = 'QR'; img.src = d.totp.qr_code; img.style.cssText = 'width:200px;height:200px;align-self:center;background:#fff;padding:8px;border-radius:12px';
     var inp = codeInput();
     var ok = btn('btn', 'تأكيد التفعيل', function(){
      var code = inp.value.trim(); if(!/^\d{6}$/.test(code)){ err.textContent = 'اكتب الـ6 أرقام'; return; }
      err.textContent = '…';
      mfa(sb.auth.mfa.challengeAndVerify({factorId: d.id, code: code})).then(function(){ alert(bpTrS('✅ التحقق بخطوتين اتفعّل')); redraw(); }, function(){ inp.value = ''; err.textContent = 'الكود غلط، جرّب الكود الجديد'; });
     });
     [a, h('div', 'vm', 'أو صوّر الـQR من موبايل تاني:'), img, inp, ok].forEach(function(x){ c.insertBefore(x, err); });
    }).catch(function(e){ go.disabled = false; err.textContent = 'ما اتفعّلش: ' + ((e && e.message) || 'مفيش اتصال'); });
   });
   c.appendChild(go); c.appendChild(err);
  }).catch(function(){ if(c.isConnected) c.appendChild(h('div', 'err', '⚠️ ما اتقراش')); });
 }

 window.bpSecMount = function(w){
  var redraw = function(){ if(!w.isConnected) return; w.textContent = ''; var a = card('🔔 إشعارات الأمان'), b = card('🔢 التحقق بخطوتين'); w.appendChild(a); w.appendChild(b); notifyCard(a, redraw); mfaCard(b, redraw); };
  redraw();
 };
})();
