/* v2 16.12.2026 new logo. sw.js – lets phones and computers install the app (no offline data; always fetches fresh pages). */
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){ /* network only */ });
