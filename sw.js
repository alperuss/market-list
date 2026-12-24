/* Markette çekmese de hemen açılsın: önce önbellek, arkadan yenisini indirir.
   Değişiklik bir sonraki açılışta görünür. Dosya eklersen SURUM'u artır. */
const SURUM = 'market-1';
const TEMEL = ['./', 'index.html', 'stil.css', 'sozluk.js', 'cizim.js', 'uygulama.js', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png'];
/* ürün resimlerinin listesi sözlükten çıkar */
importScripts('sozluk.js');
const RESIM = [...new Set(Object.values(SOZLUK.URUN).flatMap(v => v.split(';').map(x => x.split('|')[2])))].filter(r => !r.includes(':')).map(r => `resim/${r}.webp`);
const YAZI = ['fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll([...TEMEL, ...RESIM])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('market-') && k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !YAZI.includes(u.hostname))) return;
  e.respondWith(caches.open(SURUM).then(async c => {
    const eldeki = await c.match(e.request, { ignoreSearch: u.origin === location.origin });
    const ag = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (eldeki) { e.waitUntil(ag.catch(() => {})); return eldeki; }
    return ag.catch(async () => (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error());
  }));
});
