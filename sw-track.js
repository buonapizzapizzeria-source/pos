/* Service worker minimo di track.html: avviso «È pronto», anche con la pagina in secondo piano (push dal server). Nessuna cache. */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('push', function(e){
  var d = {}; try{ d = e.data ? e.data.json() : {}; }catch(x){}
  e.waitUntil(self.registration.showNotification(d.title || '🔔 È PRONTO!', {
    body: d.body || '', tag: 'bp-pronto', renotify: true, requireInteraction: true,
    vibrate: [600, 200, 600, 200, 600, 200, 900],
    data: {url: new URL('track.html' + (d.t ? '?t=' + encodeURIComponent(d.t) : ''), self.registration.scope).href}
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
