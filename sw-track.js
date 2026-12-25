/* Service worker minimo di track.html: avviso «È pronto», anche con la pagina in secondo piano (push dal server). Nessuna cache. */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('push', function(e){
  var d = {}; try{ d = e.data ? e.data.json() : {}; }catch(x){}
  var url = new URL('track.html' + (d.t ? '?t=' + encodeURIComponent(d.t) : ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(l){
    /* pagina ancora viva in sottofondo: risuona la suoneria lunga, anche ad ogni «Richiama» */
    l.forEach(function(c){ if(d.t && c.url.indexOf(encodeURIComponent(d.t)) >= 0) c.postMessage({type: 'bp-call', c: d.c}); });
    return self.registration.getNotifications();
  }).then(function(old){
    old.forEach(function(n){ n.close(); });
    /* etichetta sempre nuova: il telefono suona e vibra ogni volta */
    return self.registration.showNotification(d.title || '🔔 È PRONTO!', {
      body: d.body || '', tag: 'bp-pronto-' + Date.now(), requireInteraction: true,
      vibrate: [600, 200, 600, 200, 600, 200, 900], silent: false, data: {url: url},
      actions: /^d/.test(String(d.c)) ? [{action: 'scendo', title: '🏃 Scendo'}, {action: 'due', title: '⏱️ 2 minuti'}] : []
    });
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = e.notification.data && e.notification.data.url, act = e.action;
  /* b38.541: risposta direttamente dalla notifica */
  if(url && act) return e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(l){
    for(var i = 0; i < l.length; i++) if(l[i].url.split('&r=')[0] === url){ l[i].postMessage({type: 'bp-door', r: act}); return l[i].focus ? l[i].focus() : null; }
    return self.clients.openWindow(url + '&r=' + act);
  }));
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(l){
    for(var i = 0; i < l.length; i++) if(url && l[i].url === url && l[i].focus) return l[i].focus();
    return url ? self.clients.openWindow(url) : null;
  }));
});
