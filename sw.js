// 한 번 연 뒤에는 인터넷이 끊겨도 앱이 열리게 한다. 한글 자료는 문자인식 프로그램이 따로 저장한다.
const NAME = 'reading-quotes-v2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('reading-quotes-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // 새 판이 있으면 새 판을, 끊겼으면 저장해 둔 것을 쓴다
    // 브라우저가 10분쯤 옛 판을 들고 있으므로 늘 서버에 새것인지 묻는다
    e.respondWith(fetch(e.request.url, {cache: 'no-cache'}).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true})));
  } else if (u.host === 'search1.kakaocdn.net') {
    // 한 번 본 표지는 인터넷이 끊겨도 보인다. 다른 곳의 그림이라 내용을 읽을 수는 없고 보이기만 한다
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); }
      return r;
    })));
  } else if (u.host === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); }
      return r;
    })));
  }
});
