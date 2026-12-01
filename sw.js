// 틈시간 서비스 워커 — 화면이 꺼져 있어도 푸시 알림을 띄운다. (화면 캐시는 하지 않음: 배포하면 바로 새 버전)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data ? e.data.text() : '' };
  }
  e.waitUntil(
    self.registration.showNotification(d.title || '틈시간', {
      body: d.body || '정한 공부 시간이 끝났어요',
      tag: d.tag, // 반복 알림마다 다른 tag → 매번 소리가 난다
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      requireInteraction: true,
      data: { url: self.registration.scope },
    }),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow((e.notification.data && e.notification.data.url) || './');
    }),
  );
});
