# Deployment — Collaborative Roadmap Board

Bu rehber sıfırdan yazılmıştır: daha önce hiç deploy yapmamış biri baştan sona takip edebilir.

Mimari (bilerek bu kadar basit):

```text
Browser
   │
   ├── static HTML/CSS/JS/JSON  ──▶  Cloudflare Pages (ücretsiz)
   │
   └── Supabase JS client       ──▶  Supabase (ücretsiz)
                                       ├── PostgreSQL  (tek tablo: roadmap_progress)
                                       └── Realtime    (anlık senkronizasyon)
```

Roadmap'in kendisi (`data/roadmap.json` + `data/paths.json`) statik dosyada kalır.
Supabase'de sadece küçük, değişken "progress overlay" tutulur.

> **Güvenlik notu (bir kere oku):** Bu board'da bilinçli olarak login yok.
> Public URL'i (ve dolayısıyla anon key'i) bilen herkes teoride board'u
> değiştirebilir. İki kişilik özel bir proje için kabul edilmiş bir takas.
> `service_role` key'i **asla** frontend'e koyma — sadece anon/public key.

---

## A. Supabase kurulumu (bir kere, ~5 dakika)

1. https://supabase.com → ücretsiz hesap aç → **New project** (Free plan yeterli).
   Database şifresini bir yere not et (bu projede tekrar gerekmez ama kaybolmasın).
2. Proje açılınca sol menüden **SQL Editor**'ü aç.
3. Bu repodaki `supabase/schema.sql` dosyasının **tamamını** kopyala, editöre
   yapıştır, **Run** de. "Success" görmelisin. (Dosya tekrar çalıştırılabilir;
   iki kere çalıştırmak bozmaz.)
4. **Project Settings → Data API** → **Project URL** değerini kopyala
   (örn. `https://abcdefgh.supabase.co`).
5. **Project Settings → API Keys** → **anon / public** key'i kopyala.
   (`service_role` key'ine dokunma!)
6. İki değeri `assets/config.js` içine yapıştır:

   ```javascript
   window.ROADMAP_CONFIG = {
     supabaseUrl: "https://abcdefgh.supabase.co",
     supabaseAnonKey: "eyJhbGciOi..."
   };
   ```

   `config.js` commit edilecek — anon key tarayıcıya gitmek için tasarlandı,
   commit etmek normaldir.
7. Realtime'ın açık olduğunu doğrula: **Database → Publications** →
   `supabase_realtime` satırında `roadmap_progress` tablosunun listelendiğini
   (Insert/Update açık) gör. `schema.sql` bunu zaten ekliyor; görünmüyorsa
   tabloyu bu publication'a dashboard'dan ekle.

## B. Lokal test

Repo klasöründe:

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda: `http://localhost:8000`

- Sağ üstte **Live** rozetini görmelisin (config doğruysa).
- İki tarayıcı penceresini yan yana aç (ör. normal + gizli pencere), ikisinde de
  `http://localhost:8000` aç. Birinde bir node seçip **In Progress**'e tıkla —
  diğer pencerede işaretin kendiliğinden değiştiğini gör.
- `config.js` boşsa site yine açılır; sadece "Offline roadmap mode" yazar ve
  progress düğmeleri kapalı olur. Bu beklenen davranıştır.

## C. Git

Klasör henüz git reposu değilse önce başlat:

```bash
git init
git branch -M main
```

Sonra (repo adını kendin seç, GitHub'da boş bir repo oluşturup remote ekle):

```bash
git add .
git commit -m "Add collaborative roadmap progress"
git remote add origin https://github.com/KULLANICI/REPO-ADI.git   # sadece ilk sefer
git push -u origin main
```

Sonraki güncellemelerde sadece:

```bash
git add .
git commit -m "..."
git push
```

## D. Cloudflare Pages

1. https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** →
   **Connect to Git**.
2. GitHub hesabını bağla, bu repoyu seç.
3. Build ayarları (statik site, build yok):

   ```text
   Framework preset : None
   Build command    : (boş bırak)
   Build output directory : /
   ```

   (Cloudflare output alanını boş kabul etmezse `/` veya `.` yaz — repo kökü.)
4. **Save and Deploy** → 1-2 dakika içinde `https://<proje>.pages.dev` URL'in hazır.
5. URL'i aç, **Live** rozetini ve DAG'ı gör.

Bundan sonra her `git push` otomatik yeniden deploy tetikler.

## E. İşbirliği testi (definition of done)

1. URL'i A bilgisayarında aç.
2. Aynı URL'i B bilgisayarında aç.
3. A: bir node'a tıkla (örn. `N8-123`) → **In Progress**.
4. B: sayfayı yenilemeden node işaretinin değiştiğini gör.
5. A: Note alanına "Waiting for machine parameter verification." yaz → **Save note**.
6. B: aynı node'u seçince notu gör.
7. B: node'u **Done** yap → A ekranında kendiliğinden güncellenir.
8. İki tarayıcıda da sayfayı yenile → durum korunur (Supabase'de kalıcı).

## Sorun giderme

- **Rozet "Offline" / "Error":** `assets/config.js` değerlerini kontrol et
  (URL `https://...supabase.co`, key anon/public olmalı). Tarayıcı konsolundaki
  hata mesajına bak.
- **Değişiklik karşıya geçmiyor ama yenileyince görünüyor:** Realtime kapalı
  demektir → adım A7'yi doğrula.
- **Uzun süre kullanmayınca board çalışmıyor:** Supabase free projeleri ~1 hafta
  işlem görmeyince duraklatılabilir; dashboard'dan **Restore/Resume** de.
  Statik roadmap bu durumda bile çalışır.
- **`file://` ile açınca veri yüklenmiyor:** bilinen tarayıcı kısıtı — her zaman
  `python3 -m http.server 8000` veya Pages URL'i kullan.
