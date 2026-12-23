self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){if(!/\/art_\w+\.js\?v=/.test(e.request.url))return;
e.respondWith(caches.match(e.request.url,{cacheName:'emberveil-art'}).then(function(hit){return hit||fetch(e.request)}))});
