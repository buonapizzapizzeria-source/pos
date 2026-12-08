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
      vibrate: [600, 200, 600, 200, 600, 200, 900], data: {url: url}
    });
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = e.notification.data && e.notification.data.url;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(l){
    for(var i = 0; i < l.length; i++) if(url && l[i].url === url && l[i].focus) return l[i].focus();
    return url ? self.clients.openWindow(url) : null;
  }));
});
