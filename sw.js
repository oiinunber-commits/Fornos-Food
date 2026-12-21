// Fornos Food: guarda os arquivos do app no celular para abrir rápido.
// Os dados (pedidos, lojas, login) sempre vêm direto do servidor e nunca ficam guardados aqui.
const CACHE = 'fornosfood-v2';
const FILES = ['./', './index.html', './app.js', './vendor/supabase-2.120.0.js', './manifest.json', './demo.html',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const own = url.origin === self.location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!own && !fonts) return; // servidor do Supabase e outros sites: sempre direto pela internet
  // arquivos do app: tenta a internet primeiro (pega a versão nova) e usa a cópia se estiver sem sinal
  e.respondWith(fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
