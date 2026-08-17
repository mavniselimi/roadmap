# 386 Gereksinim — Ön Koşul Sırası × Disiplin Ağırlığı

`roadmap-386-bagimlilik-sirasi.md` (ne zaman yapılır) ile
`roadmap-386-disiplin-agirliklari.md` (kim yapar) tek tabloda birleştirildi.

Her madde: **ön koşulları · katmanı · BIL/MAK ağırlığı · sahibi**.

| işaret | sahip | eşik |
|---|---|---|
| 🖥️ | yazılım mühendisi | BIL > 0,70 |
| 🤝 | ortak — birlikte oturulmalı | BIL 0,50–0,70 |
| ⚙️ | makine mühendisi | BIL < 0,50 |

---

## 1. Katman katman iş yükü — kim ne zaman meşgul

İki kişilik ekip için en önemli tablo bu. **Aynı katmandaki maddeler
birbirini beklemez**, yani o katmanda iki disiplin paralel çalışabilir —
ama ancak ikisine de iş düşüyorsa.

| Kat | Madde | BIL-gün | MAK-gün | Denge | Makine müh. bu katmanda |
|---:|---:|---:|---:|---|---|
| 0 | 5 | 2 | 1 | `###.......` %28 | kural/kabul tanımlar _(hacim çok küçük)_ |
| 1 | 7 | 9 | 3 | `##........` %23 | kural/kabul tanımlar |
| 2 | 10 | 12 | 2 | `#.........` %14 | kural/kabul tanımlar |
| 3 | 12 | 13 | 2 | `#.........` %14 | kural/kabul tanımlar |
| 4 | 17 | 26 | 7 | `##........` %20 | kural/kabul tanımlar |
| 5 | 37 | 81 | 23 | `##........` %22 | kural/kabul tanımlar |
| 6 | 42 | 92 | 32 | `###.......` %26 | kural/kabul tanımlar |
| 7 | 42 | 89 | 45 | `###.......` %33 | kural/kabul tanımlar |
| 8 | 56 | 105 | 74 | `####......` %41 | **birlikte** |
| 9 | 55 | 106 | 59 | `####......` %36 | **birlikte** |
| 10 | 32 | 59 | 41 | `####......` %41 | **birlikte** |
| 11 | 31 | 80 | 32 | `###.......` %29 | kural/kabul tanımlar |
| 12 | 11 | 20 | 10 | `###.......` %34 | kural/kabul tanımlar |
| 13 | 16 | 36 | 8 | `##........` %17 | kural/kabul tanımlar |
| 14 | 8 | 22 | 5 | `##........` %20 | kural/kabul tanımlar |
| 15 | 3 | 6 | 1 | `#.........` %7 | neredeyse boşta _(hacim çok küçük)_ |
| 16 | 2 | 2 | 2 | `####......` %40 | **birlikte** _(hacim çok küçük)_ |

**Makine mühendisinin gerçekten yüklendiği katmanlar: [8, 9, 10]** —
yani projenin tam ortası. (Katman 16 da oran olarak yüksek görünüyor ama
toplam 4 kişi-gün; istatistiksel gürültü.)

Geri kalan katmanlarda makine mühendisi kod yazmıyor; kural tanımlıyor,
kabul ölçütü yazıyor ve atölyede doğruluyor. Bu **boş zaman değil** —
ama tam zamanlı geliştirici yükü de değil. Sayıyla:

- **Katman 0–5** (projenin ilk üçte biri): 143 BIL-gün / 37 MAK-gün
  — makine mühendisinin payı **%21**. Yani başlangıçta
  takvimi **dörtte bir dolu**. Bu dönemde ikinci bir yazılım işi (test,
  altyapı) almazsa boş kalır.
- **Katman 8–10** (orta bölüm): payı %36–41'e çıkıyor — asıl katkı dönemi.
- **F9 Toolpath/CAM**: rol tersine döner, makine mühendisi işin sahibidir.

---

## 2. Devir noktaları — grafiğin en kritik kenarları

Bir maddenin ön koşulu bir disipline, kendisi diğerine aitse orada
**bilgi el değiştirir**. Bunlar projenin en sık yanlış giden yerleridir:
yazılım mühendisi altyapıyı kurar, makine mühendisi üstüne proses kuralını
koyar — ve ara yüzey konuşulmamışsa ikisi farklı şey varsayar.

Aşağıdaki kenarlar grafikten türetildi: **ön koşul ile bağımlı arasında
disiplin ağırlığı 0,30'dan fazla kayıyor.**

Toplam **63 devir kenarı**: 47 tanesi yazılım→makine,
16 tanesi makine→yazılım yönünde.

### 2.1 Yazılım → Makine (altyapı kuruldu, proses bilgisi bekleniyor)

| Ön koşul (🖥️ yazılım kurar) | → | Bağımlı (⚙️ makine doldurur) | Kayma |
|---|---|---|---:|
| 🖥️ **N8-014** Güvenlik mimarisi görünümü | → | ⚙️ **N8-331** Hazard analysis ve safety scope | +0.65 |
| 🖥️ **N8-013** Veri sahipliği ve arayüz sözleşmel | → | ⚙️ **N8-123** Machine profile | +0.60 |
| 🖥️ **N8-014** Güvenlik mimarisi görünümü | → | ⚙️ **N8-021** Makine kontrolü mevzuat sınırı | +0.55 |
| 🖥️ **N8-048** Robust offset geometry | → | ⚙️ **N8-265** Kerf compensation | +0.55 |
| 🖥️ **N8-132** Irregular polygon stock | → | ⚙️ **N8-144** Machine keep-out zones | +0.55 |
| 🖥️ **N8-267** Inner-before-outer dependency DAG | → | ⚙️ **N8-273** Tabs/microjoints | +0.55 |
| 🖥️ **N8-106** Genişletilebilir part metadata | → | ⚙️ **N8-112** Grain/direction metadata | +0.55 |
| 🖥️ **N8-106** Genişletilebilir part metadata | → | ⚙️ **N8-117** Material category | +0.55 |
| 🖥️ **N8-248** Command-based undo/redo | → | ⚙️ **N8-247** Lead-in/out editor | +0.50 |
| 🖥️ **N8-267** Inner-before-outer dependency DAG | → | ⚙️ **N8-271** Chain cutting | +0.45 |
| 🖥️ **N8-269** Rapid travel routing | → | ⚙️ **N8-279** Rapid transition optimization | +0.45 |
| 🖥️ **N8-106** Genişletilebilir part metadata | → | 🤝 **N8-113** Part-specific spacing override | +0.45 |
| 🖥️ **N8-048** Robust offset geometry | → | 🤝 **N8-049** Kerf ve nest spacing ayrımı | +0.40 |
| 🖥️ **N8-320** Machine connector abstraction | → | ⚙️ **N8-332** Safe-state, interlock ve emergency | +0.40 |
| 🖥️ **N8-129** Temel Sheet modeli | → | ⚙️ **N8-142** Stack cutting / stack size | +0.40 |
| 🖥️ **N8-248** Command-based undo/redo | → | 🤝 **N8-245** Cut direction editor | +0.40 |
| 🖥️ **N8-022** Format bağımsız geometri soyutlama | → | 🤝 **N8-382** Pipe/fittings nesting discovery tr | +0.40 |
| 🖥️ **N8-132** Irregular polygon stock | → | 🤝 **N8-143** Sheet defect zones | +0.40 |
| 🖥️ **N8-248** Command-based undo/redo | → | 🤝 **N8-246** Cut sequence editor | +0.40 |
| 🤝 **N8-095** Thickness override | → | ⚙️ **N8-121** Composite ve cured thickness | +0.40 |
| 🖥️ **N8-154** Inventory lot, location ve cost tr | → | ⚙️ **N8-362** Detailed cost model | +0.35 |
| 🖥️ **N8-007** Çift yönlü izlenebilirlik | → | 🤝 **N8-008** Standart madde uyum matrisi | +0.35 |

**Okunuşu:** bu satırların her biri bir *brifing borcu*. Örneğin
`N8-263 NC operation model` (🖥️) tamamlandığında, üstüne oturan
`N8-280 Oxyfuel preheat` (⚙️) için makine mühendisinin ön ısıtma tablosunu
vermesi gerekir — kod hazır, veri yok demek proje durdu demektir.

### 2.2 Makine → Yazılım (kural belirlendi, uygulanması bekleniyor)

| Ön koşul (⚙️ makine tanımlar) | → | Bağımlı (🖥️ yazılım uygular) | Kayma |
|---|---|---|---:|
| ⚙️ **N8-331** Hazard analysis ve safety scope | → | 🖥️ **N8-335** Command authorization ve dual appr | -0.60 |
| ⚙️ **N8-123** Machine profile | → | 🖥️ **N8-129** Temel Sheet modeli | -0.55 |
| ⚙️ **N8-123** Machine profile | → | 🖥️ **N8-137** Multiple default stock sets | -0.55 |
| ⚙️ **N8-117** Material category | → | 🖥️ **N8-114** Property inheritance/binding engin | -0.55 |
| ⚙️ **N8-310** Machine/controller capability mode | → | 🖥️ **N8-320** Machine connector abstraction | -0.50 |
| ⚙️ **N8-117** Material category | → | 🖥️ **N8-255** Shape ve material colors | -0.45 |
| ⚙️ **N8-331** Hazard analysis ve safety scope | → | 🤝 **N8-323** Job dispatch ve acknowledgement | -0.40 |
| ⚙️ **N8-362** Detailed cost model | → | 🖥️ **N8-346** Count, efficiency, cost ve area ch | -0.40 |
| ⚙️ **N8-263** NC operation model | → | 🖥️ **N8-267** Inner-before-outer dependency DAG | -0.35 |
| 🤝 **N8-009** Paydaş ve concern modeli | → | 🖥️ **N8-010** Mantıksal mimari görünümü | -0.35 |
| 🤝 **N8-009** Paydaş ve concern modeli | → | 🖥️ **N8-020** ISO/IEC 25010 kalite hedefleri | -0.35 |
| ⚙️ **N8-123** Machine profile | → | 🤝 **N8-262** Machine-independent Toolpath IR | -0.35 |
| 🤝 **N8-262** Machine-independent Toolpath IR | → | 🖥️ **N8-306** Associative toolpath invalidation | -0.30 |
| 🤝 **N8-326** Production result ingestion | → | 🖥️ **N8-369** Production feedback synchronizatio | -0.30 |
| ⚙️ **N8-124** Process parameter database | → | 🤝 **N8-299** Versioned process rule tables | -0.30 |
| ⚙️ **N8-308** ISO 6983 base postprocessor | → | 🖥️ **N8-311** Postprocessor SDK | -0.30 |

---

## 3. Kritik yol, disiplinle birlikte

En uzun ön koşul zinciri (17 halka) — ve kimin elinde olduğu:

| # | ID | Başlık | P | D | BIL | MAK | Sahip |
|---:|---|---|---|---|---:|---:|---|
| 1 | **N8-033** | Merkezi tolerance sistemi | P0 | ✅ | 0.90 | 0.10 | 🖥️ |
| 2 | **N8-023** | Point, segment ve polyline desteği | P0 | 🟡 | 0.90 | 0.10 | 🖥️ |
| 3 | **N8-024** | Kapalı polygon desteği | P0 | ✅ | 0.90 | 0.10 | 🖥️ |
| 4 | **N8-025** | Concave ve convex polygon desteği | P0 | ✅ | 0.90 | 0.10 | 🖥️ |
| 5 | **N8-029** | Outer contour ve hole modeli | P0 | ✅ | 0.90 | 0.10 | 🖥️ |
| 6 | **N8-030** | Multiple holes desteği | P0 | ✅ | 0.90 | 0.10 | 🖥️ |
| 7 | **N8-031** | Multi-contour ve compound region | P1 | ❌ | 0.90 | 0.10 | 🖥️ |
| 8 | **N8-022** | Format bağımsız geometri soyutlaması | P0 | 🟡 | 0.90 | 0.10 | 🖥️ |
| 9 | **N8-216** | Geometry complexity score | P2 | 🟡 | 0.95 | 0.05 | 🖥️ |
| 10 | **N8-194** | Hard-to-place score | P2 | ❌ | 0.95 | 0.05 | 🖥️ |
| 11 | **N8-200** | Part ordering stratejileri | P1 | 🟡 | 0.95 | 0.05 | 🖥️ |
| 12 | **N8-201** | Multiple greedy runs | P1 | ✅ | 0.95 | 0.05 | 🖥️ |
| 13 | **N8-213** | Anytime optimization | P1 | ✅ | 0.95 | 0.05 | 🖥️ |
| 14 | **N8-226** | Safe cancellation | P1 | ✅ | 0.95 | 0.05 | 🖥️ |
| 15 | **N8-227** | Crash-safe checkpoint/resume | P2 | ❌ | 0.95 | 0.05 | 🖥️ |
| 16 | **N8-384** | Fault-tolerance ve reliability SLO’ları | P1 | ❌ | 0.90 | 0.10 | 🖥️ |
| 17 | **N8-334** | Fault handling ve controlled recovery | P2 | ❌ | 0.60 | 0.40 | 🤝 |

**Kritik yolun 16/17 halkası yazılım mühendisinin elinde.** Yani
projenin teorik en kısa süresini belirleyen zincir neredeyse tamamen yazılım
işi. Makine mühendisini bu zincire koymak süreyi kısaltmaz — kısaltmanın tek
yolu yazılım tarafına ikinci bir kişi koymaktır.

---

## 4. Ana zincirler — devir noktaları işaretli

### 4.1 Geometri omurgası

🖥️ **N8-033** → 🖥️ **N8-023** → 🖥️ **N8-024** → 🖥️ **N8-025** → 🖥️ **N8-029** → 🖥️ **N8-030** → 🖥️ **N8-043** → 🖥️ **N8-184**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-033** | Merkezi tolerance sistemi | 0 | ✅ | 0.90 | 0.10 | 🖥️ |
| **N8-023** | Point, segment ve polyline desteği | 1 | 🟡 | 0.90 | 0.10 | 🖥️ |
| **N8-024** | Kapalı polygon desteği | 2 | ✅ | 0.90 | 0.10 | 🖥️ |
| **N8-025** | Concave ve convex polygon desteği | 3 | ✅ | 0.90 | 0.10 | 🖥️ |
| **N8-029** | Outer contour ve hole modeli | 4 | ✅ | 0.90 | 0.10 | 🖥️ |
| **N8-030** | Multiple holes desteği | 5 | ✅ | 0.90 | 0.10 | 🖥️ |
| **N8-043** | Sınırsız containment derinliği importu | 6 | ❌ | 0.90 | 0.10 | 🖥️ |
| **N8-184** | Recursive part-in-part nesting | 7 | ✅ | 0.95 | 0.05 | 🖥️ |

Baştan sona yazılım. Makine mühendisinin tek katkısı kabul ölçütü: "bu kontur gerçekten kesilebilir mi".

### 4.2 Veri sahipliği → malzeme → kalite zinciri

🤝 **N8-001** → 🤝 **N8-009** → ⚠️ *devir* → 🖥️ **N8-010** → 🖥️ **N8-013** → 🖥️ **N8-106** → ⚠️ *devir* → ⚙️ **N8-117** → ⚙️ **N8-122** → ⚙️ **N8-327**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-001** | Ürün kapsam sınırı | 0 | 🟡 | 0.60 | 0.40 | 🤝 |
| **N8-009** | Paydaş ve concern modeli | 1 | ❌ | 0.50 | 0.50 | 🤝 |
| **N8-010** | Mantıksal mimari görünümü | 2 | 🟡 | 0.85 | 0.15 | 🖥️ |
| **N8-013** | Veri sahipliği ve arayüz sözleşmeleri | 3 | 🟡 | 0.85 | 0.15 | 🖥️ |
| **N8-106** | Genişletilebilir part metadata | 4 | ❌ | 0.95 | 0.05 | 🖥️ |
| **N8-117** | Material category | 5 | ❌ | 0.40 | 0.60 | ⚙️ |
| **N8-122** | Material process defaults | 6 | ❌ | 0.20 | 0.80 | ⚙️ |
| **N8-327** | ISO 9013 cut-quality profiles | 7 | ❌ | 0.15 | 0.85 | ⚙️ |

Projenin **en net devir zinciri**. İlk dört halka yazılım (mimari ve şema), sonra `N8-117 Material category` ile ağırlık makineye kayıyor ve `N8-327 ISO 9013` MAK 0.85 ile bitiyor. Yazılım mühendisi kabı yapar, makine mühendisi içini doldurur.

### 4.3 Source zinciri

🖥️ **N8-013** → 🖥️ **N8-059** → 🖥️ **N8-064** → 🖥️ **N8-065** → 🖥️ **N8-066** → 🖥️ **N8-068**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-013** | Veri sahipliği ve arayüz sözleşmeleri | 3 | 🟡 | 0.85 | 0.15 | 🖥️ |
| **N8-059** | Source birinci sınıf veri modeli | 4 | ❌ | 0.85 | 0.15 | 🖥️ |
| **N8-064** | Dependency graph | 9 | ❌ | 0.85 | 0.15 | 🖥️ |
| **N8-065** | Dirty/outdated state machine | 10 | ❌ | 0.85 | 0.15 | 🖥️ |
| **N8-066** | Refresh selected | 11 | ❌ | 0.85 | 0.15 | 🖥️ |
| **N8-068** | Otomatik veya manuel propagation politikası | 12 | ❌ | 0.85 | 0.15 | 🖥️ |

Tamamen yazılım. Makine mühendisi burada yalnızca "hangi CAD dosyası hangi işin kaynağıdır" iş akışını doğrular.

### 4.4 Yerleştirme zinciri

🖥️ **N8-050** → 🖥️ **N8-176** → 🖥️ **N8-179** → 🖥️ **N8-183** → 🖥️ **N8-185** → 🖥️ **N8-190** → 🖥️ **N8-191**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-050** | Touching ve epsilon politikası | 1 | ✅ | 0.90 | 0.10 | 🖥️ |
| **N8-176** | Exact polygon narrow phase | 4 | ✅ | 0.95 | 0.05 | 🖥️ |
| **N8-179** | No-Fit Polygon çekirdeği | 5 | ✅ | 0.95 | 0.05 | 🖥️ |
| **N8-183** | Arbitrary-stock Inner-Fit Polygon | 6 | 🟡 | 0.95 | 0.05 | 🖥️ |
| **N8-185** | Sheet corner/edge candidates | 7 | ✅ | 0.95 | 0.05 | 🖥️ |
| **N8-190** | Four-corner bottom heuristic | 8 | 🟡 | 0.95 | 0.05 | 🖥️ |
| **N8-191** | Compactness score | 9 | ✅ | 0.95 | 0.05 | 🖥️ |

Tamamen yazılım (hepsi BIL ≥ 0,90). Bu zincir makine mühendisi olmadan yürür — motorun en bağımsız parçası.

### 4.5 Toolpath zinciri — rolün tersine döndüğü yer

⚙️ **N8-123** → ⚠️ *devir* → 🤝 **N8-262** → ⚙️ **N8-263** → ⚠️ *devir* → 🖥️ **N8-267** → 🤝 **N8-268** → 🖥️ **N8-269**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-123** | Machine profile | 4 | ❌ | 0.25 | 0.75 | ⚙️ |
| **N8-262** | Machine-independent Toolpath IR | 5 | ❌ | 0.60 | 0.40 | 🤝 |
| **N8-263** | NC operation model | 6 | ❌ | 0.45 | 0.55 | ⚙️ |
| **N8-267** | Inner-before-outer dependency DAG | 7 | ✅ | 0.80 | 0.20 | 🖥️ |
| **N8-268** | Global cut-order optimization | 8 | 🟡 | 0.60 | 0.40 | 🤝 |
| **N8-269** | Rapid travel routing | 9 | 🟡 | 0.75 | 0.25 | 🖥️ |

`N8-123 Machine profile` ⚙️ ile başlıyor, `N8-262/263` 🤝 ortak tasarım, sonra `N8-267/268/269` yeniden 🖥️ yazılıma dönüyor. **Zincirin başı ve ortası ortak oturum gerektirir** — IR şemasını tek başına kimse doğru tasarlayamaz.

### 4.6 Kalite zinciri

⚙️ **N8-117** → ⚙️ **N8-122** → ⚙️ **N8-327** → ⚙️ **N8-328** → ⚙️ **N8-303**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-117** | Material category | 5 | ❌ | 0.40 | 0.60 | ⚙️ |
| **N8-122** | Material process defaults | 6 | ❌ | 0.20 | 0.80 | ⚙️ |
| **N8-327** | ISO 9013 cut-quality profiles | 7 | ❌ | 0.15 | 0.85 | ⚙️ |
| **N8-328** | Quality/tolerance rule validation | 8 | ❌ | 0.25 | 0.75 | ⚙️ |
| **N8-303** | Quality-aware CAM trade-off engine | 9 | ❌ | 0.30 | 0.70 | ⚙️ |

Baştan sona makine mühendisliği (BIL 0,15–0,40). Yazılım mühendisinin rolü kuralı motorun içine doğru bağlamak; içeriği tanımlamak değil.

### 4.7 Maliyet zinciri

🖥️ **N8-106** → ⚠️ *devir* → ⚙️ **N8-117** → ⚙️ **N8-118** → ⚙️ **N8-362** → 🤝 **N8-363** → 🤝 **N8-364**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-106** | Genişletilebilir part metadata | 4 | ❌ | 0.95 | 0.05 | 🖥️ |
| **N8-117** | Material category | 5 | ❌ | 0.40 | 0.60 | ⚙️ |
| **N8-118** | Density ve weight hesapları | 6 | ❌ | 0.40 | 0.60 | ⚙️ |
| **N8-362** | Detailed cost model | 12 | ❌ | 0.45 | 0.55 | ⚙️ |
| **N8-363** | Part cost allocation | 13 | ❌ | 0.60 | 0.40 | 🤝 |
| **N8-364** | Quotation engine | 14 | ❌ | 0.70 | 0.30 | 🤝 |

Ortadan devir: `N8-117/118` (malzeme, yoğunluk) ⚙️, `N8-362` 🤝, sonrası 🖥️. Maliyet modelinin girdileri makineden, çatısı yazılımdan gelir.

### 4.8 NC ve emniyet zinciri

⚙️ **N8-123** → ⚙️ **N8-310** → ⚙️ **N8-308** → 🤝 **N8-307** → 🖥️ **N8-318** → 🖥️ **N8-317** → ⚠️ *devir* → 🤝 **N8-323**

| ID | Başlık | Kat | D | BIL | MAK | Sahip |
|---|---|---:|---|---:|---:|---|
| **N8-123** | Machine profile | 4 | ❌ | 0.25 | 0.75 | ⚙️ |
| **N8-310** | Machine/controller capability model | 5 | ❌ | 0.25 | 0.75 | ⚙️ |
| **N8-308** | ISO 6983 base postprocessor | 7 | ❌ | 0.45 | 0.55 | ⚙️ |
| **N8-307** | Nest→Toolpath→NC pipeline | 8 | ❌ | 0.70 | 0.30 | 🤝 |
| **N8-318** | NC package manifest ve lineage | 9 | ❌ | 0.85 | 0.15 | 🖥️ |
| **N8-317** | Signed NC job package | 10 | ❌ | 0.90 | 0.10 | 🖥️ |
| **N8-323** | Job dispatch ve acknowledgement | 11 | ❌ | 0.60 | 0.40 | 🤝 |

`N8-310 Machine capability` ⚙️ dışında çoğu yazılım. **Ama `N8-323` (canlı iş gönderimi) ayrıca `N8-331 Hazard analizi` (⚙️ MAK 0.80) ve `N8-335 Komut yetkilendirme` bekler** — emniyet onayı olmadan açılamaz.

---

## 5. 17 katmanın tamamı — 386 madde

Katman içi sıralama: önce sahibi (⚙️ makine → 🤝 ortak → 🖥️ yazılım),
sonra kaldıraç. Böylece her katmanda **kimin listesi hangisi** doğrudan
görünüyor.

### Katman 0 — 5 madde · ⚙️ 0 · 🤝 1 · 🖥️ 4  ·  2 BIL-gün / 1 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-001** | Ürün kapsam sınırı | P0 | 🟡 | 0.60 | 0.40 | 🤝 | _(kök)_ | 254 |
| **N8-033** | Merkezi tolerance sistemi | P0 | ✅ | 0.90 | 0.10 | 🖥️ | _(kök)_ | 256 |
| **N8-034** | Sabit ölçekli sağlam aritmetik | P0 | ✅ | 0.90 | 0.10 | 🖥️ | _(kök)_ | 107 |
| **N8-002** | Kalıcı gereksinim kimlikleri | P0 | 🟡 | 0.85 | 0.15 | 🖥️ | _(kök)_ | 26 |
| **N8-052** | Unit sistemi ve dönüşüm | P0 | ✅ | 0.90 | 0.10 | 🖥️ | _(kök)_ | 1 |

### Katman 1 — 7 madde · ⚙️ 0 · 🤝 1 · 🖥️ 6  ·  9 BIL-gün / 3 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-009** | Paydaş ve concern modeli | P1 | ❌ | 0.50 | 0.50 | 🤝 | 🤝N8-001 | 253 |
| **N8-023** | Point, segment ve polyline desteği | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-033 | 232 |
| **N8-050** | Touching ve epsilon politikası | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-033, 🖥️N8-034 | 106 |
| **N8-003** | Normatif SHALL ifadeleri | P0 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-002 | 24 |
| **N8-037** | Duplicate point/segment ve zero edge temizliği | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-033 | 6 |
| **N8-004** | Gereksinim kaynağı ve gerekçesi | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-002 | 0 |
| **N8-053** | Scale sanity check | P0 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-052 | 0 |

### Katman 2 — 10 madde · ⚙️ 0 · 🤝 1 · 🖥️ 9  ·  12 BIL-gün / 2 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-098** | Gelişmiş layer semantics | P1 | 🟡 | 0.70 | 0.30 | 🤝 | 🖥️N8-023 | 41 |
| **N8-010** | Mantıksal mimari görünümü | P0 | 🟡 | 0.85 | 0.15 | 🖥️ | 🤝N8-009 | 250 |
| **N8-024** | Kapalı polygon desteği | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-023 | 202 |
| **N8-026** | Circle ve arc desteği | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-023, 🖥️N8-033 | 56 |
| **N8-197** | Numerical determinism | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-034, 🖥️N8-050 | 26 |
| **N8-005** | Kabul kriteri şablonu | P0 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-003 | 23 |
| **N8-035** | Açık kontur tespiti | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-023, 🖥️N8-033 | 17 |
| **N8-020** | ISO/IEC 25010 kalite hedefleri | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🤝N8-009 | 4 |
| **N8-040** | Overlapping edge tespiti | P0 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-037 | 3 |
| **N8-038** | Collinear vertex sadeleştirme | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-037 | 1 |

### Katman 3 — 12 madde · ⚙️ 0 · 🤝 0 · 🖥️ 12  ·  13 BIL-gün / 2 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-013** | Veri sahipliği ve arayüz sözleşmeleri | P0 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-010 | 244 |
| **N8-025** | Concave ve convex polygon desteği | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-024 | 199 |
| **N8-011** | Dağıtım görünümü | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-010 | 33 |
| **N8-016** | Resmî test stratejisi | P0 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-005 | 21 |
| **N8-220** | Deterministic mode | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-197 | 21 |
| **N8-028** | Bezier, B-Spline ve NURBS desteği | P1 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-026 | 6 |
| **N8-027** | Ellipse ve elliptical arc desteği | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-026 | 5 |
| **N8-039** | Self-intersection tespiti ve güvenli onarım | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-024 | 3 |
| **N8-006** | Doğrulama yöntemi sınıflandırması | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-005 | 2 |
| **N8-012** | Eşzamanlılık ve worker görünümü | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-010 | 0 |
| **N8-015** | Architecture Decision Record sistemi | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-010 | 0 |
| **N8-036** | Tiny gap snap repair | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-035 | 0 |

### Katman 4 — 17 madde · ⚙️ 1 · 🤝 2 · 🖥️ 14  ·  26 BIL-gün / 7 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-123** | Machine profile | P1 | ❌ | 0.25 | 0.75 | ⚙️ | 🖥️N8-013 | 133 |
| **N8-056** | Regression CAD/DXF corpus | P1 | 🟡 | 0.70 | 0.30 | 🤝 | 🖥️N8-016 | 3 |
| **N8-017** | Conformance test paketi | P1 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-016 | 0 |
| **N8-106** | Genişletilebilir part metadata | P0 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-013 | 156 |
| **N8-029** | Outer contour ve hole modeli | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-025 | 123 |
| **N8-048** | Robust offset geometry | P1 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-025, 🖥️N8-033 | 89 |
| **N8-059** | Source birinci sınıf veri modeli | P0 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-013 | 86 |
| **N8-176** | Exact polygon narrow phase | P0 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-025, 🖥️N8-050 | 75 |
| **N8-014** | Güvenlik mimarisi görünümü | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-011, 🖥️N8-013 | 30 |
| **N8-019** | Yaşam döngüsü ve release süreci | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-016 | 9 |
| **N8-248** | Command-based undo/redo | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-013 | 8 |
| **N8-018** | Performans baseline ve bütçeleri | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-016 | 2 |
| **N8-032** | Adaptif curve polygonization | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-026, 🖥️N8-027, 🖥️N8-028 | 2 |
| **N8-041** | Invalid ve near-zero polygon kontrolü | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-039, 🖥️N8-040 | 2 |
| **N8-007** | Çift yönlü izlenebilirlik | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-006, 🖥️N8-016 | 1 |
| **N8-076** | Genişletilmiş DXF import | P0 | ✅ | 0.85 | 0.15 | 🖥️ | 🖥️N8-026, 🖥️N8-027, 🖥️N8-028, 🤝N8-098 | 1 |
| **N8-383** | Cross-platform ve offline deployment | P1 | 🟡 | 1.00 | 0.00 | 🖥️ | 🖥️N8-011 | 0 |

### Katman 5 — 37 madde · ⚙️ 5 · 🤝 5 · 🖥️ 27  ·  81 BIL-gün / 23 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-117** | Material category | P1 | ❌ | 0.40 | 0.60 | ⚙️ | 🖥️N8-106 | 93 |
| **N8-310** | Machine/controller capability model | P1 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-123 | 29 |
| **N8-125** | Tool database | P2 | ❌ | 0.20 | 0.80 | ⚙️ | ⚙️N8-123 | 20 |
| **N8-112** | Grain/direction metadata | P1 | 🟡 | 0.40 | 0.60 | ⚙️ | 🤝N8-098, 🖥️N8-106 | 16 |
| **N8-021** | Makine kontrolü mevzuat sınırı | P1 | ❌ | 0.30 | 0.70 | ⚙️ | 🤝N8-001, 🖥️N8-014 | 6 |
| **N8-262** | Machine-independent Toolpath IR | P1 | ❌ | 0.60 | 0.40 | 🤝 | 🖥️N8-013, ⚙️N8-123 | 76 |
| **N8-095** | Thickness override | P1 | 🟡 | 0.60 | 0.40 | 🤝 | 🖥️N8-106 | 20 |
| **N8-069** | Reusable extraction profile | P1 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-059, 🤝N8-098 | 9 |
| **N8-166** | Part-part spacing | P0 | 🟡 | 0.55 | 0.45 | 🤝 | 🖥️N8-048, 🖥️N8-050 | 7 |
| **N8-008** | Standart madde uyum matrisi | P1 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-007 | 0 |
| **N8-030** | Multiple holes desteği | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-029 | 73 |
| **N8-179** | No-Fit Polygon çekirdeği | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-034, 🖥️N8-176 | 73 |
| **N8-044** | Winding ve başlangıç vertex normalizasyonu | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-029 | 36 |
| **N8-060** | Source revision ve content hash | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-059 | 24 |
| **N8-249** | Project save/load ve JSON şeması | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-013, 🖥️N8-059, 🖥️N8-106 | 18 |
| **N8-088** | Sketch extraction | P1 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-035, 🖥️N8-059 | 15 |
| **N8-090** | Planar face extraction | P2 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-029, 🖥️N8-059 | 15 |
| **N8-339** | Network trust zones | P3 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-011, 🖥️N8-014 | 13 |
| **N8-337** | Authentication ve RBAC | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-014 | 11 |
| **N8-126** | Customer database | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-106 | 10 |
| **N8-108** | Priority, deadline ve order metadata | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-106 | 9 |
| **N8-336** | Device identity ve certificate enrollment | P3 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-014 | 9 |
| **N8-251** | Data grid sorting ve filtering | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-106 | 5 |
| **N8-381** | Public API ve plugin ecosystem | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-013, 🖥️N8-019 | 5 |
| **N8-074** | CAD metadata/BOM extraction | P1 | ❌ | 0.75 | 0.25 | 🖥️ | 🖥️N8-059, 🖥️N8-106 | 3 |
| **N8-338** | Encryption ve secrets management | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-014 | 3 |
| **N8-259** | Annotations ve part IDs | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-106 | 2 |
| **N8-057** | Known-optimum micro tests | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🤝N8-056 | 1 |
| **N8-109** | Job group constraint metadata | P2 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-106 | 1 |
| **N8-058** | Fuzz ve metamorphic testler | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-016, 🤝N8-056 | 0 |
| **N8-063** | Source exclusion | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-059 | 0 |
| **N8-077** | DWG import | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-076 | 0 |
| **N8-177** | Curve-aware collision fidelity | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-032, 🖥️N8-176 | 0 |
| **N8-260** | Display tolerance ve non-nestable fill | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-032 | 0 |
| **N8-342** | Secure development lifecycle | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-014, 🖥️N8-019 | 0 |
| **N8-385** | Maintainability ve module quality metrics | P1 | ❌ | 1.00 | 0.00 | 🖥️ | 🖥️N8-018, 🖥️N8-020 | 0 |
| **N8-386** | Operational observability | P1 | 🟡 | 1.00 | 0.00 | 🖥️ | 🖥️N8-011, 🖥️N8-019 | 0 |

### Katman 6 — 42 madde · ⚙️ 5 · 🤝 7 · 🖥️ 30  ·  92 BIL-gün / 32 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-263** | NC operation model | P1 | ❌ | 0.45 | 0.55 | ⚙️ | 🤝N8-262 | 65 |
| **N8-122** | Material process defaults | P1 | ❌ | 0.20 | 0.80 | ⚙️ | ⚙️N8-117, ⚙️N8-123 | 38 |
| **N8-118** | Density ve weight hesapları | P1 | ❌ | 0.40 | 0.60 | ⚙️ | ⚙️N8-117 | 6 |
| **N8-331** | Hazard analysis ve safety scope | P2 | ❌ | 0.20 | 0.80 | ⚙️ | 🖥️N8-014, ⚙️N8-021 | 5 |
| **N8-121** | Composite ve cured thickness | P3 | ❌ | 0.20 | 0.80 | ⚙️ | 🤝N8-095, ⚙️N8-117 | 0 |
| **N8-107** | Material ve thickness grouping | P0 | 🟡 | 0.60 | 0.40 | 🤝 | 🖥️N8-106, ⚙️N8-117 | 54 |
| **N8-089** | Sheet-metal flat pattern extraction | P1 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-088, 🤝N8-095, ⚙️N8-112 | 14 |
| **N8-119** | Material enable/disable, default ve color | P1 | ❌ | 0.70 | 0.30 | 🤝 | ⚙️N8-117 | 2 |
| **N8-071** | Extraction preview | P1 | 🟡 | 0.70 | 0.30 | 🤝 | 🤝N8-069 | 1 |
| **N8-049** | Kerf ve nest spacing ayrımı | P0 | 🟡 | 0.50 | 0.50 | 🤝 | 🖥️N8-048, 🤝N8-262 | 0 |
| **N8-070** | Müşteri/tedarikçi layer profilleri | P1 | ❌ | 0.65 | 0.35 | 🤝 | 🤝N8-069 | 0 |
| **N8-113** | Part-specific spacing override | P0 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-106, 🤝N8-166 | 0 |
| **N8-183** | Arbitrary-stock Inner-Fit Polygon | P1 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-048, 🖥️N8-179 | 65 |
| **N8-031** | Multi-contour ve compound region | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-030 | 50 |
| **N8-045** | Canonical origin ve translation normalizasyonu | P0 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-044 | 34 |
| **N8-221** | Result reproducibility envelope | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-060, 🖥️N8-220 | 20 |
| **N8-043** | Sınırsız containment derinliği importu | P0 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-030 | 17 |
| **N8-320** | Machine connector abstraction | P2 | ❌ | 0.75 | 0.25 | 🖥️ | ⚙️N8-310, 🖥️N8-339 | 12 |
| **N8-092** | Silhouette extraction | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-090 | 10 |
| **N8-091** | Extrusion extraction | P2 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-090 | 8 |
| **N8-365** | Job ve order management | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-108, 🖥️N8-126 | 8 |
| **N8-180** | NFP MultiPolygon ve hole robustness | P0 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-179 | 4 |
| **N8-356** | Export configuration profiles | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🤝N8-069, 🤝N8-098 | 4 |
| **N8-114** | Property inheritance/binding engine | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-106, ⚙️N8-117 | 2 |
| **N8-042** | Hole geçerlilik kuralları | P0 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-030, 🖥️N8-041 | 1 |
| **N8-062** | Projeye sonradan source ekleme | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-059, 🖥️N8-249 | 1 |
| **N8-081** | STEP AP242 import | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-059, 🖥️N8-090 | 1 |
| **N8-093** | Nest face authoring | P2 | ❌ | 0.75 | 0.25 | 🖥️ | 🖥️N8-090 | 1 |
| **N8-253** | Multi-cell bulk edit | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-248, 🖥️N8-251 | 1 |
| **N8-379** | PDM/PLM integration interface | P3 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-060, 🖥️N8-381 | 1 |
| **N8-055** | Property-based geometry tests | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-016, 🖥️N8-044 | 0 |
| **N8-075** | CSV/BOM iş girdisi | P1 | ❌ | 0.75 | 0.25 | 🖥️ | 🖥️N8-074 | 0 |
| **N8-170** | Same-sheet / separate-sheet group rules | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-109 | 0 |
| **N8-211** | Branch and bound | P3 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-057 | 0 |
| **N8-250** | Auto-save ve recovery UI | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-249 | 0 |
| **N8-252** | Column show/hide, reorder ve saved views | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-251 | 0 |
| **N8-255** | Shape ve material colors | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-106, ⚙️N8-117 | 0 |
| **N8-261** | Keyboard ve accessibility workflow | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-020, 🖥️N8-251 | 0 |
| **N8-302** | General CAM handoff/plugin interface | P2 | ❌ | 0.80 | 0.20 | 🖥️ | 🤝N8-262, 🖥️N8-381 | 0 |
| **N8-340** | Immutable audit log | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-337 | 0 |
| **N8-341** | Secure update ve artifact verification | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-019, 🖥️N8-338 | 0 |
| **N8-354** | XML ve JSON data interchange | P2 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-013, 🖥️N8-249 | 0 |

### Katman 7 — 42 madde · ⚙️ 7 · 🤝 10 · 🖥️ 25  ·  89 BIL-gün / 45 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-124** | Process parameter database | P2 | ❌ | 0.20 | 0.80 | ⚙️ | ⚙️N8-122, ⚙️N8-125 | 17 |
| **N8-265** | Kerf compensation | P1 | ❌ | 0.35 | 0.65 | ⚙️ | 🖥️N8-048, ⚙️N8-122, 🤝N8-262 | 17 |
| **N8-308** | ISO 6983 base postprocessor | P2 | ❌ | 0.45 | 0.55 | ⚙️ | ⚙️N8-263, ⚙️N8-310 | 15 |
| **N8-327** | ISO 9013 cut-quality profiles | P1 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-122 | 7 |
| **N8-332** | Safe-state, interlock ve emergency-stop interaction | P3 | ❌ | 0.35 | 0.65 | ⚙️ | 🖥️N8-320, ⚙️N8-331 | 2 |
| **N8-288** | Drilling operation support | P2 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-125, ⚙️N8-263 | 1 |
| **N8-287** | Multi-head cutting constraints | P3 | ❌ | 0.30 | 0.70 | ⚙️ | ⚙️N8-263, ⚙️N8-310 | 0 |
| **N8-264** | Contour role classification | P1 | 🟡 | 0.60 | 0.40 | 🤝 | 🤝N8-098, ⚙️N8-263 | 12 |
| **N8-096** | Preferred extraction method | P1 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-088, 🤝N8-089, 🖥️N8-090, 🖥️N8-091, 🖥️N8-092 | 7 |
| **N8-321** | OPC UA connector | P3 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-320, 🖥️N8-336 | 7 |
| **N8-322** | MTConnect connector | P3 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-320, 🖥️N8-336 | 7 |
| **N8-084** | Autodesk IPT adapter | P3 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-088, 🤝N8-089 | 4 |
| **N8-086** | SOLIDWORKS adapter | P3 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-060, 🤝N8-089 | 0 |
| **N8-258** | Etch/fabrication visualization | P1 | ❌ | 0.60 | 0.40 | 🤝 | 🤝N8-098, ⚙️N8-263 | 0 |
| **N8-300** | Manual toolpath editing | P2 | ❌ | 0.60 | 0.40 | 🤝 | 🖥️N8-248, ⚙️N8-263 | 0 |
| **N8-319** | STEP-NC / AP238 interoperability | P3 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-081, ⚙️N8-263 | 0 |
| **N8-360** | Part labeling ve marking output | P2 | 🟡 | 0.60 | 0.40 | 🤝 | 🖥️N8-259, ⚙️N8-263 | 0 |
| **N8-129** | Temel Sheet modeli | P0 | 🟡 | 0.80 | 0.20 | 🖥️ | 🤝N8-107, ⚙️N8-123 | 53 |
| **N8-022** | Format bağımsız geometri soyutlaması | P0 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-023, 🖥️N8-026, 🖥️N8-029, 🖥️N8-031 | 48 |
| **N8-046** | Canonical geometry signature | P1 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-044, 🖥️N8-045 | 30 |
| **N8-196** | Placement feasibility diagnostics | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-176, 🖥️N8-183 | 18 |
| **N8-267** | Inner-before-outer dependency DAG | P1 | ✅ | 0.80 | 0.20 | 🖥️ | 🖥️N8-043, ⚙️N8-263 | 13 |
| **N8-343** | Automatic rich nest report | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-106, 🖥️N8-221 | 10 |
| **N8-366** | ERP/MRP REST API | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-337, 🖥️N8-365 | 7 |
| **N8-185** | Sheet corner/edge candidates | P0 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-183 | 4 |
| **N8-186** | Existing vertex/edge candidates | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-180 | 2 |
| **N8-195** | Orientation/transform/AABB/hull caches | P1 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-045 | 2 |
| **N8-115** | Partial binding, unbind ve re-bind | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-114 | 1 |
| **N8-184** | Recursive part-in-part nesting | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-043, 🖥️N8-183 | 1 |
| **N8-335** | Command authorization ve dual approval | P3 | ❌ | 0.80 | 0.20 | 🖥️ | ⚙️N8-331, 🖥️N8-337 | 1 |
| **N8-051** | Topology-preserving simplification | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-031, 🖥️N8-038 | 0 |
| **N8-054** | Geometri provenance ve repair raporu | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-042, 🖥️N8-059 | 0 |
| **N8-072** | Batch/multiple file import | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-062, 🤝N8-069 | 0 |
| **N8-073** | Otomatik çoklu parça ayırma | P1 | 🟡 | 0.75 | 0.25 | 🖥️ | 🖥️N8-043, 🤝N8-071 | 0 |
| **N8-083** | STL planar/silhouette extraction | P2 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-092 | 0 |
| **N8-094** | Projection/extrusion direction authoring | P2 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-092, 🖥️N8-093 | 0 |
| **N8-189** | Contact-length score | P1 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-180 | 0 |
| **N8-254** | Copy/paste ve duplicate row | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-253 | 0 |
| **N8-355** | Selected-sheet ve multi-sheet export | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-356 | 0 |
| **N8-358** | SVG preview/export | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-356 | 0 |
| **N8-359** | OMX/ORD ve legacy format adapter’ları | P3 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-356, 🖥️N8-381 | 0 |
| **N8-380** | File locking, read-only sources ve workspace mapping | P3 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-379 | 0 |

### Katman 8 — 56 madde · ⚙️ 14 · 🤝 11 · 🖥️ 31  ·  105 BIL-gün / 74 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-274** | Lead-in/lead-out generation | P2 | ❌ | 0.35 | 0.65 | ⚙️ | 🤝N8-264, ⚙️N8-265 | 9 |
| **N8-304** | Estimated machine time engine | P1 | ❌ | 0.40 | 0.60 | ⚙️ | ⚙️N8-124, ⚙️N8-263 | 8 |
| **N8-169** | Common-line eligibility constraint | P2 | ❌ | 0.35 | 0.65 | ⚙️ | ⚙️N8-123, 🤝N8-166, ⚙️N8-327 | 1 |
| **N8-328** | Quality/tolerance rule validation | P2 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-265, ⚙️N8-327 | 1 |
| **N8-329** | ISO 17658 defect taxonomy | P2 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-327 | 1 |
| **N8-142** | Stack cutting / stack size | P2 | ❌ | 0.40 | 0.60 | ⚙️ | ⚙️N8-118, 🖥️N8-129 | 0 |
| **N8-168** | Quality-driven spacing | P2 | ❌ | 0.25 | 0.75 | ⚙️ | 🤝N8-166, ⚙️N8-327 | 0 |
| **N8-276** | Automatic corner treatment | P2 | ❌ | 0.20 | 0.80 | ⚙️ | ⚙️N8-124, ⚙️N8-265 | 0 |
| **N8-280** | Oxyfuel preheat timing | P2 | ❌ | 0.10 | 0.90 | ⚙️ | ⚙️N8-124, ⚙️N8-263 | 0 |
| **N8-282** | Waterjet quality ve dynamic feed | P2 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-124, ⚙️N8-263 | 0 |
| **N8-283** | Automatic height-control disable rules | P2 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-124, ⚙️N8-263 | 0 |
| **N8-284** | Protective-film vaporization | P3 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-124, ⚙️N8-263 | 0 |
| **N8-289** | Tap ve countersink operations | P3 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-288 | 0 |
| **N8-333** | Unexpected restart prevention | P3 | ❌ | 0.45 | 0.55 | ⚙️ | ⚙️N8-332 | 0 |
| **N8-268** | Global cut-order optimization | P1 | 🟡 | 0.60 | 0.40 | 🤝 | 🖥️N8-267 | 9 |
| **N8-307** | Nest→Toolpath→NC pipeline | P1 | ❌ | 0.70 | 0.30 | 🤝 | 🤝N8-262, ⚙️N8-308 | 9 |
| **N8-097** | Source-specific nest metadata | P1 | ❌ | 0.60 | 0.40 | 🤝 | 🤝N8-096, ⚙️N8-112 | 6 |
| **N8-324** | Live machine status monitoring | P3 | ❌ | 0.65 | 0.35 | 🤝 | 🤝N8-321, 🤝N8-322 | 6 |
| **N8-167** | Per-side sheet edge spacing | P0 | 🟡 | 0.55 | 0.45 | 🤝 | 🖥️N8-129, 🤝N8-166 | 2 |
| **N8-313** | NC syntax validation | P1 | ❌ | 0.70 | 0.30 | 🤝 | ⚙️N8-308 | 2 |
| **N8-085** | Autodesk IAM/assembly adapter | P3 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-074, 🤝N8-084 | 1 |
| **N8-087** | Creo adapter | P3 | ❌ | 0.70 | 0.30 | 🤝 | 🤝N8-084 | 0 |
| **N8-245** | Cut direction editor | P2 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-248, 🤝N8-264 | 0 |
| **N8-299** | Versioned process rule tables | P1 | ❌ | 0.50 | 0.50 | 🤝 | ⚙️N8-124 | 0 |
| **N8-382** | Pipe/fittings nesting discovery track | P4 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-022 | 0 |
| **N8-132** | Irregular polygon stock | P1 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-129, 🖥️N8-183 | 38 |
| **N8-104** | PartDefinition ve PartInstance ayrımı | P0 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-046 | 23 |
| **N8-216** | Geometry complexity score | P2 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-022 | 22 |
| **N8-134** | Finite inventory quantity | P1 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-129 | 15 |
| **N8-061** | Source→Shape one-to-many ilişkisi | P0 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-022, 🖥️N8-059 | 12 |
| **N8-236** | Drag placement | P1 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-183, 🖥️N8-196 | 8 |
| **N8-130** | Multiple sheet sizes | P1 | ✅ | 0.80 | 0.20 | 🖥️ | 🖥️N8-129 | 7 |
| **N8-099** | 2D CAD çizim primitive’leri | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-022 | 5 |
| **N8-204** | Local move search | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-196 | 5 |
| **N8-348** | Report section show/hide | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-343 | 4 |
| **N8-181** | NFP cache | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-046, 🖥️N8-179 | 3 |
| **N8-190** | Four-corner bottom heuristic | P0 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-185 | 3 |
| **N8-136** | Stock enable/disable ve default | P1 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-129 | 2 |
| **N8-311** | Postprocessor SDK | P2 | ❌ | 0.75 | 0.25 | 🖥️ | ⚙️N8-308 | 2 |
| **N8-367** | Work-order processing | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-366 | 2 |
| **N8-079** | PDF vector import | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-022 | 1 |
| **N8-159** | Rotational symmetry period | P1 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-030, 🖥️N8-046 | 1 |
| **N8-175** | AABB broad phase | P0 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-195 | 1 |
| **N8-187** | NFP vertex/intersection candidates | P1 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-183, 🖥️N8-186 | 1 |
| **N8-047** | Duplicate part detection | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-046 | 0 |
| **N8-078** | SVG import | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-022 | 0 |
| **N8-082** | IGES import | P3 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-022, 🖥️N8-028 | 0 |
| **N8-116** | Binding status UI | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-115, 🖥️N8-251 | 0 |
| **N8-120** | Provider material import/synchronization | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🤝N8-119, 🖥️N8-366 | 0 |
| **N8-174** | Constraint explainability | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-196 | 0 |
| **N8-188** | Hole boundary candidates | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-184 | 0 |
| **N8-344** | Part preview ve property/source summary | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-259, 🖥️N8-343 | 0 |
| **N8-347** | Failed/unplaced part analysis | P1 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-196, 🖥️N8-343 | 0 |
| **N8-353** | XLSX ve CSV report export | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-343 | 0 |
| **N8-357** | DXF production export | P0 | 🟡 | 0.85 | 0.15 | 🖥️ | 🤝N8-264, 🖥️N8-356 | 0 |
| **N8-372** | Generic steel-fabrication connectors | P3 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-366, 🖥️N8-381 | 0 |

### Katman 9 — 55 madde · ⚙️ 13 · 🤝 10 · 🖥️ 32  ·  106 BIL-gün / 59 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-144** | Machine keep-out zones | P1 | 🟡 | 0.35 | 0.65 | ⚙️ | ⚙️N8-123, 🖥️N8-132 | 6 |
| **N8-271** | Chain cutting | P2 | ❌ | 0.35 | 0.65 | ⚙️ | 🖥️N8-267, ⚙️N8-274 | 4 |
| **N8-290** | Bevel angle ve side modeli | P2 | ❌ | 0.30 | 0.70 | ⚙️ | 🤝N8-097, ⚙️N8-263 | 4 |
| **N8-278** | Plate-edge utilization strategy | P2 | ❌ | 0.30 | 0.70 | ⚙️ | 🤝N8-167, ⚙️N8-265 | 1 |
| **N8-295** | Repositioning machine planning | P2 | ❌ | 0.35 | 0.65 | ⚙️ | 🤝N8-268, ⚙️N8-310 | 1 |
| **N8-247** | Lead-in/out editor | P2 | ❌ | 0.40 | 0.60 | ⚙️ | 🖥️N8-248, ⚙️N8-274 | 0 |
| **N8-266** | Common-line cutting | P2 | ❌ | 0.30 | 0.70 | ⚙️ | ⚙️N8-169, ⚙️N8-265 | 0 |
| **N8-275** | Heat-aware sequencing | P3 | ❌ | 0.25 | 0.75 | ⚙️ | 🤝N8-268 | 0 |
| **N8-277** | Small-hole quality optimization | P2 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-124, ⚙️N8-274 | 0 |
| **N8-281** | Waterjet moving pierce | P2 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-124, ⚙️N8-274 | 0 |
| **N8-303** | Quality-aware CAM trade-off engine | P2 | ❌ | 0.30 | 0.70 | ⚙️ | ⚙️N8-328 | 0 |
| **N8-305** | Tool-life consumption estimate | P2 | ❌ | 0.20 | 0.80 | ⚙️ | ⚙️N8-125, ⚙️N8-304 | 0 |
| **N8-309** | Vendor/controller postprocessor profiles | P2 | ❌ | 0.40 | 0.60 | ⚙️ | ⚙️N8-308, 🖥️N8-311 | 0 |
| **N8-110** | Rotation policy alanı | P0 | ✅ | 0.60 | 0.40 | 🤝 | 🖥️N8-104 | 6 |
| **N8-111** | Mirror ve reversible alanları | P0 | 🟡 | 0.60 | 0.40 | 🤝 | 🖥️N8-104 | 4 |
| **N8-301** | Animated cut simulation | P1 | ❌ | 0.70 | 0.30 | 🤝 | ⚙️N8-304 | 1 |
| **N8-325** | Alarm ve downtime state model | P3 | ❌ | 0.50 | 0.50 | 🤝 | 🤝N8-324 | 1 |
| **N8-127** | Parametric shape library | P2 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-099 | 0 |
| **N8-143** | Sheet defect zones | P2 | 🟡 | 0.50 | 0.50 | 🤝 | 🖥️N8-132 | 0 |
| **N8-173** | Configurable starting corner | P1 | 🟡 | 0.70 | 0.30 | 🤝 | 🖥️N8-190 | 0 |
| **N8-246** | Cut sequence editor | P2 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-248, 🤝N8-268 | 0 |
| **N8-312** | Postprocessor configuration UI | P2 | ❌ | 0.60 | 0.40 | 🤝 | 🖥️N8-311 | 0 |
| **N8-314** | NC semantic trace validation | P1 | ❌ | 0.60 | 0.40 | 🤝 | 🤝N8-307, 🤝N8-313 | 0 |
| **N8-146** | Remnant birinci sınıf modeli | P1 | ✅ | 0.80 | 0.20 | 🖥️ | 🖥️N8-132 | 27 |
| **N8-194** | Hard-to-place score | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-216 | 19 |
| **N8-064** | Dependency graph | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-059, 🖥️N8-061 | 11 |
| **N8-318** | NC package manifest ve lineage | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-221, 🤝N8-307 | 7 |
| **N8-138** | AS_LISTED stock selection | P1 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-130, 🖥️N8-134 | 5 |
| **N8-373** | 3D nest result extrusion | P3 | ❌ | 0.80 | 0.20 | 🖥️ | 🤝N8-095, 🖥️N8-104 | 5 |
| **N8-171** | Lock part constraint | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-104, 🖥️N8-249 | 3 |
| **N8-205** | Remove and reinsert | P2 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-204 | 3 |
| **N8-206** | Swap search | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-204 | 3 |
| **N8-349** | Custom report templates | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-348 | 3 |
| **N8-239** | Grid, vertex, edge, center ve sheet snap | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-236 | 2 |
| **N8-100** | Trim ve extend | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-099 | 1 |
| **N8-191** | Compactness score | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-190 | 1 |
| **N8-215** | Dynamic search budget | P2 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-216 | 1 |
| **N8-237** | Rotate, mirror, duplicate ve delete araçları | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-236, 🖥️N8-248 | 1 |
| **N8-269** | Rapid travel routing | P2 | 🟡 | 0.75 | 0.25 | 🖥️ | 🤝N8-268 | 1 |
| **N8-080** | Raster-to-vector | P3 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-079 | 0 |
| **N8-101** | Fillet, chamfer ve CAD offset | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-048, 🖥️N8-099 | 0 |
| **N8-102** | Copy, array ve transform araçları | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-099 | 0 |
| **N8-105** | Quantity yönetimi | P0 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-104 | 0 |
| **N8-128** | Project templates | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🤝N8-119, 🖥️N8-136, 🖥️N8-249 | 0 |
| **N8-131** | Multi-sheet nesting | P1 | ✅ | 0.80 | 0.20 | 🖥️ | 🖥️N8-130 | 0 |
| **N8-135** | Infinite stock | P1 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-134 | 0 |
| **N8-137** | Multiple default stock sets | P2 | ❌ | 0.80 | 0.20 | 🖥️ | ⚙️N8-123, 🖥️N8-136 | 0 |
| **N8-178** | Spatial index | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-175 | 0 |
| **N8-182** | Memory-budgeted cache | P2 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-181 | 0 |
| **N8-198** | Geometry/placement debug visualizer | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-187, 🖥️N8-196 | 0 |
| **N8-199** | Placement benchmark ve profiling | P1 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-018, 🖥️N8-181 | 0 |
| **N8-219** | Parallel search | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-181, 🖥️N8-197 | 0 |
| **N8-240** | Live collision ve constraint feedback | P1 | ✅ | 0.90 | 0.10 | 🖥️ | 🖥️N8-196, 🖥️N8-236 | 0 |
| **N8-256** | Sheet border ve dimension overlay | P1 | 🟡 | 0.85 | 0.15 | 🖥️ | 🖥️N8-132 | 0 |
| **N8-316** | NC program preview ve diff | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🤝N8-313 | 0 |

### Katman 10 — 32 madde · ⚙️ 10 · 🤝 4 · 🖥️ 18  ·  59 BIL-gün / 41 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-270** | Pierce minimization | P2 | ❌ | 0.40 | 0.60 | ⚙️ | 🤝N8-268, ⚙️N8-271 | 2 |
| **N8-291** | V/X/K bevel strategies | P3 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-290 | 2 |
| **N8-145** | Cutting table slat map | P2 | ❌ | 0.30 | 0.70 | ⚙️ | ⚙️N8-144 | 1 |
| **N8-272** | Bridging | P2 | ❌ | 0.30 | 0.70 | ⚙️ | ⚙️N8-271 | 0 |
| **N8-273** | Tabs/microjoints | P2 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-144, 🖥️N8-267 | 0 |
| **N8-279** | Rapid transition optimization | P2 | ❌ | 0.30 | 0.70 | ⚙️ | 🖥️N8-269, ⚙️N8-310 | 0 |
| **N8-285** | Edge piercing | P2 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-278 | 0 |
| **N8-292** | Bevel kerf ve compensation | P3 | ❌ | 0.15 | 0.85 | ⚙️ | ⚙️N8-265, ⚙️N8-290 | 0 |
| **N8-296** | Clamp transition planning | P2 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-144, ⚙️N8-295 | 0 |
| **N8-315** | Machine envelope ve kinematic simulation | P2 | ❌ | 0.40 | 0.60 | ⚙️ | 🤝N8-301, ⚙️N8-310 | 0 |
| **N8-326** | Production result ingestion | P2 | ❌ | 0.60 | 0.40 | 🤝 | 🖥️N8-318, 🤝N8-324 | 4 |
| **N8-161** | Mirror policy üçlüsü | P0 | 🟡 | 0.70 | 0.30 | 🤝 | 🤝N8-111 | 3 |
| **N8-156** | DISCRETE rotation set | P0 | 🟡 | 0.70 | 0.30 | 🤝 | 🤝N8-110 | 1 |
| **N8-155** | FIXED rotation | P0 | ✅ | 0.70 | 0.30 | 🤝 | 🤝N8-110 | 0 |
| **N8-200** | Part ordering stratejileri | P1 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-194 | 18 |
| **N8-149** | Remnant quality score | P2 | ✅ | 0.80 | 0.20 | 🖥️ | 🖥️N8-146 | 17 |
| **N8-147** | Remnant inventory | P2 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-134, 🖥️N8-146 | 9 |
| **N8-065** | Dirty/outdated state machine | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-064 | 5 |
| **N8-230** | Optimization Study/Scenario entity | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-064, 🖥️N8-249 | 5 |
| **N8-375** | Multi-body output | P3 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-373 | 3 |
| **N8-157** | FREE rotation | P1 | ✅ | 0.75 | 0.25 | 🖥️ | 🤝N8-110 | 2 |
| **N8-207** | Cross-sheet/orientation/mirror moves | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-205, 🖥️N8-206 | 2 |
| **N8-350** | Print-ready report | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-349 | 2 |
| **N8-172** | Partial re-nest constraint set | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-171 | 1 |
| **N8-238** | Lock/unlock ve move-to-sheet | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-171, 🖥️N8-236 | 1 |
| **N8-241** | Manual push | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-239 | 1 |
| **N8-317** | Signed NC job package | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-318, 🖥️N8-338 | 1 |
| **N8-103** | Dimensions, constraints ve entity editing | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-099, 🖥️N8-100 | 0 |
| **N8-140** | BEST_SINGLE_SIZE policy | P1 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-138 | 0 |
| **N8-214** | FAST/BALANCED/BEST presets | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-215 | 0 |
| **N8-243** | Cluster-based movement | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-237 | 0 |
| **N8-374** | Detailed 3D source reuse | P3 | ❌ | 0.80 | 0.20 | 🖥️ | 🤝N8-084, 🖥️N8-373 | 0 |

### Katman 11 — 31 madde · ⚙️ 6 · 🤝 2 · 🖥️ 23  ·  80 BIL-gün / 32 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-293** | Torch-tilt clearance ve collision | P3 | ❌ | 0.40 | 0.60 | ⚙️ | ⚙️N8-144, ⚙️N8-291 | 1 |
| **N8-163** | Manufacturing mirror constraint | P1 | ❌ | 0.35 | 0.65 | ⚙️ | 🤝N8-097, 🤝N8-161 | 0 |
| **N8-165** | Grain exact ve tolerance constraint | P1 | 🟡 | 0.45 | 0.55 | ⚙️ | ⚙️N8-112, 🖥️N8-157 | 0 |
| **N8-286** | Pre-piercing pass | P2 | ❌ | 0.30 | 0.70 | ⚙️ | ⚙️N8-270 | 0 |
| **N8-297** | Slat-aware pierce/cut planning | P3 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-145, ⚙️N8-270 | 0 |
| **N8-330** | Inspection feedback loop | P3 | ❌ | 0.30 | 0.70 | ⚙️ | 🤝N8-326, ⚙️N8-329 | 0 |
| **N8-298** | Remnant trim operations | P2 | ❌ | 0.50 | 0.50 | 🤝 | 🖥️N8-149, ⚙️N8-263 | 2 |
| **N8-323** | Job dispatch ve acknowledgement | P3 | ❌ | 0.60 | 0.40 | 🤝 | 🖥️N8-317, ⚙️N8-331, 🖥️N8-335 | 0 |
| **N8-201** | Multiple greedy runs | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-200 | 17 |
| **N8-193** | Fragmentation ve usable-region score | P2 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-149 | 13 |
| **N8-154** | Inventory lot, location ve cost traceability | P2 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-147 | 5 |
| **N8-369** | Production feedback synchronization | P3 | ❌ | 0.90 | 0.10 | 🖥️ | 🤝N8-326, 🖥️N8-366 | 2 |
| **N8-066** | Refresh selected | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-065 | 1 |
| **N8-067** | Update all | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-065 | 1 |
| **N8-162** | Full-region mirror redundancy | P1 | ✅ | 0.85 | 0.15 | 🖥️ | 🖥️N8-046, 🤝N8-161 | 1 |
| **N8-209** | Simulated annealing | P3 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-207 | 1 |
| **N8-345** | Sheet, inventory ve area details | P1 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-147, 🖥️N8-343 | 1 |
| **N8-148** | Remnant-first allocation policy | P1 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-138, 🖥️N8-147 | 0 |
| **N8-158** | AUTO candidate angles | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-022, 🖥️N8-157 | 0 |
| **N8-160** | Fast rotation mode | P1 | ✅ | 0.75 | 0.25 | 🖥️ | 🤝N8-156, 🖥️N8-159 | 0 |
| **N8-231** | Automatic calculate | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-065, 🖥️N8-230 | 0 |
| **N8-233** | Study-specific stock strategy | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-138, 🖥️N8-230 | 0 |
| **N8-242** | Auto-push | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-241 | 0 |
| **N8-244** | Interactive partial re-nest | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-172, 🖥️N8-238 | 0 |
| **N8-306** | Associative toolpath invalidation | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-065, 🤝N8-262 | 0 |
| **N8-351** | Self-contained HTML report | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-350 | 0 |
| **N8-352** | PDF report export | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-350 | 0 |
| **N8-368** | Stock synchronization | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-147, 🖥️N8-366 | 0 |
| **N8-376** | Assembly output | P3 | ❌ | 0.80 | 0.20 | 🖥️ | 🤝N8-085, 🖥️N8-375 | 0 |
| **N8-377** | Include stock in 3D output | P3 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-132, 🖥️N8-375 | 0 |
| **N8-378** | Identical-instance grouping | P3 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-104, 🖥️N8-375 | 0 |

### Katman 12 — 11 madde · ⚙️ 2 · 🤝 2 · 🖥️ 7  ·  20 BIL-gün / 10 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-362** | Detailed cost model | P2 | ❌ | 0.45 | 0.55 | ⚙️ | ⚙️N8-118, 🖥️N8-154, ⚙️N8-304 | 4 |
| **N8-294** | Bevel lead ve sequence optimization | P3 | ❌ | 0.25 | 0.75 | ⚙️ | ⚙️N8-274, ⚙️N8-293 | 0 |
| **N8-153** | Remnant trim-line generation | P2 | 🟡 | 0.60 | 0.40 | 🤝 | 🖥️N8-149, 🤝N8-298 | 1 |
| **N8-370** | ISA-95 / IEC 62264 manufacturing model | P3 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-367, 🖥️N8-369 | 1 |
| **N8-213** | Anytime optimization | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-201 | 11 |
| **N8-217** | Multi-objective optimization | P1 | 🟡 | 0.80 | 0.20 | 🖥️ | 🖥️N8-193 | 11 |
| **N8-202** | Randomized greedy | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-197, 🖥️N8-201 | 2 |
| **N8-208** | Beam search | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-201 | 1 |
| **N8-068** | Otomatik veya manuel propagation politikası | P1 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-066, 🖥️N8-067 | 0 |
| **N8-164** | Lazy mirror search | P2 | ✅ | 0.85 | 0.15 | 🖥️ | 🖥️N8-162 | 0 |
| **N8-192** | Cavity-fit score | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-191, 🖥️N8-193 | 0 |

### Katman 13 — 16 madde · ⚙️ 0 · 🤝 2 · 🖥️ 14  ·  36 BIL-gün / 8 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-363** | Part cost allocation | P2 | ❌ | 0.60 | 0.40 | 🤝 | ⚙️N8-362 | 1 |
| **N8-371** | ISO 22400 KPI model | P3 | ❌ | 0.50 | 0.50 | 🤝 | 🤝N8-325, 🤝N8-370 | 0 |
| **N8-226** | Safe cancellation | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-213 | 6 |
| **N8-151** | Minimize remnant length objective | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-149, 🖥️N8-217 | 2 |
| **N8-218** | Lexicographic objective engine | P1 | 🟡 | 0.95 | 0.05 | 🖥️ | 🖥️N8-217 | 2 |
| **N8-139** | BEST_MIX stock selection | P1 | ❌ | 0.80 | 0.20 | 🖥️ | 🖥️N8-138, 🖥️N8-217 | 1 |
| **N8-150** | Minimize remnant width objective | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-149, 🖥️N8-217 | 1 |
| **N8-203** | Random restart | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-202 | 1 |
| **N8-212** | Hybrid optimizer pipeline | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-205, 🖥️N8-208, 🖥️N8-209 | 0 |
| **N8-222** | Minimum runtime | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-213 | 0 |
| **N8-223** | Maximum runtime | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-213 | 0 |
| **N8-224** | Target yield stop condition | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-213, 🖥️N8-217 | 0 |
| **N8-225** | No-improvement stop condition | P1 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-213 | 0 |
| **N8-232** | Compare studies, nests and sheets | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-217, 🖥️N8-230 | 0 |
| **N8-257** | Trim ve remnant visualization | P1 | ✅ | 0.85 | 0.15 | 🖥️ | 🖥️N8-146, 🤝N8-153 | 0 |
| **N8-346** | Count, efficiency, cost ve area charts | P2 | ❌ | 0.85 | 0.15 | 🖥️ | 🖥️N8-345, ⚙️N8-362 | 0 |

### Katman 14 — 8 madde · ⚙️ 0 · 🤝 3 · 🖥️ 5  ·  22 BIL-gün / 5 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-133** | Roll stock | P2 | ❌ | 0.60 | 0.40 | 🤝 | 🖥️N8-129, 🖥️N8-151 | 0 |
| **N8-141** | LOWEST_COST stock policy | P2 | ❌ | 0.60 | 0.40 | 🤝 | 🖥️N8-139, ⚙️N8-362 | 0 |
| **N8-364** | Quotation engine | P2 | ❌ | 0.70 | 0.30 | 🤝 | 🖥️N8-126, 🤝N8-363 | 0 |
| **N8-227** | Crash-safe checkpoint/resume | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-226, 🖥️N8-249 | 2 |
| **N8-228** | Background worker architecture | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-226 | 2 |
| **N8-234** | Study-specific objective profile | P1 | 🟡 | 0.90 | 0.10 | 🖥️ | 🖥️N8-218, 🖥️N8-230 | 1 |
| **N8-152** | Minimize width×length objective | P2 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-150, 🖥️N8-151 | 0 |
| **N8-210** | Genetic search over decisions | P3 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-203 | 0 |

### Katman 15 — 3 madde · ⚙️ 0 · 🤝 0 · 🖥️ 3  ·  6 BIL-gün / 1 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-229** | Gerçekçi progress model | P1 | ✅ | 0.95 | 0.05 | 🖥️ | 🖥️N8-228 | 1 |
| **N8-384** | Fault-tolerance ve reliability SLO’ları | P1 | ❌ | 0.90 | 0.10 | 🖥️ | 🖥️N8-020, 🖥️N8-227 | 1 |
| **N8-235** | Reproducible experiment runner | P2 | ❌ | 0.95 | 0.05 | 🖥️ | 🖥️N8-221, 🖥️N8-234 | 0 |

### Katman 16 — 2 madde · ⚙️ 0 · 🤝 1 · 🖥️ 1  ·  2 BIL-gün / 2 MAK-gün

| ID | Başlık | P | D | BIL | MAK | Sahip | ← Ön koşul | Kald. |
|---|---|---|---|---:|---:|---|---|---:|
| **N8-334** | Fault handling ve controlled recovery | P2 | ❌ | 0.60 | 0.40 | 🤝 | ⚙️N8-332, 🖥️N8-384 | 0 |
| **N8-361** | Real-time optimizer statistics | P1 | ✅ | 0.85 | 0.15 | 🖥️ | 🖥️N8-229 | 0 |
