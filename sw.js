// 오프라인에서도 열리게 앱 파일을 저장해 둔다. 파일을 고치면 버전 숫자를 올린다.
const APP = 'wordforest-app-80ff86fd31', PHOTO = 'wordforest-photo-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['words', 'voxel', 'items', 'store', 'sound', 'space', 'room', 'study', 'record', 'app'].map(f => `js/${f}.js`), 'data/all.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('wordforest-') && k !== APP && k !== PHOTO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'cdn.esawebb.org' || u.hostname === 'images-assets.nasa.gov') {   // 한 번 본 우주 사진은 오프라인에서도 보인다
    e.respondWith(caches.open(PHOTO).then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })))); return;
  }
  if (u.origin !== location.origin) return;
  // 저장해 둔 파일로 바로 열고, 새 파일은 뒤에서 받아 다음에 열 때 쓴다
  e.respondWith(caches.open(APP).then(c => c.match(e.request, { ignoreSearch: true }).then(h => {
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok && !u.search) c.put(e.request.url, r.clone()); return r; });
    if (h) { e.waitUntil(fresh.catch(() => {})); return h; } return fresh;
  })));
});