
/* ===== b38.80 · «وحّد المكونات»: in tutto il menu Pom/pom/pomodoro -> Pomodoro, mozz/mozzarella -> Mozzarella (solo l'ingrediente intero, mai «mozzarella di bufala» o «pomodorini»). Anteprima + conferma + copia di sicurezza (localStorage + file JSON) prima di scrivere. Aggiorna solo il campo description della tabella menu. ===== */
async function bpUnifyIngs(){
 try{
  var map = function(tok){ var k = ingNorm(tok).replace(/\.$/, ''); if(k === 'pom' || k === 'pomodoro') return 'Pomodoro'; if(k === 'mozz' || k === 'mozzarella') return 'Mozzarella'; return null; };
  var rows = (typeof allMenu !== 'undefined' ? allMenu : []) || [], changes = [];
  rows.forEach(function(r){
   var d = String(r.description || ''); if(!d) return;
   /* Pomodoro sempre per primo; poi Mozzarella (primo posto se non c'e' Pomodoro); il resto resta nello stesso ordine; chi e' gia' a posto non si tocca */
   var toks = d.split(/[,;\u00B7\u2022+]+/).map(function(x){ return x.trim(); }).filter(Boolean), mapped = toks.map(function(t){ return map(t) || t; });
   var hasP = mapped.indexOf('Pomodoro') >= 0, hasM = mapped.indexOf('Mozzarella') >= 0;
   if(!hasP && !hasM) return;
   var rest = mapped.filter(function(t){ return t !== 'Pomodoro' && t !== 'Mozzarella'; }), res = [];
   if(hasP) res.push('Pomodoro'); if(hasM) res.push('Mozzarella');
   res = res.concat(rest);
   var same = res.length === toks.length && res.every(function(t, k){ return t === toks[k]; });
   var out = same ? d : res.join(', ');
   if(out !== d) changes.push({id: r.id, name: r.name, from: d, to: out});
  });
  if(!changes.length){ try{ bpFlash('✅ المكونات موحّدة بالفعل'); }catch(e){} alert('المكونات موحّدة بالفعل: مفيش Pom ولا mozz يتغيّروا.'); return; }
  var ex = changes.slice(0, 3).map(function(c){ return '• ' + c.name + ': ' + c.to; }).join('\n');
  if(!confirm('هيتغيّر ' + changes.length + ' صنف (من أصل ' + rows.length + ').\nPom → Pomodoro (أول مكوّن) · mozz → Mozzarella (التاني، أو الأول لو مفيش Pomodoro)\n\nأمثلة:\n' + ex + '\n\nهتتحفظ نسخة احتياطية قبل التعديل. تكمّل؟')) return;
  var bk = JSON.stringify(changes.map(function(c){ return {id: c.id, name: c.name, description: c.from}; }));
  try{ localStorage.setItem('bp_menu_desc_backup_' + new Date().toISOString().slice(0, 10), bk); }catch(e){}
  try{ var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bk], {type: 'application/json'})); a.download = 'menu_descriptions_backup_' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); setTimeout(function(){ try{ a.remove(); }catch(e){} }, 800); }catch(e){}
  var done = 0, fail = 0, i;
  for(i = 0; i < changes.length; i += 8){
   var rs = await Promise.all(changes.slice(i, i + 8).map(function(c){ return sb.from('menu').update({description: c.to}).eq('id', c.id); }));
   rs.forEach(function(r){ if(r && r.error) fail++; else done++; });
  }
  try{ await loadMenu(); }catch(e){}
  try{ renderAdminMenu(); }catch(e){}
  alert('تم: ' + done + ' صنف اتحدّث' + (fail ? ' · فشل ' + fail + ' (جرّب تاني)' : '') + '.\nالنسخة الاحتياطية اتنزّلت كملف JSON واتحفظت على الجهاز.');
 }catch(e){ try{ console.error('[bp] unify', e); }catch(_){} alert('حصل خطأ: ' + (e && e.message ? e.message : e)); }
}
window.bpUnifyIngs = bpUnifyIngs;
