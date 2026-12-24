
/* b38 · القالب الأبيض الدفعة 2: الإعدادات وبيانات الفرع بتيجي من config/template.config.js + config/tenant.js
   (مفيش اسم فرع ولا مدينة ولا مفاتيح مكتوبة في الملف ده). لو template.config.js ما اتحمّلش
   (أوفلاين من غير كاش): بديل للقراءة بس من الإعدادات المحفوظة على الجهاز (bp_tpl_config_v1). */
(function(){
 if(!window.TemplateConfig){
  var st={}; try{ var r=JSON.parse(localStorage.getItem('bp_tpl_config_v1')||'null'); if(r&&typeof r==='object') st=r; }catch(e){}
  var get=function(p,fb){ var c=st,a=String(p).split('.'); for(var i=0;i<a.length;i++){ if(!c||typeof c!=='object'||!(a[i] in c)) return fb; c=c[a[i]]; } return c===undefined?fb:c; };
  var no=function(){ return Promise.resolve({ok:false,reason:'missing'}); };
  window.TemplateConfig={version:0,mode:'fallback',get:get,set:function(){return false;},all:function(){return JSON.parse(JSON.stringify(st));},
   init:function(){return st;},load:function(){return st;},isSetup:function(){return true;},tenantRev:function(){return '';},
   openWizard:function(){},closeWizard:function(){},pull:no,push:no,
   testConnection:function(){return Promise.resolve({ok:false,message:'config/template.config.js non caricato'});},
   exportJSON:function(){return '{}';},importJSON:function(){throw new Error('config/template.config.js non caricato');},
   seed:function(){return false;},onChange:function(){},bind:function(){},applyBranding:function(){},
   feature:function(n){return get('features.'+n,true)!==false;},fmt:function(t){return String(t==null?'':t);},
   brand:function(fb){var n=String(get('restaurant.name','')||'').trim();return n||(fb==null?'':fb);}};
  console.warn('[bp] config/template.config.js non caricato: uso le impostazioni salvate su questo dispositivo');
 }
 var TC=window.TemplateConfig;
 /* b38.1: كل دوال TemplateConfig اللي index.html بيناديها لازم تكون موجودة (لو config/template.config.js
    ناقص أو نسخة أقدم): اللي ناقص بيتعوّض ببديل آمن ما بيرميش ReferenceError. الدوال الداخلية للمحرك
    (fillEmpty وfid وrest وmergeInto…) مش بتتنادى من الملف ده خالص، بتتنادى جوه config/template.config.js بس. */
 (function(){
  var no=function(){ return Promise.resolve({ok:false,reason:'missing'}); }, miss=[];
  var rd=function(p,fb){ try{ return TC.get(p,fb); }catch(e){ return fb; } };
  var NEED={
   init:function(){ try{ return TC.all(); }catch(e){ return {}; } },
   load:function(){ try{ return TC.all(); }catch(e){ return {}; } },
   get:function(p,fb){ return fb; },
   set:function(){ return false; },
   all:function(){ return {}; },
   isSetup:function(){ return true; },
   tenantRev:function(){ return ''; },
   openWizard:function(){ console.warn('[bp] TemplateConfig.openWizard non disponibile (config/template.config.js)'); },
   closeWizard:function(){ var o=document.getElementById('tpl-wizard'); if(o) o.remove(); },
   testConnection:function(){ return Promise.resolve({ok:false,message:'❌ config/template.config.js non caricato'}); },
   exportJSON:function(){ return '{}'; },
   importJSON:function(){ throw new Error('config/template.config.js non caricato'); },
   pull:no, push:no,
   seed:function(){ return false; },
   onChange:function(fn){ try{ window.addEventListener('tpl:change',fn); }catch(e){} },
   feature:function(n){ return rd('features.'+n,true)!==false; },
   brand:function(fb){ var n=String(rd('restaurant.name','')||'').trim(); return n||(fb==null?'':fb); },
   fmt:function(t){ return String(t==null?'':t); },
   bind:function(){}, applyBranding:function(){}
  };
  Object.keys(NEED).forEach(function(k){ if(typeof TC[k]!=='function'){ try{ TC[k]=NEED[k]; miss.push(k); }catch(e){} } });
  if(miss.length && TC.mode!=='fallback') console.warn('[bp] TemplateConfig: metodi mancanti sostituiti: '+miss.join(', '));
 })();
 function g(p,fb){ try{ var v=TC.get(p,fb); return v==null?fb:v; }catch(e){ return fb; } }
 function eh(x){ return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
 function rx(x){ return String(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }
 window.bpTplGet=g;
 /* b38.8: chiave del nome senza accenti, punteggiatura e parole di collegamento (e/con/al/di...): «Speck e Brie» = «speck brie» */
 var NK_STOP={e:1,ed:1,con:1,col:1,al:1,alla:1,allo:1,ai:1,agli:1,alle:1,di:1,del:1,della:1,dello:1,dei:1,degli:1,delle:1,il:1,la:1,lo:1,i:1,gli:1,le:1,'&':1};
 window.bpNameKey=function(x){ return String(x==null?'':x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' e ').replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim().split(' ').filter(function(w){ return w&&!NK_STOP[w]; }).join(' '); };
 window.bpProdKey=function(x){ return bpNameKey(x).replace(/^pizza /,''); };
 window.bpEscHtml=eh;
 window.bpBrandUp=function(){ return window.bpBrandName().toUpperCase(); }; /* b38.506: اسم المحل بالحروف الكبيرة للورق والتقارير */
 window.bpBrandName=function(){ return String(g('restaurant.name','')||'').trim()||'Pizzeria'; };
 window.bpBrandHtml=function(){ return eh(bpBrandName()); };
 window.bpBrandFull=function(){ var n=bpBrandName(); return /^pizzeria\b/i.test(n)?n:'Pizzeria '+n; };
 window.bpCity=function(){ return String(g('restaurant.city','')||'').trim(); };
 window.bpCityTag=function(){ var c=bpCity(); return c?' ('+c+')':''; };
 window.bpLoyaltyName=function(){ return String(g('loyalty.programName','')||'').trim()||'Carta fedeltà'; };
 window.bpTplNum=function(p,fb){ var v=Number(g(p,fb)); return isFinite(v)&&v>=0?v:fb; };
 window.bpResMin=function(){ return bpTplNum('ops.reservationDurationMin',60)||60; };
 window.bpSplitSur=function(){ return bpTplNum('ops.splitSurcharge',1); };
 window.bpTplFeature=function(n){ try{ return TC.feature?TC.feature(n):g('features.'+n,true)!==false; }catch(e){ return true; } };
 window.bpTenantGeo=function(){ var t=window.TEMPLATE_TENANT; return (t&&t.geo&&typeof t.geo==='object')?t.geo:{}; };
 /* البلاد القريبة (رسوم أعلى): من TEMPLATE_TENANT.geo.outerTownsRe؛ فاضي = ما بيطابقش أي عنوان */
 var oRe=/(?!)/; try{ var src=String(bpTenantGeo().outerTownsRe||''); if(src) oRe=new RegExp(src,'i'); }catch(e){ console.warn('[bp] geo.outerTownsRe',e); }
 window.BP_OUTER_RE=oRe;
 /* عنوان جوه البلد: المدينة أو الرمز البريدي أو اختصار المحافظة لوحده */
 var lp=[], cty=bpCity(), cap=String(g('restaurant.postalCode','')||'').trim(), prv=String(g('restaurant.province','')||'').trim();
 if(cty) lp.push(rx(cty).replace(/\s+/g,'\\s*'));
 if(cap) lp.push(rx(cap));
 if(prv) lp.push('^\\s*'+rx(prv)+'\\s*$');
 window.BP_LOCAL_RE=lp.length?new RegExp(lp.join('|'),'i'):/(?!)/;
 /* FeatureFlags: ميزة false = زرارها في الشريط يتخفى (الشاشة نفسها والكود ما اتلمسوش) */
 var FT={kitchenDisplay:['kitchen','pizzaiolo'],dayCash:['cassa'],purchases:['purchases']}, css='';
 Object.keys(FT).forEach(function(f){ if(!bpTplFeature(f)) css+=FT[f].map(function(t){return '.tabs [data-tab="'+t+'"]';}).join(',')+'{display:none!important}'; });
 if(css){ var s2=document.createElement('style'); s2.id='bpTplFeat'; s2.textContent=css; document.head.appendChild(s2); }
})();
