// 환생했더니 무림에 떨어졌다 V14.1 — GitHub Pages용 최소 서비스 워커 (캐시 없음 · 네트워크 그대로)
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) { /* 네트워크 기본 동작 유지 */ });
