/* Nhận thông báo đẩy của /quan-tri khi trang đang đóng (2/1/2027). Chỉ hiện thông báo và mở trang, không giữ bản nhớ đệm nào nên web đổi là thấy ngay. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(String(d.t || 'TrungHieuStore'), { body: String(d.b || 'Mở trang quản trị để xem.'), icon: '/favicon-192.png', badge: '/favicon-192.png', lang: 'vi', data: { mo: /^(ch|bm)$/.test(d.mo) ? d.mo : '' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const mo = (e.notification.data || {}).mo || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => {
    const c = L.find((x) => new URL(x.url).pathname.startsWith('/quan-tri'));
    if (c) { c.postMessage({ mo }); return c.focus(); }
    return self.clients.openWindow('/quan-tri/' + (mo ? '#mo=' + mo : ''));
  }));
});
