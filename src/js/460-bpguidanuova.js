/* ===== b38.503 · الدليل على الشكل الجديد =====
   الكلام الجديد (مصري قصير / طلياني) بيتحط أول كل قسم، والشرح القديم بيفضل كامل تحته مقفول (t:'old' في 171). أي شاشة تتغيّر: عدّل سطرها هنا.
   الصيغة: [id، أيقونة، لون، تاب، عربي، طلياني، ملخص عربي، ملخص طلياني، [ [عربي، طلياني] … ]، تنبيه؟ [عربي، طلياني]] */
(function(){
 'use strict';
 var G = window.BP_GUIDE_DATA; if(!G || G.nuova) return; G.nuova = 1;
 var N = [
 ['nuovo','🛒','#b42318','new','أوردر جديد','Nuovo ordine','من أول الصنف لحد الحفظ','Dal prodotto al salvataggio',[
  ['اكتب الأوردر كله مختصر في خانة البحث: 2 mar 1 dia maxi senza cip 2 coca، وبعدها Enter. الأصفر ⇄ يعني فيه أكتر من صنف: دوس عليه يتغيّر، وهيفتكر اختيارك.','Scrivi tutto l’ordine abbreviato nella ricerca: 2 mar 1 dia maxi senza cip 2 coca, poi Invio. Il giallo ⇄ ha più prodotti possibili: toccalo per cambiare, e se lo ricorda.'],
  ['دوس على صورة الصنف يفتح ملفه: شيل مكوّن، زوّد، اكتب ملاحظة. مش بينزل السلة غير لما تدوس «ضيف».','Tocca la foto: si apre la scheda. Togli, aggiungi, scrivi una nota. Va nel carrello solo quando premi «Aggiungi».'],
  ['＋ على الصورة = يتضاف على طول من غير ما يفتح.','＋ sulla foto = lo aggiunge subito, senza aprire.'],
  ['🎧 = زبون قدامك أو على التليفون: البرنامج يسمع ويكتب الأوردر، وإنت تراجعه.','🎧 = cliente al banco o al telefono: il programma ascolta e scrive l’ordine, tu controlli.'],
  ['🛒 تحت: السلة. وهي فاضية بيبقى زرار صغير على التليفون.','🛒 in basso: il carrello. Se è vuoto, sul telefono è un pulsante piccolo.'],
  ['قبل الحفظ بتطلع شاشة مراجعة. دوس «تأكيد».','Prima di salvare c’è il controllo finale. Premi «Conferma».']]],
 ['ordini','📋','#175cd3','orders','الطلبات وشاشة الأوردر','Ordini e scheda ordine','كل أوردر سطر، والدوسة تفتح كل حاجة عنه','Ogni ordine è una riga: toccala e c’è tutto',[
  ['وقت ما تقفل أوردر كاش، دوس على الورقة اللي الزبون هيديهالك (20، 50…) والباقي يبان قدامك على طول.','Quando chiudi un ordine in contanti, tocca la banconota che ti dà (20, 50…) e vedi subito il resto.'],
  ['دوس على الأوردر: الحالة، الزبون، السواق، الطباعة، كود خصم، شكوى. الرجوع بيرجّعك خطوة.','Tocca l’ordine: stato, cliente, fattorino, stampa, codice sconto, reclamo. Indietro torna di un passo.'],
  ['تحت التوصيلة مكتوب «من 20 ← اديله 6»: ده الباقي اللي ياخده السواق معاه.','Sotto la consegna leggi «da 20 → dai 6»: è il resto che il fattorino porta con sé.'],
  ['🔍 جنب الجرس بيدوّر في كل حاجة: أوردر، زبون، صنف، إعداد.','🔍 accanto alla campanella cerca ovunque: ordini, clienti, prodotti, impostazioni.'],
  ['🔔 فيه المكالمات والمسودات والجاهز والشكاوى. من جواه تختار كل نوع: ساكت، صوت، ولا كلام.','🔔 raccoglie chiamate, bozze, pronti e reclami. Da lì scegli per ogni tipo: muto, suono o voce.'],
  ['🔪 تجهيزات الصبح بقى فيها كل مكونات المنيو، مقسومة أقسام. دوسة = جاهز، و🏷️ يطبع الملصق بمدته. و«📘 الدليل» فيه الحرارة والتبريد والمدد.', '🔪 Le preparazioni ora contengono tutti gli ingredienti del menu, divisi per gruppo. Un tocco = pronto, 🏷️ stampa l’etichetta con la durata. In «📘 Guida» trovi temperature, raffreddamento e durate.'],
  ['📣 رن على حد: من الجرس 🔔 أو الأدوات أو صفحة المندوب، اختار عمر أو أي زميل ودوس «رن دلوقتي». تليفونه يرن ويقول اسمك، ويرد بدوسة: جاي، دقيقتين، كلّمني.', '📣 Chiama un collega: dalla campana 🔔, dagli strumenti o dalla pagina del rider scegli la persona e tocca «Fai squillare». Il suo telefono squilla, dice il tuo nome e lui risponde con un tocco.'],
  ['🔥 التايمر بينده على كل اللي في الفرن بالاسم والعدد، وبيرن والشاشة مقفولة طول ما الصفحة مفتوحة وراها. البانينو والبيادينا دقيقة ونص، وبطاطس المنيو ليها تايمر لوحدها.', '🔥 Il timer chiama per nome e quantità tutto quello che è in forno e suona anche a schermo bloccato, se la pagina resta aperta dietro. Panino e piadina 1 minuto e mezzo; le patatine del menu hanno il loro timer.'],
  ['💊 التنبيهات بقت شريط صغير فوق: دوسة تفتح، سحبة تمشّيه، وفي المطبخ ما بتظهرش. تختار مواعيدها من 🔔 ثم «إيه يرن وإيه يسكت».', '💊 Gli avvisi sono una piccola striscia in alto: tocca per aprire, trascina per toglierla; in cucina non compaiono. Gli orari si scelgono da 🔔 «Cosa suona e cosa no».'],
  ['🏁 الخط الأصفر بيكمّل معاك وانت راجع لحد المحل، ولو أخدت شورت كات بيترسم من مكانك. «روح لـ…» تحت الخريطة تحط أي عنوان، زي البيت، والخط يوديك.', '🏁 La linea gialla continua anche al ritorno fino alla pizzeria e si ridisegna se prendi una scorciatoia. Con «Vai a…» sotto la mappa metti qualsiasi indirizzo, per esempio casa.'],
  ['⛔ لو الخط الأصفر داخل بيك شارع اتجاه واحد أو مقفول: «الشارع ده غلط» على الخريطة، اختار الشارع، والخط بيتغيّر على طول عندك وعند باقي السواقين.','⛔ Se la linea gialla ti manda in un senso unico o in una strada chiusa: «Strada sbagliata» sulla mappa, scegli la strada e la linea cambia subito per te e per gli altri fattorini.'],
  ['🧪 السمع اللايف (تجربة): من الأدوات، جرّبه من غير ما يلمس السلة، ولو عجبك شغّله على الأوردرات من نفس الشاشة.', '🧪 Ascolto live (prova): dagli Strumenti lo provi senza toccare il carrello; se ti piace lo accendi per gli ordini dalla stessa schermata.'],
  ['📡 مكانك: طول ما معاك توصيلة بيشتغل لوحده على تليفونك، حتى لو حد تاني هو اللي خرّج الأوردر. لو وقف هتلاقي شريط أحمر، دوسة عليه ترجّعه.','📡 Posizione: con una consegna in mano si accende da sola sul tuo telefono, anche se l’ordine lo fa partire un altro. Se si ferma compare una barra rossa: un tocco e riparte.'],
  ['🔒 أوردر لسه في المطبخ ما بيتقفلش «Ritirato» غير لما تأكد. ولو عدّلت أوردر مقفول، بيسألك يرجع للمطبخ ولا لأ.','🔒 Un ordine ancora in cucina non si chiude senza conferma. Se modifichi un ordine già chiuso, chiede se rimetterlo in cucina.'],
  ['🔪 تجهيزات الصبح: «حاجة النهاردة» ← تجهيز. كل صنف مكتوب جنبه يبقى جاهز منه كام حسب البيع الحقيقي وزحمة اليوم، ودوسة عليه = خلص. المدير من «اضبط» يغيّر أي رقم أو يزوّد صنف.','🔪 Preparazione: «La roba di oggi» → Prepara. Per ogni prodotto c’è quanto averne pronto, dalle vendite vere e dal giorno; un tocco = fatto. Il responsabile cambia i numeri da «Regola».'],
  ['🗺️ الخريطة ملء الشاشة: الأزرار بقت شريط واحد تحت، و«✕ اقفل» أو زرار الرجوع يرجّعك.','🗺️ Mappa a schermo intero: tutti i pulsanti in una barra sola; si esce con «✕ Chiudi» o con il tasto indietro.'],
  ['📸 الأوردر الكبير (من 80 €) في شاشة قفل الشنطة فيه «صوّر قبل ما تقفل». مش إجباري، وبتلاقي الصورة جوه الأوردر، وبتتمسح بعد 30 يوم.','📸 Per gli ordini grandi (da 80 €) nella chiusura della borsa c’è «Fotografa prima di chiudere». Non è obbligatorio: la foto resta nell’ordine e si cancella dopo 30 giorni.'],
  ['♨️ الأوردر الجاهز مكتوب عليه بقاله كام دقيقة. لو عدّى 12 دقيقة ينادي. تغيّر الرقم من 🔔.','♨️ Sull’ordine pronto leggi da quanti minuti aspetta. Oltre 12 minuti avvisa. Il numero si cambia da 🔔.'],
  ['⭐ تقييم أقل من 4 نجوم بيطلع للمدير على الشاشة أول ما ييجي: «افتح» أو «كلّمه».','⭐ Un voto sotto le 4 stelle appare subito al responsabile: «Apri» o «Scrivigli».']]],
 ['gruppo','👨‍🍳','#a85a00','orders','الدفعة','Il gruppo','تعلّم على اللي هيطلع دلوقتي، والبرنامج يقولك تقول إيه لمين','Scegli gli ordini che escono adesso e il programma ti dice cosa dire a chi',[
  ['علّم الأوردرات ودوس «اجمعهم»: يتقسموا بيتزايولو، كباب، بطاطس، مشروبات. «خلي بالك» فوق بالأحمر.','Segna gli ordini e premi «Raggruppa»: pizzaiolo, kebab, fritti, bibite. «Attenzione» è in alto, in rosso.'],
  ['🔊 بيقراها بصوت. «✓ اتقال» تقفل الجزء. لو زوّدت أوردر، بيقولك الزيادة بس.','🔊 la legge ad alta voce. «✓ Detto» chiude la parte. Se aggiungi un ordine ti dice solo le novità.'],
  ['📦 «رتّب الأوردرات»: بعد الفرن، علّم اللي حطيته في كل أوردر.','📦 «Componi gli ordini»: dopo il forno segna quello che hai messo in ognuno.'],
  ['الدفعة واحدة على كل الأجهزة: اللي تعلّمه هنا يبان على التابلت والمطبخ.','Il gruppo è lo stesso su tutti i dispositivi: quello che segni qui si vede sul tablet e in cucina.']]],
 ['sala2','📣','#c2410c','new','الصالة ونداء الأرقام','Sala e numeri','الزبون ياخد رقم وQR، وإنت تناديه بدوسة','Il cliente riceve numero e QR, tu lo chiami con un tocco',[
  ['📣 ← ⚙️: اختار الأيام والساعات اللي الصالة تشتغل فيها لوحدها (ويك إند، يوم عروض، أو ليلة واحدة لحد 3 الفجر).','📣 → ⚙️: scegli giorni e orari in cui la sala si accende da sola (fine settimana, giorno di offerte, o una sera fino alle 3).'],
  ['«خفيف»: الأوردر زي كل يوم من غير سؤال. «مناسبة»: بيسأل دفع ولا لأ مع كل أوردر.','«Leggera»: ordini come sempre, senza domande. «Evento»: chiede se ha pagato a ogni ordine.'],
  ['الأرقام فوق الأصناف في «جديد»: دوسة تنادي بعد ثانيتين، ودوسة تانية تلغي. الأخضر جاهز، دوس عليه يتسلّم أو يتنده تاني.','I numeri sono sopra i prodotti in «Nuovo»: un tocco chiama dopo 2 secondi, un altro annulla. Verde = pronto: tocca per consegnare o richiamare.'],
  ['التلفزيون: افتح sala.html ودوس «Avvia schermo» مرة. الأرقام بتفضل ظاهرة جنب العروض.','TV: apri sala.html e premi «Avvia schermo» una volta. I numeri restano sempre visibili accanto alle offerte.']]],
 ['banco','🍕','#b3261e','kitchen','شاشة البيتزايولو والكباب','Schermo pizzaiolo e kebab','اللي عليه دلوقتي، واللي جاي','Cosa fare adesso e cosa arriva',[
  ['«دلوقتي» بيجمع لوحده اللي وقته جه: كام بالينة، كام بانينو، كام بطاطس.','«Adesso» raccoglie da solo quello che è ora di fare: palline, panini, patatine.'],
  ['الرادار: كام حاجة جاية النهارده، شفت النهار لوحده وشفت بالليل لوحده.','Il radar: quanta roba arriva oggi, turno di giorno e turno di sera separati.'],
  ['🔊 جوه ⏲️: الكلام والجرس كل واحد له درجة، ومضخم للكلام، و8 نغمات (تنفع نغمة لكل قسم). الجرس بيوطى لوحده وقت الكلام.','🔊 dentro ⏲️: volume di voce e suoneria separati, amplificatore della voce e 8 suonerie (anche una per reparto). Mentre parla la suoneria si abbassa.'],
  ['❄️ 📋 ← التلاجات: بص على الترمومتر ودوس على الرقم، اتسجل بالوقت والاسم. لو برّه الحد يسألك عملت إيه. «سجل الشهر» يتطبع.','❄️ 📋 → Frigo: leggi il termometro e tocca il numero, resta scritto con ora e nome. Fuori limite chiede cosa hai fatto. Il «Registro del mese» si stampa.'],
  ['🏷️ الملصقات: اختار المنتج، «فتحته» أو «عملته»، واطبع. اللي مدته تخلص النهارده ينبّهك عليه في 🔔.','🏷️ Etichette: scegli il prodotto, «aperto» o «preparato», e stampa. Quello che scade oggi lo trovi in 🔔.'],
  ['🗂️ «ملف التفتيش HACCP» من الأدوات أو من 📘 الدليل: 8 حاجات لازم تكون جاهزة لو جه تفتيش. سجّل أي مشكلة واتحلت إزاي، والتدريب، والموردين، واطبع الملف كله وامضيه.','🗂️ «Fascicolo HACCP» dagli strumenti o dalla 📘 Guida: 8 cose da avere pronte se arriva un controllo. Segna problemi e soluzioni, formazione e fornitori, poi stampa tutto e firma.'],
  ['«كله مع بعض»: لما البيتسايولو يدخّل آخر بيتزا في الأوردر، الكباب يتقال له «نزّل البطاطس دلوقتي» عشان يطلعوا مع بعض، والعكس. تقفلها من ⏲️ ← ✏️.','«Tutto insieme»: quando entra l’ultima pizza dell’ordine, il kebab sente «butta giù le patatine adesso» così escono insieme, e viceversa. Si spegne da ⏲️ → ✏️.'],
  ['🙂 «الوضع السهل» من ⚙️ في شاشة المحطة: أوردر واحد بخط كبير، والصوت بيقراه، ودوسة «خلص» تجيب اللي بعده. ولما مفيش أوردرات: «نجهّز الحاجة، واحدة واحدة» بيسأل عن كل حاجة لوحدها، وترد بدوسة أو بصوتك من 🎙️.','🙂 «Schermo facile» da ⚙️ nella schermata della postazione: un ordine alla volta a caratteri grandi, letto a voce; «Pronto» passa al prossimo. Senza ordini: «Prepariamo, una cosa alla volta» chiede ogni cosa da sola; rispondi con un tocco o a voce con 🎙️.'],
  ['🎙️ «نداء الفرن بصوتك» من الأدوات (للمدير): قول 14 كلمة، كل واحدة لوحدها، والتسجيل بيقف لما تسكت. بعدها التايمر ينادي بصوتك على كل أجهزة المطبخ، وتتحكم فيه من الإعدادات ← «النداء بصوتي»: مقفول، شغال، أو إجباري على كل الأجهزة.','🎙️ «La mia voce al forno» da Strumenti (responsabile): registra 14 parole, una alla volta; si ferma da sola quando taci. Poi il timer chiama con la tua voce su tutti i dispositivi di cucina; si regola in Impostazioni → «La mia voce»: spenta, accesa o obbligatoria su tutti.'],
  ['«فاضل كام بالينة»: عدّ الصبح وبالليل من 📋، والبرنامج ينقّص لوحده مع كل أوردر (الماكسي بـ3) وينبّهك لما يقل.','«Restano»: conta i panetti mattina e sera da 📋, poi scala da solo a ogni ordine (la maxi vale 3) e avvisa quando sono pochi.'],
  ['🛢️ الزيت: كل ▶ مقليات = نزلة. بيفكّرك تصفّي كل 7 أيام أو 90 نزلة، وتغيّر كل 14 يوم أو 180. الأرقام بتتعدل من جوه.','🛢️ Olio: ogni ▶ di fritti = un cestello. Ricorda di filtrare ogni 7 giorni o 90 cestelli e di cambiare ogni 14 giorni o 180. I numeri si cambiano lì dentro.'],
  ['الحساسية ومن غير جلوتين بيطلعوا فوق في «خلي بالك».','Allergie e senza glutine compaiono in alto in «Attenzione».']]],
 ['piano','🧭','#0f766e',0,'الخطة والفرن','Piano e forno','تبدأ إيه الأول عشان كله يطلع في وقته','Da cosa iniziare perché tutto esca in orario',[
  ['«ابدأ دلوقتي» فوق: اللي لازم يبدأ في اللحظة دي.','«Inizia adesso» in alto: quello che va iniziato in questo momento.'],
  ['الفرن التاني بيتحسب لوحده في الأيام والساعة اللي إنت محددها في إعدادات الخطة.','Il secondo forno conta da solo nei giorni e nell’ora che hai scelto nelle impostazioni del piano.'],
  ['👥 «مين شغال»: افتح أو اقفل كل واحد، ودوس على شغله (كاسا، بنك، فرن، كباب، توصيل). للنهارده بس.','👥 «Chi lavora»: accendi o spegni ogni persona e tocca cosa fa (cassa, banco, forno, kebab, consegne). Solo per oggi.'],
  ['دوس على الاسم: وقت تاني بعد الراحة، بييجي أنهي أيام، وشغله يروح لمين لما ما يبقاش موجود. اللي شغله الفرن بس بيشغّل الفرن التاني.','Tocca il nome: secondo orario dopo la pausa, i giorni in cui viene e chi fa il suo lavoro quando non c’è. Chi fa solo il forno accende il secondo forno.'],
  ['«قول للزبون» فوق زراير السلة: أول ميعاد يلحق فعلاً. ولو أوردر هيتأخر، «بلّغ الزبون» بتجهّز الرسالة وبتغيّر الميعاد.','«Di’ al cliente» sopra i tasti del carrello: il primo orario possibile davvero. Se un ordine tarda, «Avvisa il cliente» prepara il messaggio e cambia l’orario.'],
  ['لما اللي بيوصّل يخرج، الخطة بتحسب على اللي فاضل جوه، وبتقولك لو أوردر هيتأخر وكام دقيقة.','Quando chi consegna esce, il piano conta solo chi resta dentro e avvisa se un ordine tarda e di quanto.'],
  ['⏲️ التايمر: دوسة على الصورة تشغّله ويقفل لوحده. كذا واحد مع بعض عادي، وكل واحد له كارت وينطق باسمه. ونفس الزرار ▶ جنب كل صنف في الأوردر: دوسة = بدأت فيه، ولما يرن «✓ خلصت» يعلّمه لوحده. و«🔥 كله في الفرن» يدخّل بيتزات الأوردر كلها مرة واحدة. ✏️ تغيّر الاسم والوقت والصورة.','⏲️ Timer: un tocco sulla foto e parte. Anche più insieme: ognuno ha la sua scheda e dice il nome. Lo stesso ▶ è accanto a ogni articolo: tocco = iniziato, e quando suona «✓ Fatto» lo spunta da solo. «🔥 Tutte in forno» avvia tutte le pizze dell’ordine. ✏️ per nome, tempo e foto.'],
  ['🔔 «أنا تحت» بيرنّ على تليفون الزبون بعد ما الأوردر يخرج. لو لسه ما خرجش، بيقولك السبب ويسألك.','🔔 «Sono qui» fa squillare il telefono del cliente quando l’ordine è in viaggio. Se non è partito, te lo dice.'],
  ['«إلغاء التعديل» جنب الحفظ: يخرّجك والأوردر زي ما كان.','«Annulla modifica» accanto a Salva: esci e l’ordine resta com’era.'],
  ['إعدادات الخطة: عدّل براحتك، ومفيش حاجة بتتسجل غير لما تدوس «احفظ الكل».','Impostazioni del piano: modifica con calma, si salva solo con «Salva tutto».']]],
 ['giro','🛵','#1a5fb4','orders','قفل الشنطة والجيرو','Chiudi la borsa e giro','من الشنطة لحد باب الزبون، وإنت اللي بتوزّع','Dalla borsa alla porta del cliente: distribuisci tu',[
  ['👜 على التوصيلة: علّم اللي جوه الشنطة، المشروبات بلون. «مقفولة وجاهزة» بتبلّغ باقي الأجهزة.','👜 sulla consegna: segna cosa c’è dentro, le bibite sono colorate. «Chiusa e pronta» avvisa gli altri dispositivi.'],
  ['زرار «الجيرو والخروج»: علّم على التوصيلات واختار مين ياخدها. مفيش توزيع لوحده.','Pulsante «Giro e uscite»: segna le consegne e scegli chi le porta. Niente assegnazioni automatiche.'],
  ['«رتّب المشوار»: Google بمفتاحك، أو البرنامج من غير مفتاح على الشوارع والاتجاه الواحد. موجود في الجيرو والسواقين ووضع العربية، وعند السواق كمان.','«Ordina le tappe»: Google con la tua chiave, oppure il programma senza chiave, su strade e sensi unici veri. È in Giro, Autisti e modalità auto, anche per l’autista.'],
  ['اللي في الطريق بيترتب من مكان السواق دلوقتي، وجنب كل زبون وقت الوصول المتوقع.','Chi è già in viaggio viene ordinato da dove si trova, con l’ora prevista per ogni cliente.'],
  ['«ابعته واتساب» بيبعت الجيرو كله لرقم السواق، و«انقله لحد تاني» بينقل الجيرو بدوستين وفيه زرار رجوع.','«Manda su WhatsApp» invia tutto il giro all’autista, «Passa a un altro» lo sposta in due tocchi e si può annullare.'],
  ['«مين موجود؟»: افتح السواقين اللي معاك النهارده بس.','«Chi c’è?»: accendi solo gli autisti di oggi.'],
  ['في خريطة السواقين دوس على اسم تتابعه لوحده بطريقه ومحطاته، أو «الكل».','Nella mappa autisti tocca un nome per seguirlo con strada e tappe, oppure «Tutti».'],
  ['«خرج بـ» لما السواق يطلع. اللوحة بتقولك اللي اتأخر وراجع حوالي امتى.','«È partito con» quando il fattorino esce. Il pannello mostra i ritardi e l’ora di rientro prevista.'],
  ['اللي في الطريق في جزء لوحده، والترتيب والمابس للي لسه جوه بس. لو زوّدت عن العدد المسموح بيسألك.','Le consegne in viaggio stanno a parte: ordine e Maps valgono solo per quelle ancora dentro. Se superi il massimo, chiede conferma.'],
  ['🔔 «أنا تحت»: وإنت عند الباب، دوسة تبلّغ الزبون على صفحة التتبع. هو يرد: نازل، دقيقتين، أو رن الجرس.','🔔 «Sono qui»: quando arrivi, un tocco avvisa il cliente sulla pagina di tracciamento. Lui risponde: scendo, due minuti o suona.'],
  ['📋 «رحلات النهارده»: كل خروجة برقمها، خرج إمتى وآخر تسليم إمتى. بتتسجل لوحدها.','📋 «Giri di oggi»: ogni uscita col suo numero, ora di partenza e ultima consegna. Si segna da solo.']],
  ['مفتاح جوجل محفوظ على كل جهاز لوحده: التطبيق وكروم كل واحد محتاج يتكتب فيه.','La chiave Google resta su ogni dispositivo: va inserita sia nell’app sia in Chrome.']],
 ['auto','🚗','#14602f',0,'وضع العربية والصوت','Modalità auto e voce','كارت واحد: اعمل ده دلوقتي','Una scheda sola: fai questo adesso',[
  ['الكارت الكبير بالأولوية: مسودة مكالمة، مكالمة فايتة، التوصيلة اللي معاك، وبعدها الجاية.','La scheda grande segue la priorità: bozza da telefonata, chiamata persa, consegna in corso, la prossima.'],
  ['🎤 دوسة واحدة وقول: الجاية · سلّمت · خرجت · اتصل · وصّلني · الباقي · العنوان · المحل · ميعاد · المسودة.','🎤 un tocco e di’: prossima · consegnato · parto · chiama · portami · resto · indirizzo · negozio · quanto tempo · bozza.'],
  ['اللي بيغيّر حاجة (سلّمت، خرجت، ابعته للمحل) بيسألك الأول. من غير «أيوه» مش بيعمل حاجة.','Quello che cambia qualcosa (consegnato, parto, manda in negozio) chiede conferma. Senza un «sì» non fa niente.']],
  ['اللمس وإنت واقف بس.','Tocca lo schermo solo da fermo.']],
 ['chiamate','📞','#5925dc','orders','المكالمات','Chiamate','مفيش مكالمة تضيع','Nessuna chiamata persa',[
  ['«مكالمات مستنية قرارك»: كل مكالمة من غير أوردر كارت. كلّمه، ابعتله المنيو، أو قول كان بيسأل على إيه.','«Chiamate da decidere»: una scheda per ogni chiamata senza ordine. Richiama, manda il menu o segna cosa chiedeva.'],
  ['الإعدادات ← «سمع إيه واتحفظ إيه»: كل أوردر بالصوت أو بالصورة، والكلمة اللي تصلّحها البرنامج يفتكرها على كل الأجهزة.','Impostazioni → «Cosa ha capito»: ogni ordine a voce o da foto; la parola che correggi resta imparata su tutti i dispositivi.'],
  ['المكالمة المسجّلة بتتحول مسودة أوردر. الخضرا واضحة، الصفرا راجعها الأول.','La chiamata registrata diventa una bozza d’ordine. Verde: chiara. Gialla: controllala prima.']]],
 ['clienti','👥','#7a4a12',0,'الزباين','Clienti','دفتر واحد، وملف لكل زبون','Una rubrica sola, una scheda per cliente',[
  ['«دليل التليفون» من «أخرى»: دوّر بالاسم أو الشارع، أو دوس على زرار الأرقام الأخضر واكتب الرقم. الدوسة على الزبون بتفتح ملفه: آخر أوردر، اللي عليه، حساسيته، وكل حاجة تخصه.','«Rubrica» da Altro: cerca per nome o via, oppure tocca il tastierino verde e scrivi il numero. Tocca il cliente per la sua scheda: ultimo ordine, conti aperti, allergie e tutto il resto.'],
  ['دوس على الزبون: أوردراته، حسابه، شكاويه، كود خصم، واتساب.','Tocca il cliente: ordini, conto aperto, reclami, codice sconto, WhatsApp.'],
  ['«منيو الواتساب»: لينك يختار منه ويبعتلك الرسالة. الصقها في الأوردر الذكي وتتقري بالظبط.','«Menu WhatsApp»: un link dove sceglie e ti manda il messaggio. Incollalo nell’ordine smart: viene letto esatto.'],
  ['حساب ما اتدفعش: لما يدفع، الفلوس تدخل درج النهارده.','Conto non pagato: quando paga, i soldi entrano nella cassa di oggi.']]],
 ['cassa','💰','#067647','cassa','الكاسا','Cassa','5 خطوات من الفتح للقفل','5 passi dall’apertura alla chiusura',[
  ['الفكة بتيجي من آخر قفلة. عدّل لو غلط.','Il fondo arriva dall’ultima chiusura. Correggilo se è sbagliato.'],
  ['كل رقم بتدوس عليه بيفتح الأوردرات اللي عاملاه.','Ogni numero che tocchi apre gli ordini che lo compongono.'],
  ['المصاريف بلوحة أرقام، والعدّ بالورق والفكة.','Le spese si scrivono col tastierino, il conteggio è per banconote e monete.'],
  ['🎫 Buoni pasto بتتكتب مع الدفع، والباقي كاش أو بطاقة بيتحسب لوحده.','🎫 I buoni pasto si segnano al pagamento: il resto in contanti o carta si calcola da solo.'],
  ['في خطوة «قفل»: «قبل ما تقفل» فيها اليوميات والعجين بدوسة.','Nel passo «Chiudi»: «Prima di chiudere» apre paghe e impasto con un tocco.'],
  ['👷 اليوميات: اللي باليومية افتح مفتاحه، واللي بالساعة اختار كام ساعة. «ياخد من الدرج» بيسجل السحب.','👷 Paghe: chi è a giornata si accende, per chi è a ore scegli quante ore. «Prende dal cassetto» registra il prelievo.']]],
 ['magazzino','📦','#1c6b45','inventory','المخزون والمشتريات','Magazzino e acquisti','ناقص إيه النهارده، وتشتري منين','Cosa manca oggi e dove comprarlo',[
  ['صوّر الفاتورة: السطور الواضحة بتبقى سطر واحد بعلامة ✓، واللي ناقصه وزن أو ربط بيفتح لوحده باللون الأصفر.','Fotografa lo scontrino: le righe chiare restano chiuse con ✓, quelle a cui manca qualcosa si aprono in giallo.'],
  ['دوس على الصنف: الرصيد، آخر سعر شرا، المورد، وفي أنهي وصفات.','Tocca l’articolo: giacenza, ultimo prezzo, fornitore e ricette che lo usano.'],
  ['«محتاج جرد» معناها الرصيد نزل تحت الصفر: عدّه واكتب الحقيقي.','«Da contare» vuol dire che la giacenza è andata sotto zero: conta e scrivi il numero vero.'],
  ['الإضافات والشيل («+ Brie»، «senza Cipolla»، «Doppia») بيتحسبوا في المخزون، وفي النص ونص بنص الكمية.','Aggiunte e senza («+ Brie», «senza Cipolla», «Doppia») contano nel magazzino; su una metà, mezza quantità.']]],
 ['menu','🍕','#c8281e','menu','المنيو','Menu','البحث الأول، وملف لكل صنف','Prima cerca, poi una scheda per prodotto',[
  ['دوس على الصنف: السعر، المكونات، الوصفة والتكلفة، الاسم الصوتي. مفيش حاجة تتغيّر غير لما تدوس «احفظ».','Tocca il prodotto: prezzo, ingredienti, ricetta e costo, nome a voce. Non cambia niente finché non premi «Salva».'],
  ['«خلصان النهارده» بيقفله في البرنامج وفي صفحة الزبون.','«Esaurito oggi» lo segna nel programma e nella pagina clienti.']]],
 ['allergeni','⚠️','#b42318','menu','الحساسية','Allergeni','الزبون بيشوف اللي إنت أكّدته بس','Il cliente vede solo quello che confermi tu',[
  ['الإعدادات ← الحساسية (أو المنيو ← ⋯). «اعتمد اللي اتراجعوا» مرة واحدة، وبعدها «📷 صوّر الملصقات»: البرنامج يقراها وإنت تأكّد.','Impostazioni → Allergeni (o Menu → ⋯). Prima «Approva i già controllati», poi «📷 Fotografa le etichette»: il programma legge, tu confermi.'],
  ['🖨️ «كتاب الحساسية واليافطة»: اطبعهم وحطهم في المحل. أي تغيير في المنيو أو ماركة = اطبع الكتاب تاني.','🖨️ «Libro degli allergeni e cartello»: stampali e tienili nel locale. Se cambi menu o marca, ristampa il libro.'],
  ['الزبون بيشوف المؤكد على طول، واللي لسه ملصقه ما اتصورش بيتقال عليه «ممكن فيه… اسألنا».','Il cliente vede subito ciò che è sicuro; per ciò che manca legge «possibili… chiedi a noi».'],
  ['الزبون اللي يكتب حساسيته: بتطلع كبيرة على ورقة المطبخ.','Se il cliente scrive la sua allergia, esce in grande sul foglio della cucina.']],
  ['غيّرت مورد أو نوع؟ راجع الملصق وأكّد من جديد.','Hai cambiato fornitore o marca? Rileggi l’etichetta e conferma di nuovo.']],
 ['online','🌐','#1d4ed8','settings','الأوردر الأونلاين','Ordini online','اللي الزبون بيشوفه، واللي بيوصلك','Cosa vede il cliente e cosa arriva a te',[
  ['الفتح والقفل والساعات من الإعدادات ← الأتمتة.','Accensione e orari: Impostazioni → Automazioni.'],
  ['الأوردر بيوصل مستني موافقتك، ومش بيتعمل قبل ما تأكده.','L’ordine arriva in attesa: non parte finché non lo confermi.']]],
 ['schermo','🖥️','#0b7285','settings','شاشة الزبون','Schermo cliente','جهاز قدام الزبون يراجع عليه ويأكد','Un dispositivo davanti al cliente, per controllare e confermare',[
  ['الإعدادات ← شاشة الزبون: افتح اللينك أو صوّر الكود من الجهاز التاني.','Impostazioni → Schermo cliente: apri il link o inquadra il codice dall’altro dispositivo.'],
  ['وقت المراجعة الزبون يدوس «Va bene, confermo» أو «C’è un errore»، ورده بيبان عندك. الحفظ إنت اللي بتدوسه.','Al controllo il cliente preme «Va bene, confermo» o «C’è un errore» e lo vedi subito. Il salvataggio resta a te.']]],
 ['voti','⭐','#b7791f','orders','الشكاوى وآراء الزباين','Reclami e recensioni','كل رأي مربوط بأوردره','Ogni parere è legato al suo ordine',[
  ['الشكوى سطر، والدوسة تفتح التفاصيل والأوردر وملف الزبون.','Il reclamo è una riga: toccala e trovi dettagli, ordine e cliente.'],
  ['صفحة التقييم بتسأل عن كل قسم لوحده: بيتزا، كباب، توصيل.','La pagina di valutazione chiede di ogni reparto: pizza, kebab, consegna.']]],
 ['report','📊','#6941c6','analytics','التقارير','Report','فترة واحدة فوق، وكل رقم يفتح أصله','Un periodo in alto, ogni numero apre la sua origine',[
  ['اختار اليوم أو الأسبوع أو الشهر أو تاريخ. المقارنة بنفس الوقت من الفترة اللي قبلها.','Scegli giorno, settimana, mese o data. Il confronto è alla stessa ora del periodo prima.'],
  ['⏱️ «المواعيد والسرعة»: كام توصيلة وصلت في ميعادها، أصعب ساعة، المتأخر واحد واحد، والسواق بياخد قد إيه. أول كل أسبوع الجرس يفكّرك بيها.','⏱️ «Puntualità e velocità»: quante consegne in orario, l’ora più difficile, i ritardi uno per uno e quanto dura il viaggio. A inizio settimana te lo ricorda la campanella.'],
  ['«الشهر» ثم «بونات الشهر»: كام بون وبكام، يوم بيوم، وتطبعه أو تبعته.','«Mese», poi «Buoni pasto del mese»: quanti, di che valore, giorno per giorno, da stampare o inviare.']]],
 ['autisti','🛵','#1a5fb4','drivers','السائقين','Autisti','الخريطة فوق، وسطر لكل سواق','Mappa in alto, una riga per fattorino',[
  ['دوس على السواق: معاه إيه، حسابه، اتصل بيه.','Tocca il fattorino: cosa porta, il suo conto, chiamalo.']]],
 ['stampa','🖨️','#475467','settings','الطباعة','Stampa','طابعة افتراضية ثابتة لكل جهاز','Una stampante predefinita per dispositivo',[
  ['«صمّم الوصل» من الإعدادات: من ورقة لـ4 ورقات، ولكل يوم لوحده. كل ورقة تختار أقسامها وترتيبها وخطها، زي المقليات لوحدها أو المشاريب مع المطبخ. جرّبه على الطابعة الأول.','«Disegna lo scontrino» nelle impostazioni: da uno a quattro fogli, giorno per giorno. Per ogni foglio scegli parti, ordine e carattere. Prima fai una prova di stampa.'],
  ['من نفس الشاشة: كبّر أو صغّر اسم البيتزا، خلّيه عادي أو تقيل أو مايل، ووسّع حروفه، وعناوين الأقسام أبيض على أسود. «Esce dal forno» محسوب من الخطة.','Nella stessa schermata: nome della pizza più grande o più piccolo, normale, grassetto o corsivo, lettere più larghe, titoli bianchi su nero. «Esce dal forno» lo calcola il Piano.'],
  ['المكوّنات: 7 أشكال (مربعات، أبيض على أسود، عمودين…) بحجمها وخطها. و«عدد الورق حسب نوع الأوردر»: الاستلام والتافولو ورقة واحدة، والتوصيل زي اليوم، وتقدر تغيّرهم.','Ingredienti: 7 aspetti (etichette, bianco su nero, due colonne…) con misura e carattere. «Fogli per tipo di ordine»: ritiro e tavolo su un foglio solo, consegna come il giorno; si cambia da lì.'],
  ['🖨️ من شاشة الأوردر: الورق قدامك زي ما هيطلع. اختار للأوردر ده بس: ورقة واحدة أو مقسّم، أطبع إيه (البيتزا، المطبخ، الزبون)، المكوّنات، الأسعار، وكام نسخة. 📌 تخلّي اختيارك دايم.','🖨️ dalla scheda ordine: vedi i fogli come usciranno. Scegli solo per quell’ordine: un foglio o divisi, cosa stampare (pizza, cucina, cliente), ingredienti, prezzi e copie. 📌 rende fissa la scelta.'],
  ['من التطبيق: مباشر على الطابعة. من كروم: عن طريق RawBT.','Dall’app: diretta alla stampante. Da Chrome: tramite RawBT.'],
  ['«الطباعة وقت البداية» مقفولة في الأول. لو فتحتها، الورقة بتطلع لما ييجي وقت الأوردر.','«Stampa all’ora di inizio» parte spenta. Se l’accendi, il foglio esce quando è ora di iniziare.']]],
 ['permessi','🛡️','#b42318','settings','الموظفين والصلاحيات','Staff e permessi','كل واحد يشوف شغله بس','Ognuno vede solo il suo lavoro',[
  ['الإعدادات ← صلاحيات الحسابات: الأيام والساعات والمسموح لكل واحد. الحفظ لكل واحد لوحده.','Impostazioni → Accessi staff: giorni, orari e permessi. Si salva uno alla volta.'],
  ['خزنة المالك: كود لكل حساب، وأقصى خصم للكاشير.','Cassaforte del titolare: codice per ogni account e sconto massimo del cassiere.']]]
 ];
 var by = {}; G.sections.forEach(function(s){ by[s.id] = s; });
 var out = N.map(function(x){
  var s = by[x[0]], b = [{t: 'steps', items: x[8].map(function(i){ return {ar: i[0], it: i[1]}; })}]; if(x[9]) b.push({t: 'warn', ar: x[9][0], it: x[9][1]}); if(s){ b.push({t: 'old', blocks: s.blocks}); delete by[x[0]]; }
  return {id: x[0], icon: x[1], color: x[2], tab: x[3] || null, title: {ar: x[4], it: x[5]}, summary: {ar: x[6], it: x[7]}, blocks: b};
 });
 G.sections.forEach(function(s){ if(by[s.id]) out.push(Object.assign({}, s, {blocks: [{t: 'old', blocks: s.blocks}]})); });
 G.sections = out; G.version = '3.0'; G.updated = '2026-12-25';
 G.changelog.push({date: '2026-12-24', ver: '3.0', ar: 'الدليل على الشكل الجديد: كلام قصير لكل شاشة، والشرح القديم بتفاصيله تحت كل قسم.', it: 'Guida sul nuovo aspetto: poche righe per ogni schermata, con i dettagli precedenti in fondo a ogni sezione.', sections: []});
})();
