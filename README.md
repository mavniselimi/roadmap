# Roadmap DAG Viewer

Bu paket, kaynak Markdown'daki **386 roadmap maddesini** dependency DAG olarak yeniden kurar ve tarayıcıda görselleştirir.

## İçerik

- `index.html` — viewer kabuğu
- `assets/app.js` — filtreleme, DAG çizimi, node inspector, path explorer + takım progress katmanı
- `assets/progress-store.js` — Supabase ile konuşan tek modül (collaborative board)
- `assets/config.js` / `assets/config.example.js` — Supabase URL + anon key (board ayarı)
- `assets/styles.css` — görünüm
- `data/roadmap.json` — 386 node + 596 direct edge + topological metadata
- `data/paths.json` — 1.348 root→leaf maximal path + 11.976 tüm yönlü path
- `source/roadmap-source.md` — kullanılan kaynak dosyanın kopyası
- `scripts/build_data.py` — Markdown değişirse JSON'ları yeniden üretir
- `supabase/schema.sql` — collaborative board için tek tabloluk veritabanı şeması
- `DEPLOYMENT.md` — Supabase + Cloudflare Pages adım adım kurulum

## Çalıştırma

Tarayıcılar `file://` üzerinden JSON `fetch()` çağrısını engelleyebildiği için klasörde küçük bir local server açmak en sorunsuz yöntemdir:

```bash
cd roadmap-dag-viewer
python3 -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` aç.

Server açmak istemezsen `index.html` içindeki manuel JSON seçiciden `data/roadmap.json` ve `data/paths.json` dosyalarını birlikte seçebilirsin.

## Veriyi yeniden üretme

```bash
python3 scripts/build_data.py source/roadmap-source.md --out-dir data
```

Builder şu doğrulamaları yapar:

- tam 386 node
- prerequisite referanslarının hepsi mevcut
- DAG cycle içermiyor
- edge'ler daima daha düşük katmandan daha yüksek katmana gidiyor
- kaynak `Kald.` değeri, hesaplanan unique descendant sayısıyla 386/386 eşleşiyor
- kritik yol 17 node

## Path tanımları

- **maximalRootToLeafPaths**: bir root'tan başlayıp leaf'te biten, iki uçtan daha fazla genişletilemeyen tam zincirler.
- **allDirectedPaths**: DAG içindeki her olası yönlü dependency zinciri; en az 2 node içerir. Root veya leaf'te başlama/bitme şartı yoktur.

## Collaborative Board Mode

Viewer, iki kişinin aynı URL üzerinden roadmap ilerlemesini birlikte işaretleyebildiği
hafif bir online board olarak da çalışır.

Nasıl kurulu olduğu:

- **Statik roadmap JSON'da yaşar.** `data/roadmap.json` + `data/paths.json`
  değişmez tanımdır (node'lar, bağımlılıklar, BIL/MAK ağırlıkları, kaynak durumlar).
- **Collaborative state Supabase'de yaşar.** Tek tablo (`roadmap_progress`) sadece
  dokunulan node'lar için satır tutar: `todo / in_progress / blocked / done`,
  ortak bir not, `updated_by` ve `updated_at`. Satırı olmayan node, statik durumdan
  türetilen baseline'ı gösterir (✅→done, 🟡→in_progress, ❌→todo).
- **Frontend'i Cloudflare Pages barındırır.** Site tamamen statiktir; build yok,
  backend server yok.
- **Login yok.** Bilinçli bir tercih: board iki kişilik özel bir link.
  "Your name" alanı sadece `updated_by` için görünen bir isimdir (localStorage),
  kimlik doğrulama değildir. Sonuç: public URL'i bilen herkes teoride board'u
  değiştirebilir — bu proje için kabul edilmiş bir takas. Frontend'de yalnızca
  anon/public key bulunur; `service_role` key asla kullanılmaz.
- **Realtime.** Bir kişi bir node'un durumunu/notunu değiştirince Supabase
  Realtime (Postgres Changes) üzerinden diğer açık tarayıcı sayfayı yenilemeden
  güncellenir. Sağ üstteki rozet bağlantı durumunu gösterir (Live / Connecting /
  Offline / Error); rozete tıklamak elle yeniden eşitler.
- **Zarif bozulma.** `assets/config.js` boşsa veya Supabase erişilemezse site
  "Offline roadmap mode" olarak statik viewer gibi çalışmaya devam eder.

Lokal çalıştırma (board dahil):

```bash
python3 -m http.server 8000
# http://localhost:8000 — iki pencere açıp realtime'ı test edebilirsin
```

Kurulum ve deploy adımları için: **[DEPLOYMENT.md](DEPLOYMENT.md)**
