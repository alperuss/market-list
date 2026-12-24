/* Markette çekmese de hemen açılsın: önce önbellek, yeni sürümü arkadan
   topluca indirir. HER değişiklikte SURUM'u artır, yoksa telefondaki uygulama güncellenmez. */
const SURUM = 'market-4';
/* yemek fotoğrafları çok yer tuttuğu için baştan inmez, görülen saklanır; sürüm değişince silinmez */
const FOTO = 'market-foto-1';
const TEMEL = ['./', 'index.html', 'stil.css', 'sozluk.js', 'cizim.js', 'uygulama.js', 'yemek.js', 'tarifler.js', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png'];
/* ürün resimlerinin listesi sözlükten çıkar */
importScripts('sozluk.js?' + SURUM); /* tarayıcının sakladığı eski sözlük gelmesin */
const RESIM = [...new Set([SOZLUK.URUN, SOZLUK.EK].flatMap(Object.values).flatMap(v => v.split(';').map(x => x.split('|')[2])).concat(SOZLUK.REYON.map(r => r[3])))].filter(r => !r.includes(':')).concat('sepet', 'tencere', 'tabakcatal').map(r => `resim/${r}.webp`);
const YAZI = ['fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(async c => {
  const taze = f => new Request(f, { cache: 'reload' });
  await c.addAll(TEMEL.map(taze));
  /* inmeyen bir resim uygulamayı durdurmasın, sonra tamamlanır */
  await Promise.allSettled(RESIM.map(f => c.add(taze(f))));
}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('market-') && k !== SURUM && k !== FOTO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !YAZI.includes(u.hostname))) return;
  if (u.origin === location.origin && u.pathname.includes('/foto/')) return e.respondWith(caches.open(FOTO).then(async c =>
    await c.match(e.request) || fetch(e.request).then(r => { if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; })));
  e.respondWith(caches.open(SURUM).then(async c => {
    const eldeki = await c.match(e.request, { ignoreSearch: u.origin === location.origin });
    /* uygulamanın dosyaları hep aynı sürümden gelsin */
    if (eldeki && u.origin === location.origin) return eldeki;
    const ag = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (eldeki) { e.waitUntil(ag.catch(() => {})); return eldeki; }
    return ag.catch(async () => (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error());
  }));
});
