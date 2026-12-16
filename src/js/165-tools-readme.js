
/* ===== v121 · Readme per la barra Strumenti e le sue finestre ===== */
(function(){
 'use strict';
 function E(id){return document.getElementById(id);}
 var R=window.bpReadme;if(!R||!R.show){console.warn('[v121] bpReadme assente');return;}
 var G=R.guides;
 G.strumenti={ic:'🧰',t:'قائمة Strumenti (الأدوات)',sub:'Guida alla barra Strumenti',col:'#1d1209',
  what:'هذا هو شريط الأدوات العلوي. تفتحه بلمسة على كلمة <b>Strumenti</b>، ويُغلق تلقائيًا بعد اختيار أداة (أو اسحبه للأعلى، أو المس اسم المحل). فيه أدوات تعمل بلمسة واحدة (تشغيل / إيقاف) وتُشرح هنا، وأدوات تفتح <b>نافذة</b> بداخلها إعدادات، ولكل نافذة زر <b>📖 Readme</b> بشرحها التفصيلي.',
  steps:[
  '<b>▸ الأدوات التي تعمل بلمسة (تُشرح هنا)</b>',
  '<b>شريط التحديث (🟢 تحديث تلقائي)</b>: يحدّث البرنامج الطلبات تلقائيًا. الدائرة الخضراء تعني أن التحديث التلقائي يعمل، والمسه إذا أردت التحديث <b>الآن</b>.',
  '<b>🚨 / 🔕 إنذار التأخير</b>: عندما يتأخر طلب عن موعده يظهر تنبيه ورنّة. 🚨 مفعّل، 🔕 مغلق. المسه للتبديل.',
  '<b>▦ تخطيط الشاشة</b>: يبدّل بين الشكل الجديد (نوافذ وبلاطات) والتخطيط القديم. يبقى الاختيار محفوظًا على الجهاز.',
  '<b>A− / A+</b>: يصغّر حجم الواجهة كلها أو يكبّره خطوة بخطوة. مفيد للتابلت والهاتف.',
  '<b>📲 الإشعارات</b>: يفعّل إشعارات الطلبات الجديدة على الهاتف (سيطلب المتصفح إذنًا، فوافق).',
  '<b>🔔 الصوت</b>: يشغّل رنّة الطلب الجديد أو يوقفها (Audio ON / OFF).',
  '<b>Stampa automatica</b>: أخضر = طباعة كوماندا المطبخ تلقائيًا بمجرد تسجيل الطلب، أحمر = مغلقة.',
  '<b>Stampa termica 80mm (RawBT)</b>: أخضر = الطباعة الحرارية عبر تطبيق RawBT، أحمر = مغلقة.',
  '<b>Stampa diretta ESC/POS</b>: تشغيل / إيقاف الطباعة المباشرة على الطابعة دون تطبيق وسيط.',
  '<b>👥 Cambia utente</b>: يخرجك من الحساب الحالي لتدخل بمستخدم آخر.',
  '<b>🚪 Esci dal programma</b>: يغلق البرنامج.',
  '<b>🇪🇬 / 🇮🇹 اللغة</b>: يبدّل لغة الواجهة بين العربية والإيطالية.',
  '<b>🌙 / ☀️ الوضع</b>: يبدّل بين الوضع الليلي (Notte) والنهاري (Giorno).',
  '<b>▸ الأدوات التي تفتح نافذة (فيها Readme)</b>',
  '<b>⚙️ Automazioni</b>: رسائل واتساب التلقائية، والطلبات أونلاين، والتقييمات، والعملاء الغائبون.',
  '<b>🎁 Promo</b>: عرض نقاط الولاء للاستلام من المحل.',
  '<b>🛡️ Accessi staff</b>: أيام وساعات عمل كل موظف.',
  '<b>🍽️ Prenotazioni</b>: حجوزات الطاولات. الرقم الأحمر على الأيقونة هو عدد الحجوزات المنتظرة للتأكيد.'],
  tip:'لإعدادات الطباعة والصوت والإشعارات بطاقات أيضًا في ⚙️ Impostazioni، وفيها Readme أوسع.',
  warn:'⚙️ Automazioni و 🎁 Promo تظهران للمدير (Responsabile) فقط. و 🛡️ Accessi staff تطلب رمز PIN للمدير إذا لم تكن داخلًا كمدير.'};
 G.automazioni={ic:'⚙️',t:'الأتمتة (Automazioni)',sub:'Automazioni · WhatsApp, ordini online, feedback',col:'#0b4a8f',
  what:'رسائل واتساب جاهزة، وطلب أونلاين للعملاء، ومتابعة التقييمات والعملاء الغائبين. <b>كل شيء مغلق حتى تشغّله أنت.</b> وضع «<b>1 tocco</b>»: يفتح واتساب والرسالة مكتوبة، وما عليك إلا الضغط على إرسال.',
  steps:[
  '<b>⭐ Feedback clienti</b>: قائمة بآخر 60 تقييمًا من العملاء مع المتوسط بالنجوم. التقييم الأقل من 4 لا يذهب إلى جوجل بل يصلك أنت فقط. ويظهر بالأحمر حتى تضغط <b>✓ Gestito</b>. زر <b>💬 Scrivi al cliente</b> يفتح واتساب للعميل.',
  '<b>💤 Clienti inattivi</b>: العملاء الذين لم يطلبوا منذ فترة، الأكثر طلبًا أولًا. يمكنك تغيير المدة (21 / 30 / 45 / 60 / 90 يومًا). لا تُرسل الرسالة إلا إذا ضغطت <b>Invia</b>.',
  '<b>📲 رسالة للعميل عند تغيّر حالة الطلب</b>: المفتاح الرئيسي، وتحته 3 مفاتيح: <b>👨‍🍳 In preparazione</b> و <b>✅ Pronto</b> و <b>🛵 In consegna</b>. عند تغيّر الحالة يظهر إشعار <b>📲 Invia</b>، فتضغطه ليفتح واتساب بالرسالة جاهزة (ومعها رابط تتبّع الطلب).',
  '<b>⭐ طلب تقييم بعد التوصيل</b>: يرسل طلب تقييم بعد عدد دقائق تختاره (15 / 30 / 45 / 60 / 90 / 120).',
  '<b>🌐 Ordini online</b>: يشغّل المنيو للعملاء. وبداخله: <b>Supplemento consegna</b> (مجاني أو 1 إلى 3 €)، <b>Ordine minimo</b> (أقل مبلغ)، <b>📣</b> إضافة رابط «Ordina online» إلى رسائل واتساب، <b>Aperto dalle / alle</b> (مواعيد استقبال الطلبات). وكذلك رمز QR مع <b>🔗 Copia link</b> و <b>🖨️ Stampa QR</b> لتعلّقه في المحل. تصل الطلبات بحالة «da confermare» وتقرر أنت <b>✅ Accetta</b> أو <b>❌ Rifiuta</b>.',
  '<b>🌐 Cartella pubblica del sito</b>: رابط مجلد الموقع الذي ينتهي بـ <code>/pos/</code>. اكتب المجلد فقط دون order.html أو track.html، ولا تستخدم localhost.',
  'السطر الأخير: ✅ «Salvato su Supabase» يعني أن الإعداد يعمل على كل الأجهزة. ⚠️ «solo su questo dispositivo» يعني أنه يجب تشغيل <code>02_automation.sql</code> في Supabase.'],
  tip:'ابدأ بمفتاح واحد (مثلًا حالة «Pronto») وجرّبه على طلب حقيقي، ثم شغّل الباقي.',
  warn:'الطلب أونلاين يحتاج <code>03_online_orders.sql</code> والتقييمات تحتاج <code>04_feedback.sql</code>. وإذا ظهر تحذير بأن الرابط محلي، فاكتب العنوان العام للموقع أولًا.'};
 G.feedback={ic:'⭐',t:'تقييمات العملاء',sub:'Feedback clienti',col:'#b54708',
  what:'كل التقييمات التي أرسلها العملاء من الرابط، مع المتوسط وعدد الأصوات.',
  steps:['التقييمات الأقل من 4 نجوم تظهر بالأحمر وتصلك أنت فقط (ولا تذهب إلى جوجل).','<b>💬 Scrivi al cliente</b> يفتح واتساب برسالة جاهزة تعتذر وتسأل.','<b>✓ Gestito</b> بعد معالجة الشكوى، ويعود التقييم إلى اللون العادي.'],
  tip:'ردّ على التقييم المنخفض في اليوم نفسه، فهذه فرصة للحفاظ على العميل.',
  warn:'لو ظهرت رسالة «Tabella feedback non trovata» شغّل <code>04_feedback.sql</code> في Supabase.'};
 G.winback={ic:'💤',t:'العملاء الغائبون',sub:'Clienti inattivi',col:'#5925dc',
  what:'قائمة بالعملاء الذين كانوا يطلبون ثم انقطعوا، لتعيدهم برسالة واتساب.',
  steps:['اختر المدة من <b>Senza ordini da almeno</b> (من 21 إلى 90 يومًا).','القائمة مرتبة بالأكثر طلبًا (الأكثر وفاءً أولًا)، حتى 60 عميلًا.','لكل عميل: اسمه وهاتفه وعدد طلباته وآخر مرة. اضغط <b>Invia</b> لفتح واتساب بالرسالة، أو تجاهله.','العميل الذي أرسلت له يختفي من القائمة 30 يومًا.'],
  tip:'تحتوي الرسالة على رابط الطلب أونلاين إذا كان مفعّلًا، فشغّله أولًا.',
  warn:'لا تُرسل أي رسالة تلقائيًا. كل رسالة تُرسل بلمسة منك أنت.'};
 G.promo={ic:'🎁',t:'عرض الولاء (Promo)',sub:'Promo fedeltà · Asporto',col:'#16794b',
  what:'لكل مبلغ معيّن من البيتزا (للاستلام من المحل فقط) نقطة، ولكل عدد معيّن من النقاط مارجريتا هدية (بسعر 0). تُحتسب النقاط من رقم هاتف العميل على إجمالي مدة العرض.',
  steps:['<b>Promo attiva</b>: مفتاح تشغيل / إيقاف العرض.','<b>Dal</b> و <b>Al (incluso)</b>: أول يوم وآخر يوم للعرض (آخر يوم محسوب).','<b>€ di pizza per 1 punto</b>: كم يورو من البيتزا يحصل العميل بها على نقطة.','<b>Punti per 1 premio</b>: كم نقطة تعطي مارجريتا هدية.','السطر الذي تحته يخبرك هل العرض <b>مفعّل اليوم</b> أم لا (مغلق أو خارج التواريخ).','تُحفظ التعديلات بمجرد تغيير القيمة.'],
  tip:'يمكنك الاطلاع على الخصومات والهدايا المصروفة في تقارير الفترة.',
  warn:'العرض للاستلام من المحل فقط، ولا يشمل التوصيل ولا الطاولة.'};
 G.accessi={ic:'🛡️',t:'صلاحيات الموظفين',sub:'Accessi staff',col:'#b42318',
  what:'تحدد في أي أيام وأي ساعات يرى كل موظف الطلبات. يرى الحساب <b>فقط</b> الطلبات التي أُنشئت في الأيام والساعات المحددة. ويتغيّر اليوم عند الساعة <b>05:00</b> صباحًا. أما المدير (manager) فيرى كل شيء دائمًا.',
  steps:['<b>➕ إضافة موظف</b>: اكتب البريد الإلكتروني أو اخترته من القائمة المقترحة، ثم اضغط إضافة. في أول مرة يحصل على كل الأيام وكل الساعات.','<b>📅 أيام العمل</b>: علّم الأيام (من الاثنين إلى الأحد). اليوم المعلَّم ✅ والمغلق ⬜.','<b>🕐 ساعات العمل</b>: <b>من</b> و <b>إلى</b> لساعات العمل.','زر الحذف على بطاقة الموظف يزيله من القائمة فورًا.','<b>💾 حفظ · Salva</b>: يجب الضغط عليه بعد أي تعديل، وستظهر رسالة ✅ تم الحفظ.','إذا ظهر خطأ فافتح <b>◀ SQL</b> في الأسفل وانسخه ونفّذه مرة واحدة في Supabase.'],
  tip:'وزّع الموظفين حسب ورديتهم ليرى كل واحد طلبات ورديته فقط.',
  warn:'لا تنطبق الصلاحيات على المدير (manager). ولا يُحفظ أي تعديل إذا لم تضغط <b>Salva</b>.'};
 G.prenotazioni={ic:'🍽️',t:'حجوزات الطاولات',sub:'Prenotazioni tavoli',col:'#0f766e',
  what:'إدارة حجوزات الطاولات: ما يأتي منها أونلاين وينتظر تأكيدك، وما تسجّله أنت بالهاتف أو عند الكاشير.',
  steps:['<b>الفلاتر</b>: <b>Oggi</b> اليوم، <b>Domani</b> غدًا، <b>Prossimi</b> الـ 15 يومًا القادمة، <b>⏳ Da confermare</b> المنتظرة لتأكيدك، <b>🗑 Annullate</b> الملغاة.','<b>➕ Nuova prenotazione</b>: اكتب <b>Tavolo</b> (من 1 إلى 99)، <b>Persone</b>، <b>Data</b>، <b>Ora</b> (الافتراضي 20:00)، ثم <b>Nome</b> و <b>Telefono</b> و <b>Note</b>. مدة الحجز ساعة (60 دقيقة).','إذا كانت الطاولة محجوزة في هذا الوقت فسيُرفض الحجز ويظهر «Tavolo occupato».','أزرار كل حجز: <b>✅ Conferma</b> (للمنتظر)، <b>🔁 Tavolo</b> (تغيير الطاولة)، <b>❌ Rifiuta / Annulla</b>، <b>↩️ Ripristina</b> (للملغى)، <b>📞</b> اتصال، <b>💬 WhatsApp</b> مراسلة.','العلامات: <b>In attesa</b> منتظر، <b>Confermata</b> مؤكد، <b>Annullata</b> ملغى، وبجانبها المصدر (أونلاين / telefono).','الرقم الأحمر على أيقونة 🍽️ في Strumenti هو عدد الحجوزات المنتظرة.'],
  tip:'ابدأ كل يوم بفلتر <b>⏳ Da confermare</b> حتى لا يبقى حجز دون رد.',
  warn:'«Rifiuta» و «Annulla» يلغيان الحجز، وإذا أخطأت فاضغط <b>↩️ Ripristina</b> من فلتر الملغاة.'};

 var AU=[[/feedback/i,'feedback'],[/inattivi/i,'winback'],[/promo/i,'promo'],[/automazioni/i,'automazioni']];
 function mkBtn(key){var b=document.createElement('button');b.type='button';b.className='bp-rm';b.innerHTML='📖 Readme';b.title='دليل استخدام النافذة';b.onclick=function(e){e.stopPropagation();R.show(G[key]);};return b;}
 function mount(){
  document.querySelectorAll('.au-box').forEach(function(bx){
   if(bx.querySelector(':scope>.bp-rm'))return;var h=bx.querySelector('h2,h3');var t=h?h.textContent:'';var k=null;
   for(var i=0;i<AU.length;i++)if(AU[i][0].test(t)){k=AU[i][1];break;}
   if(k)bx.insertBefore(mkBtn(k),bx.firstChild);
  });
  var acc=E('bpAccBox');if(acc&&!acc.querySelector('.bp-rm')){var x=E('bpAccX');if(x&&x.parentNode)x.parentNode.insertBefore(mkBtn('accessi'),x);}
  var rh=document.querySelector('#resPanel .rp-h');if(rh&&!rh.querySelector('.bp-rm')){var nb=E('rpNew');rh.insertBefore(mkBtn('prenotazioni'),nb||null);}
  var ub=E('userBar');if(ub&&!E('bpStrRm')){var s=document.createElement('button');s.type='button';s.id='bpStrRm';s.className='secondary btn-sm';s.title='Readme · دليل قائمة Strumenti';s.onclick=function(e){e.stopPropagation();R.show(G.strumenti);};var acc=E('bpAccBtn');if(acc&&acc.parentNode===ub)ub.insertBefore(s,acc.nextSibling);else ub.insertBefore(s,ub.firstChild);}/* b38.148: ترتيب ثابت 🛡️ ثم 📖 مهما كان مين اتركّب الأول */
 }
 setInterval(mount,800);setTimeout(mount,500);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){try{mount();}catch(e){}});else try{mount();}catch(e){} /* b38.156 */
})();
