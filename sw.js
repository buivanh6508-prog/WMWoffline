// Lưu game vào máy để chơi không cần mạng.
// Đổi số phiên bản khi cập nhật game để máy bạn bè tải bản mới.
const VER = 'ca-sau-vo-v1';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Mở bằng bản đã lưu cho nhanh, đồng thời tải bản mới ngầm khi có mạng.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(VER).then(async cache => {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      const net = fetch(e.request).then(res => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(e.request, res.clone());
        return res;
      }).catch(() => hit || (e.request.mode === 'navigate' ? cache.match('./index.html') : undefined));
      return hit || net;
    })
  );
});
