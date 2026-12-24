
/* ===== v120 · Readme per ogni sezione delle Impostazioni (guida dettagliata, colorata) ===== */
(function(){
 'use strict';
 function E(id){return document.getElementById(id);}
 var G={
 shop:{ic:'🏪',t:'بيانات المحل والإيصالات',sub:'Dati attività & Ricevute',
  what:'يحدد هذا القسم ما يظهر على الإيصال: اسم المحل وعنوانه وهاتفه والرقم الضريبي P.IVA والشعار والجملة الأخيرة، وكذلك شكل الخطوط. يسري أي تعديل من أول طباعة بعد الحفظ.',
  steps:['املأ الخانات: <b>Nome</b> (اسم المحل)، <b>Indirizzo</b>، <b>Telefono</b>، <b>WhatsApp</b> (اختياري)، <b>P.IVA</b>، <b>Orari</b> (مواعيد العمل).','<b>Testo finale</b> هي الجملة التي تُطبع في آخر الإيصال (مثلًا «Grazie e a presto!»).','الخطوط: اختر الخط والحجم لـ <b>Nome articolo</b> ولـ <b>Ingredienti</b> كلًّا على حدة. <code>Automatico</code> يعني نفس خط الطباعة الحرارية.','الشعار: <b>📷 Carica logo</b> لرفع صورة. <b>◐ Inverti</b> يعكس الأبيض والأسود إذا ظهر الشعار داكنًا أو معكوسًا على الورق. <b>🗑️ Rimuovi</b> لحذفه. <b>↩️ Originale</b> لاستعادة الشعار الأصلي بعد أي تعديل.','اضغط <b>💾 Salva</b> في الأسفل.','السطر الذي يقول «Oggi: N ordini numerati · prossimo N°» يعرض رقم الطلب اليومي التالي.'],
  tip:'استخدم شعارًا بسيطًا بالأبيض والأسود وبحجم صغير، فالطابعة الحرارية تطبعه بوضوح أكبر. أجرِ طباعة تجريبية بعد أي تغيير في الخطوط.',
  warn:'إذا ظهر «⚠️ Sincronizzazione NON attiva» فالأرقام والإعدادات صالحة على هذا الجهاز فقط. اضغط <b>📋 Copia SQL di attivazione</b> وافتح Supabase ← SQL Editor ← الصق ← <b>Run</b> مرة واحدة، وبعدها سيظهر ✅. وإذا ظهر «Memoria piena» فالشعار كبير، فارفع صورة أصغر.'},
 receipt:{ic:'🧾',t:'خيارات الفيشة',sub:'Opzioni scontrino',
  what:'تختار ما يُطبع على الإيصال لتوفّر الورق والوقت وقت الازدحام.',
  steps:['اختر وضعًا جاهزًا: <b>✨ Completo</b> (كل شيء)، <b>📏 Compatto</b> (مختصر)، أو <b>⚡ Minimo</b> (الحد الأدنى).','أو شغّل كل عنصر وأوقفه على حدة: <b>Logo</b> (الشعار)، <b>Dati negozio</b> (بيانات المحل)، <b>Operatore</b> (سطر المشغّل والتعديل)، <b>Ordine #</b> (رقم الطلب العام وليس اليومي)، <b>Piè di pagina</b> (الجملة الأخيرة).','شاهد <b>Anteprima</b> (المعاينة) لتتأكد من الشكل قبل الطباعة.'],
  tip:'وقت الذروة جرّب <b>Minimo</b>: يكون الإيصال أقصر والطباعة أسرع.',
  warn:'الرقم اليومي واسم العميل والأصناف والإجمالي تُطبع دائمًا ولا يمكن إخفاؤها.'},
 fonts:{ic:'🔤',t:'الخطوط الحرارية والمكونات',sub:'Thermal Fonts & Ingredients',
  what:'تتحكم في شكل الإيصال الحراري: نوع الخط وحجمه وطريقة عرض مكوّنات الصنف.',
  steps:['<b>خط الطباعة الحرارية</b>: Roboto Mono (الافتراضي)، Courier New، Inconsolata، JetBrains Mono أو System Monospace.','<b>حجم الخط</b>: صغير 12px، متوسط 14px، كبير 16px.','<b>وضع عرض المكوّنات</b>: <b>مضغوط</b> يخفي المكوّنات الافتراضية ويطبع التعديلات فقط. <b>مختصر</b> أيقونات فقط. <b>كامل</b> كل المكوّنات بالنص.'],
  tip:'«مضغوط» هو الأنسب وقت الازدحام: يكون الإيصال أقصر وتكون التعديلات (بدون / زيادة) واضحة للبيتزايولو.',
  warn:'إذا ظهرت الحروف متقطعة أو صغيرة جدًا، فجرّب خطًا آخر أو حجمًا أكبر وأجرِ طباعة تجريبية.'},
 radar:{ic:'🚨',t:'رادار الإلحاح',sub:'تنبيهات الطلبات المتأخرة',
  what:'ينبّهك الشريط الأحمر إلى الطلبات المتأخرة أو التي اقترب موعدها، حتى لا يفوتك أي طلب.',
  steps:['<b>إظهار شريط التنبيه للطلبات المتأخرة</b>: فعّله ليظهر الشريط الأحمر عندما يكون هناك طلب متأخر.','<b>إخفاء الشريط الأحمر عند فتح الصفحة</b>: يجعل الشريط يبدأ مغلقًا عند فتح البرنامج، وتفتحه أنت متى شئت.','الرقم أو الكلمة تحت الخيارين يتحدّث تلقائيًا ويوضّح الحالة الحالية.'],
  tip:'اتركه مفعّلًا وقت العمل، فهو يضمن أن ترى المتأخر فورًا.'},
 audio:{ic:'🔔',t:'الصوت والإشعارات',sub:'Audio & Notifiche',
  what:'جرس الطلب الجديد، والإشعارات على الهاتف، ولغة المساعد الصوتي.',
  steps:['<b>🔔 Audio ON/OFF</b>: تشغيل صوت الطلب الجديد أو إيقافه.','<b>🔊 Test</b>: تجرّب الجرس وتضبط الصوت على الجهاز.','<b>📲 Notifiche</b>: تفعّل إشعارات الطلبات على الهاتف (سيطلب المتصفح إذنًا، فوافق).','<b>🎤 عربي / Italiano</b>: تبدّل لغة المساعد الصوتي الذي يستمع إليك.'],
  tip:'أجرِ <b>Test</b> مرة في البداية على كل جهاز: بعض الأجهزة تمنع الصوت حتى تلمس الشاشة.',
  warn:'إذا لم تصل الإشعارات، فتأكد من أنك وافقت على الإذن في إعدادات المتصفح.'},
 print:{ic:'🖨️',t:'الطباعة والطابعات',sub:'Stampa & Stampanti',
  what:'تحدد كيف تُطبع الإيصالات والكوماندا: حرارية 80mm، وطباعة مباشرة، وطباعة المطبخ التلقائية.',
  steps:['<b>🖨️ Auto (KDS)</b>: يشغّل الطباعة التلقائية لكوماندا المطبخ أو يوقفها بمجرد تسجيل الطلب.','<b>🧾 RawBT</b>: الطباعة الحرارية عبر تطبيق RawBT على أندرويد.','<b>🔌 Diretta (ESC/POS)</b>: طباعة مباشرة على الطابعة دون تطبيق وسيط.'],
  tip:'ابدأ بطريقة واحدة فقط وأجرِ طلبًا تجريبيًا، ثم غيّر إذا احتجت.',
  warn:'تعمل الطباعة التلقائية مع «دور هذا الجهاز». يجب أن يكون الجهاز المتصل بالطابعة فقط هو <b>طابعة</b>، وإلا ستُطبع الفاتورة مرتين.'},
 transl:{ic:'🌐',t:'مدير الترجمة',sub:'Gestore Traduzioni',
  what:'ترجمة فورية بين الإيطالية والعربية في الاتجاهين، ويمكنك حفظ ترجماتك الخاصة. وتبقى أسماء المنيو بالإيطالية.',
  steps:['اكتب النص في الخانة.','<b>⇄</b> يعكس اتجاه الترجمة (إيطالي ← عربي أو العكس).','<b>🌐 Traduci</b> للترجمة، <b>✕ Pulisci</b> لمسح الخانتين، <b>📋 Copia</b> لنسخ الترجمة.','<b>💾 Salva nel dizionario</b> يحفظ ترجمتك المخصصة لتُستخدم لاحقًا.','<b>💾 Salva</b> يحفظ التغييرات في القاموس.'],
  tip:'احفظ الكلمات التي تتكرر معك (أسماء المكوّنات، عبارات العملاء) مرة واحدة وستُترجم بشكل صحيح في كل مرة.',
  warn:'<b>🗑️ Cancella Tutto</b> يمسح القاموس كله. استخدمه وأنت متأكد.'},
 account:{ic:'👤',t:'الحساب والنظام',sub:'Account & Sistema',
  what:'مزامنة الطلبات المسجّلة دون إنترنت، وإعداد قاعدة البيانات، وتغيير المستخدم.',
  steps:['<b>📡 Sincronizza</b>: يرسل الطلبات المحفوظة على الجهاز عندما كان الإنترنت منقطعًا.','<b>🔄 Configura</b>: يغيّر بيانات الاتصال بـ Supabase.','<b>🚪 Esci</b>: يخرجك لتدخل بمستخدم آخر.'],
  tip:'بعد عودة الإنترنت اضغط <b>Sincronizza</b> لتتأكد من أنه لا يوجد طلب ناقص.',
  warn:'<b>Configura</b> يغيّر قاعدة البيانات المتصل بها البرنامج. لا تلمسه إلا إذا كنت تعرف ما تفعله.'},
 quick:{ic:'🛠️',t:'الإدارة السريعة',sub:'Gestione Rapida',
  what:'اختصارات لأكثر وظائف الإدارة استخدامًا دون الحاجة إلى البحث عنها.',
  steps:['<b>＋ Prodotto</b>: يفتح إضافة صنف جديد.','<b>📁 Categoria</b>: يضيف قسمًا جديدًا إلى المنيو.','<b>📦 Magazzino</b>: يفتح المخزن.','<b>🧾 Acquisti</b>: يفتح المشتريات.'],
  tip:'استخدمها وقت العمل عندما تحتاج إلى تعديل صنف بسرعة.'},
 template:{ic:'🧩',t:'إعدادات القالب',sub:'Template',
  what:'تخصّص شكل البرنامج وطريقة عمله على هذا الجهاز.',
  steps:['<b>عدد الطاولات</b>: كم طاولة في الصالة.','<b>حجم البلاطات</b>: compact صغير، standard عادي، large كبير (للتابلت واللمس).','<b>تخطيط 3 أعمدة</b>: يستفيد من الشاشات العريضة.','<b>اختصارات لوحة المفاتيح</b>: تشغيل أو إيقاف.','<b>عنوان الانطلاق</b>: نقطة بداية مسار التوصيل في الخرائط. يسري بعد إعادة تحميل الصفحة.','<b>رابط تقييم Google (QR)</b>: الرابط الذي يُنشأ منه رمز QR على الإيصال. يسري بعد إعادة التحميل.','<b>⬇ تصدير JSON / ⬆ استيراد JSON</b>: نسخة احتياطية من الإعدادات لنقلها إلى جهاز آخر.','<b>📋 نسخ SQL التأسيسي</b>: كود لإنشاء الجداول في Supabase.','<b>🧭 إعادة تشغيل المعالج</b>: يشغّل معالج الإعداد من البداية.'],
  tip:'أجرِ <b>تصدير JSON</b> قبل أي تغيير كبير لتتمكن من الرجوع إليه إذا أردت.'},
 daycash:{ic:'💵',t:'تقفيل الدرج اليومي',sub:'Chiusura cassa',
  what:'تقارن النقد الذي يجب أن يكون في الدرج بالنقد الذي عددته فعلًا في آخر اليوم.',
  steps:['<b>الرصيد الافتتاحي</b>: الفكّة التي بدأت بها اليوم.','<b>مبيعات نقدية اليوم</b>: اكتب مبيعات النقد من الكاشير.','<b>+ مصروف</b>: سجّل أي مصروف خرج من الدرج.','<b>النقد المعدود فعليًا</b>: اكتب ما عددته بيدك في الدرج، ويعرض البرنامج الفرق.'],
  tip:'أقفل الدرج كل يوم في الوقت نفسه وستكتشف أي فرق مبكرًا.'},
 role:{ic:'🖥️',t:'دور هذا الجهاز',sub:'Ruolo dispositivo',
  what:'تحدد ما إذا كان هذا الجهاز هو الذي يطبع أم يتابع فقط.',
  steps:['على الجهاز المتصل بالطابعة اختر <b>طابعة: يطبع تلقائيًا</b>.','على باقي الأجهزة (الهواتف، التابلت الآخر) اختر <b>متابعة: بدون طباعة تلقائية</b>.'],
  warn:'إذا كان أكثر من جهاز على «طابعة» فستُطبع الفاتورة أكثر من مرة، وإذا كان جهاز بلا طابعة على «طابعة» فلن تخرج الطباعة.'},
 gq:{ic:'🗺️',t:'حصة Google Maps الشهرية',sub:'Quota mensile con riporto',
  what:'تتحكم في عدد طلبات Google Maps (Geocoding / Places / Routes) حتى لا ترتفع التكلفة.',
  steps:['<b>Base giornaliera</b>: عدد الطلبات التي تُضاف كل يوم.','ما لم تستخدمه (أيام الأسبوع الهادئة) ينتقل إلى بقية الأيام، ويفيد في الجمعة والسبت والأحد.','يُحتسب كل طلب فعلي. وعند 80% يظهر تحذير.','<b>💾 Salva</b> يحفظ القاعدة اليومية. <b>🔑 Chiave Google Maps</b> موضع مفتاح الخدمة.'],
  warn:'عندما يصل المتاح إلى 0 تتوقف طلبات Google، ويستخدم البرنامج قاموس الشوارع المحلي فقط. ويُصفَّر كل شيء في أول كل شهر.'},
 p5:{ic:'🔥',t:'الوقت الذكي ووضع الذروة',sub:'Orario smart & Modalità picco',guide:'picco',
  what:'تضبط أرقام «الوقت الذكي» التي يحسب بها البرنامج الانتظار المتوقع والمواعيد المقترحة، وتشغّل <b>وضع الذروة 🔥</b> أو توقفه (يدوي).',
  steps:['<b>Minuti base</b>: وقت التجهيز الأساسي لطلب منفرد (الافتراضي 15).','<b>Minuti per pezzo</b>: الدقائق الإضافية لكل قطعة في الطابور (1.2).','<b>Max ordini per quarto d\'ora</b>: أقصى عدد طلبات في الربع ساعة، وبعده يتلوّن الموعد 🔴 (4).','<b>Picco da N ordini</b>: يُحفظ فقط حاليًا. الذروة يدوية ولا تعمل تلقائيًا (8).','<b>Picco da attesa</b>: عندما يصل الانتظار إلى هذا الرقم (40) يتلوّن زر ⚡ Subito بالأحمر، دون أن يشغّل الذروة.','<b>Modalità picco</b>: <b>Accesa</b> أو <b>Spenta</b> (يدوي). وعندما تكون Accesa يصبح الشريط أحمر وتكبر الأزرار، ويضع أول صنف في طلب جديد الموعد المقترح ⭐ تلقائيًا.','اضغط <b>💾 Salva</b>، أو <b>↺ Predefiniti</b> لاستعادة الأرقام الأصلية.'],
  tip:'راقب الوقت المتوقع يومًا أو يومين، وإذا كان يظهر أقل من الحقيقي فزِد <b>Minuti base</b>. وللشرح الكامل بالتبويبات اضغط الزر الموجود بالأسفل.',
  warn:'تُحفظ الإعدادات ووضع الذروة على الجهاز الذي ضبطتهما منه فقط.'}
 };
 var MAP=[[/dati attivit|ricevute/i,'shop'],[/opzioni scontrino|خيارات الفيشة/i,'receipt'],[/الخطوط الحرارية|thermal/i,'fonts'],[/رادار|الإلحاح/i,'radar'],[/audio|notifiche/i,'audio'],[/stampa\s*&|stampanti/i,'print'],[/traduzion/i,'transl'],[/account\s*&|sistema/i,'account'],[/gestione rapida/i,'quick'],[/إعدادات القالب/i,'template'],[/تقفيل الدرج/i,'daycash'],[/دور هذا الجهاز/i,'role'],[/google maps|quota/i,'gq'],[/orario smart|picco/i,'p5']];
 G.sala={ic:'📣',t:'الصالة والمناسبات',sub:'Sala & Eventi',what:'أرقام نداء أو رقم ترابيزة، أوردر بتكة واحدة، وشاشات تلفزيون للزباين والمطبخ.',
  steps:['افتح <b>Apri la Sala</b> وشغّل المناسبة (بتشتغل على كل الأجهزة).','<b>Modi, menu e prezzi</b>: اختار الوضع (Weekend / Notte Bianca / Uscita scuole)، علّم الأصناف، واكتب سعر خاص لو عايز.','<b>Cassa rapida</b>: بتفتح شاشة الطلب العادية، ومعاها شريط برتقالي: الترابيزة أو الكاشير، وكاش / POS / «بعدين». «Ordine ›» للتعديل والإلغاء زي ما انت متعود.','من لوحة الصالة: <b>Chiama</b> لما الأكل يجهز، وبعدين <b>Consegnato / Servito</b>. اللي ما دفعش يفضل في «Serviti, da incassare».','على التلفزيون افتح <b>sala.html</b> ودوس <b>Avvia schermo</b> مرة واحدة (صوت وملء الشاشة من غير رابط).'],
  tip:'اعمل بروفة قبل أي مناسبة، وبعدها ألغي أوردرات البروفة علشان ما تدخلش في حساب اليوم.',
  warn:'ترابيزة عليها أوردر مفتوح بتظهر باهتة: لو الزبون طلب حاجة زيادة، عدّل الأوردر من خريطة الترابيزات.'};
 var BYID={bpSalaSet:'sala',bpTemplateCard:'template',bpDayCashCard:'daycash',bpDeviceRoleCard:'role',bpGqCard:'gq',bpP5Card:'p5'};
 function keyOf(c){
  if(c.id&&BYID[c.id])return BYID[c.id];
  var h=c.querySelector('h3,h2,h4,.bp-set-head');var t=(h?h.textContent:c.textContent.slice(0,120));
  for(var i=0;i<MAP.length;i++)if(MAP[i][0].test(t))return MAP[i][1];
  return null;
 }
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
 function sec(cls,ico,title,body){return '<div class="rm-s '+cls+'"><h3><span>'+ico+'</span>'+title+'</h3>'+body+'</div>';}
 function open(c){
  var k=keyOf(c),g=G[k],col=c.style.borderTopColor||getComputedStyle(c).borderTopColor||'#7c3aed';
  if(!g){var d=c.querySelector('.bp-set-desc'),h=c.querySelector('h3');g={ic:'📖',t:h?h.textContent.trim():'Readme',sub:'',what:d?esc(d.textContent.trim()):'قسم من الإعدادات.',steps:['اضبط الخيارات المتاحة في القسم، وبعدين اضغط زر الحفظ لو موجود.'],it:{t:h?h.textContent.trim():'Readme',sub:'',what:d?esc(d.textContent.trim()):'Una sezione delle Impostazioni.',steps:['Regola le opzioni disponibili nella sezione, poi premi il pulsante di salvataggio se presente.']}};}
  show(g,col);
 }
 var LG='';document.addEventListener('bplang',function(){LG='';}); /* b38.485: الدليل بلغة البرنامج، والزرار جوّاه للمرة دي بس */
 function lang(){return LG||(window.bpL?bpL('it','ar'):'it');}
 function setLang(l){LG=l;}
 var LB={ar:{what:'ما فائدة هذا القسم؟',steps:'كيف تستخدمه خطوة بخطوة',tip:'نصيحة',warn:'انتبه',ok:'فهمت · Ho capito ✔'},it:{what:'A cosa serve questa sezione?',steps:'Come si usa, passo dopo passo',tip:'Consiglio',warn:'Attenzione',ok:'Ho capito ✔'}};
 function show(g,col){
  col=col||g.col||'#7c3aed';
  var L=lang(),hasIt=!!g.it,useIt=(L==='it'&&hasIt),d=useIt?g.it:g,lb=useIt?LB.it:LB.ar;
  var box=E('bpRm');if(!box){box=document.createElement('div');box.id='bpRm';box.innerHTML='<div class="rm-bd"></div><div class="rm-box"><div class="rm-hd"></div><div class="rm-bd2"></div><div class="rm-ft"><button type="button"></button></div></div>';document.body.appendChild(box);
   box.querySelector('.rm-bd').onclick=box.querySelector('.rm-ft button').onclick=function(){box.classList.add('hide');};
   document.addEventListener('keydown',function(e){if(e.key==='Escape')box.classList.add('hide');});}
  box.classList.toggle('it',useIt);
  var fb=box.querySelector('.rm-ft button');fb.textContent=lb.ok;fb.style.background=col;
  var hd=box.querySelector('.rm-hd');hd.style.background='linear-gradient(135deg,'+col+',#1d1209 160%)';
  var title=d.t||g.t,sub=(d.sub!==undefined?d.sub:g.sub);
  hd.innerHTML='<div class="rm-ic">'+g.ic+'</div><div><h2>📖 '+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+(hasIt?'<div class="rm-lg"><button type="button" data-l="ar"'+(useIt?'':' class="on"')+'>عربي</button><button type="button" data-l="it"'+(useIt?' class="on"':'')+'>Italiano</button></div>':'');
  if(hasIt){hd.querySelectorAll('.rm-lg button').forEach(function(bt){bt.onclick=function(e){e.stopPropagation();setLang(bt.getAttribute('data-l'));show(g,col);};});}
  var h=sec('rm-what','🎯',lb.what,'<p>'+d.what+'</p>');
  if(d.steps){var n=0;h+=sec('rm-steps','🛠️',lb.steps,'<ul style="list-style:none;padding:0">'+d.steps.map(function(s){if(s.indexOf('<b>▸')===0)return '<li style="margin-top:6px;padding:5px 10px;border-radius:10px;background:#16653422;color:#166534">'+s+'</li>';n++;return '<li style="display:flex;gap:8px"><span style="flex:0 0 24px;height:24px;border-radius:50%;background:#16a34a;color:#fff;font-weight:900;font-size:13px;display:inline-flex;align-items:center;justify-content:center;margin-top:2px">'+n+'</span><span>'+s+'</span></li>';}).join('')+'</ul>');}
  if(d.tip)h+=sec('rm-tip','💡',lb.tip,'<p>'+d.tip+'</p>');
  if(d.warn)h+=sec('rm-warn','⚠️',lb.warn,'<p>'+d.warn+'</p>');
  var b=box.querySelector('.rm-bd2');b.innerHTML=h;b.scrollTop=0;
  if(g.guide&&window.bpGuideOpen){var gb=document.createElement('button');gb.type='button';gb.className='rm-full';gb.textContent=useIt?'📖 Guida completa con schede':'📖 الدليل الكامل بالتبويبات';gb.style.cssText='width:100%;min-height:46px;margin-top:10px;border:0;border-radius:12px;font-weight:900;background:#1d1209;color:#fff;font-size:15px';gb.onclick=function(){box.classList.add('hide');window.bpGuideOpen(g.guide);};b.appendChild(gb);}
  box.classList.remove('hide');
 }
 function mount(){
  document.querySelectorAll('#settingsTab .bp-set-card').forEach(function(c){
   if(c.querySelector(':scope>.bp-rm'))return;
   var b=document.createElement('button');b.type='button';b.className='bp-rm';b.innerHTML='📖 '+(window.bpL?bpL('Spiegazione','الشرح'):'Spiegazione');b.title=window.bpL?bpL('Guida di questa sezione','دليل استخدام القسم'):'Guida';
   b.onclick=function(e){e.stopPropagation();open(c);};
   c.insertBefore(b,c.firstChild);
  });
 }
 setInterval(mount,1500);setTimeout(mount,800);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(mount,0);});else mount(); /* b38.148: أزرار Readme من الأول */
 window.bpReadme={open:open,show:show,guides:G};
})();
