/* Service worker minimo di track.html: solo per mostrare l'avviso «È pronto» (Android). Nessuna cache. */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = e.notification.data && e.notification.data.url;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(l){
    for(var i = 0; i < l.length; i++) if(url && l[i].url === url && l[i].focus) return l[i].focus();
    return url ? self.clients.openWindow(url) : null;
  }));
});
