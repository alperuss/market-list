# Market listesi

Telefonun ana ekranına eklenen, internetsiz de çalışan alışveriş listesi ve yemek tarifleri. Türkçe ve İngilizce.

- `index.html`, `stil.css`, `uygulama.js`: sayfa ve alışveriş listesi
- `yemek.js`: tarifler bölümü (yemek seçme, malzemeleri birleştirme, kendi tariflerin)
- `tarifler.js`: tarif verisi, 212 yemek. Ölçü birimleri dosyanın başında yazar. Ölçüler çok sayıda tarif karşılaştırılarak belirlendi; `k` alanı kaç tarife bakıldığını ve kaynakların nerede ayrıştığını tutar.
- `sozluk.js`: ürünler, reyonları ve resimleri. `EK` bölümü yalnızca tariflerin kullandığı ürünler.
- `cizim.js`: sepet ve kodla çizilen resimler
- `resim/`: hazır resimler (Microsoft Fluent Emoji, MIT, bkz. `resim/LISANS.txt`)
- `foto/`: yemek fotoğrafları. Her birinin sahibi ve lisansı `foto/LISANS.txt` içinde.
- `sw.js`: internetsiz çalışma. Her değişiklikte `SURUM`'u artır, yoksa telefondaki uygulama güncellenmez. Değiştirilen bir fotoğrafın telefona gelmesi için `FOTO`'yu da artır.

Kurulum gerekmez. Liste, seçilen yemekler ve kendi tariflerin yalnızca telefonun kendisinde saklanır.
