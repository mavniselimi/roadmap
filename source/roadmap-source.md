# 386 Gereksinim — Tam Ön Koşul Zinciri (Bağımlılık Sırası)

`docs/roadmap-386-durum.md`'deki **386 maddenin tamamı**, "A, B'nin ön
koşuludur; B, C'nin ön koşuludur" biçiminde bir bağımlılık grafiğine
döküldü ve **topolojik olarak sıralandı**.

## Nasıl doğrulandı

Bu sıra elle yazılmadı — grafik olarak kuruldu ve makineyle denetlendi:

- **386/386 madde** grafikte, her birinin ön koşulları açıkça tanımlı.
- **Döngü yok.** İlk kurulumda bir döngü çıktı ve düzeltildi:
  `N8-154 → N8-362 → N8-154` — maliyet modelini lot maliyetinin ön koşulu
  yapmıştım, oysa lot maliyeti yalnızca bir alan. Yön ters çevrildi.
- **Her zincir halkası doğrulandı:** aşağıdaki her `A → B` ifadesi için
  A'nın gerçekten B'nin ön koşul listesinde olduğu denetlendi.
- **17 katman** çıktı. Aynı katmandaki maddeler birbirini beklemez —
  **paralel yapılabilirler**. İki kişilik ekip için asıl bilgi budur.

## Sütunlar

| sütun | anlamı |
|---|---|
| **Kat** | Topolojik katman. Kat *n*, ancak kat *n−1*'e kadar her şey bitince başlayabilir |
| **← Ön koşul** | Bu madde başlamadan bitmiş olması gerekenler |
| **→ Açtığı** | Bu madde bitmeden başlayamayacak olanlar (doğrudan) |
| **Kald.** | Kaldıraç: geçişli olarak kaç madde bu maddeyi bekliyor |

---

## 1. Kritik yol — en uzun ön koşul zinciri

Grafikteki en uzun zincir **17 halka**. Bu, projenin teorik en kısa
süresidir: kaç kişi olursanız olun bu zincir sırayla yapılmak zorunda.

 1. **N8-033** ✅ P0 — Merkezi tolerance sistemi
    ↓
 2. **N8-023** 🟡 P0 — Point, segment ve polyline desteği
    ↓
 3. **N8-024** ✅ P0 — Kapalı polygon desteği
    ↓
 4. **N8-025** ✅ P0 — Concave ve convex polygon desteği
    ↓
 5. **N8-029** ✅ P0 — Outer contour ve hole modeli
    ↓
 6. **N8-030** ✅ P0 — Multiple holes desteği
    ↓
 7. **N8-031** ❌ P1 — Multi-contour ve compound region
    ↓
 8. **N8-022** 🟡 P0 — Format bağımsız geometri soyutlaması
    ↓
 9. **N8-216** 🟡 P2 — Geometry complexity score
    ↓
10. **N8-194** ❌ P2 — Hard-to-place score
    ↓
11. **N8-200** 🟡 P1 — Part ordering stratejileri
    ↓
12. **N8-201** ✅ P1 — Multiple greedy runs
    ↓
13. **N8-213** ✅ P1 — Anytime optimization
    ↓
14. **N8-226** ✅ P1 — Safe cancellation
    ↓
15. **N8-227** ❌ P2 — Crash-safe checkpoint/resume
    ↓
16. **N8-384** ❌ P1 — Fault-tolerance ve reliability SLO’ları
    ↓
17. **N8-334** ❌ P2 — Fault handling ve controlled recovery

Okunuşu: tolerans sistemi olmadan doğru parça okunamaz; parça okunmadan
kapalı kontur, kontur olmadan delik modeli, delik modeli olmadan bileşik
bölge, o olmadan format bağımsız kernel, o olmadan karmaşıklık skoru, o
olmadan zor-parça skoru, o olmadan sıralama, sıralama olmadan çoklu greedy,
o olmadan anytime, o olmadan güvenli iptal, o olmadan checkpoint, o olmadan
güvenilirlik SLO'su, o olmadan kontrollü hata kurtarma.

---

## 2. En yüksek kaldıraçlı 25 madde

"Kaldıraç" = geçişli olarak kaç madde bu maddeyi bekliyor. **Bu tablo,
sıranın neden bu sıra olduğunun tek cümlelik cevabıdır.**

| Sıra | ID | Başlık | P | Durum | Kaldıraç | Kat |
|---:|---|---|---|---|---:|---:|
| 1 | **N8-033** | Merkezi tolerance sistemi | P0 | ✅ | **256** | 0 |
| 2 | **N8-001** | Ürün kapsam sınırı | P0 | 🟡 | **254** | 0 |
| 3 | **N8-009** | Paydaş ve concern modeli | P1 | ❌ | **253** | 1 |
| 4 | **N8-010** | Mantıksal mimari görünümü | P0 | 🟡 | **250** | 2 |
| 5 | **N8-013** | Veri sahipliği ve arayüz sözleşmeleri | P0 | 🟡 | **244** | 3 |
| 6 | **N8-023** | Point, segment ve polyline desteği | P0 | 🟡 | **232** | 1 |
| 7 | **N8-024** | Kapalı polygon desteği | P0 | ✅ | **202** | 2 |
| 8 | **N8-025** | Concave ve convex polygon desteği | P0 | ✅ | **199** | 3 |
| 9 | **N8-106** | Genişletilebilir part metadata | P0 | ❌ | **156** | 4 |
| 10 | **N8-123** | Machine profile | P1 | ❌ | **133** | 4 |
| 11 | **N8-029** | Outer contour ve hole modeli | P0 | ✅ | **123** | 4 |
| 12 | **N8-034** | Sabit ölçekli sağlam aritmetik | P0 | ✅ | **107** | 0 |
| 13 | **N8-050** | Touching ve epsilon politikası | P0 | ✅ | **106** | 1 |
| 14 | **N8-117** | Material category | P1 | ❌ | **93** | 5 |
| 15 | **N8-048** | Robust offset geometry | P1 | ✅ | **89** | 4 |
| 16 | **N8-059** | Source birinci sınıf veri modeli | P0 | ❌ | **86** | 4 |
| 17 | **N8-262** | Machine-independent Toolpath IR | P1 | ❌ | **76** | 5 |
| 18 | **N8-176** | Exact polygon narrow phase | P0 | ✅ | **75** | 4 |
| 19 | **N8-030** | Multiple holes desteği | P0 | ✅ | **73** | 5 |
| 20 | **N8-179** | No-Fit Polygon çekirdeği | P1 | ✅ | **73** | 5 |
| 21 | **N8-183** | Arbitrary-stock Inner-Fit Polygon | P1 | 🟡 | **65** | 6 |
| 22 | **N8-263** | NC operation model | P1 | ❌ | **65** | 6 |
| 23 | **N8-026** | Circle ve arc desteği | P0 | ✅ | **56** | 2 |
| 24 | **N8-107** | Material ve thickness grouping | P0 | 🟡 | **54** | 6 |
| 25 | **N8-129** | Temel Sheet modeli | P0 | 🟡 | **53** | 7 |

Dikkat: ilk sekizin **yedisi zaten VAR ya da KISMİ** — yani deponun
ayakta durduğu temel doğru yere kurulmuş; sıra bunları yeniden keşfetmeyecek.
İlk 25 içinde **tamamen açık** olan yüksek kaldıraçlılar sırasıyla:
**N8-009** (253), **N8-106** (156), **N8-123** (133), **N8-117** (93), **N8-059** (86), **N8-262** (76).
Sıralama pratikte bu altı maddenin etrafında dönüyor.

---

## 3. Ana zincirler — "A, B'nin ön koşulu" biçiminde

Grafikteki en önemli 12 omurga. Her ok doğrulanmış bir ön koşul kenarıdır.

### 3.1 Geometri omurgası — her şeyin altında

**N8-033** → **N8-023** → **N8-024** → **N8-025** → **N8-029** → **N8-030** → **N8-043** → **N8-184**

- `N8-033` ✅ P0 · kat 0 · kaldıraç 256 — Merkezi tolerance sistemi
- `N8-023` 🟡 P0 · kat 1 · kaldıraç 232 — Point, segment ve polyline desteği
- `N8-024` ✅ P0 · kat 2 · kaldıraç 202 — Kapalı polygon desteği
- `N8-025` ✅ P0 · kat 3 · kaldıraç 199 — Concave ve convex polygon desteği
- `N8-029` ✅ P0 · kat 4 · kaldıraç 123 — Outer contour ve hole modeli
- `N8-030` ✅ P0 · kat 5 · kaldıraç 73 — Multiple holes desteği
- `N8-043` ❌ P0 · kat 6 · kaldıraç 17 — Sınırsız containment derinliği importu
- `N8-184` ✅ P1 · kat 7 · kaldıraç 1 — Recursive part-in-part nesting

Tolerans → nokta/segment → kapalı kontur → içbükey/dışbükey → dış kontur+delik → çoklu delik → sınırsız derinlik → parça-içinde-parça. **N8-043 burada:** derin kontur okuma, delik modelinin üstünde durur ve part-in-part yerleşimin geri okunmasını mümkün kılan tek halkadır.

### 3.2 Doğrulama ve onarım zinciri

**N8-033** → **N8-037** → **N8-040** → **N8-041** → **N8-042**

- `N8-033` ✅ P0 · kat 0 · kaldıraç 256 — Merkezi tolerance sistemi
- `N8-037` 🟡 P0 · kat 1 · kaldıraç 6 — Duplicate point/segment ve zero edge temizliği
- `N8-040` ❌ P0 · kat 2 · kaldıraç 3 — Overlapping edge tespiti
- `N8-041` 🟡 P0 · kat 4 · kaldıraç 2 — Invalid ve near-zero polygon kontrolü
- `N8-042` ❌ P0 · kat 6 · kaldıraç 1 — Hole geçerlilik kuralları

Tolerans → tekrarlı vertex temizliği → örtüşen kenar tespiti → geçersiz polygon kontrolü → delik geçerlilik kuralları. Sıra zorunlu: örtüşen kenarı bulamadan "geçersiz polygon" tanımı eksik kalır, o eksikken delik kuralları yanlış pozitif üretir.

### 3.3 Kimlik zinciri — çoğaltma ve önbelleğin temeli

**N8-029** → **N8-044** → **N8-045** → **N8-046** → **N8-104** → **N8-110**

- `N8-029` ✅ P0 · kat 4 · kaldıraç 123 — Outer contour ve hole modeli
- `N8-044` 🟡 P0 · kat 5 · kaldıraç 36 — Winding ve başlangıç vertex normalizasyonu
- `N8-045` ✅ P0 · kat 6 · kaldıraç 34 — Canonical origin ve translation normalizasyonu
- `N8-046` ✅ P1 · kat 7 · kaldıraç 30 — Canonical geometry signature
- `N8-104` 🟡 P0 · kat 8 · kaldıraç 23 — PartDefinition ve PartInstance ayrımı
- `N8-110` ✅ P0 · kat 9 · kaldıraç 6 — Rotation policy alanı

Dış kontur+delik → winding normalizasyonu → kanonik orijin → geometri imzası → PartDefinition/Instance → rotasyon politikası. İmza olmadan aynı parçanın iki kopyası ayrı tip sayılır; o zaman NFP önbelleği (N8-181) de çalışmaz.

### 3.4 Veri sahipliği zinciri — planın kilit taşı

**N8-001** → **N8-009** → **N8-010** → **N8-013** → **N8-106** → **N8-117** → **N8-122** → **N8-327**

- `N8-001` 🟡 P0 · kat 0 · kaldıraç 254 — Ürün kapsam sınırı
- `N8-009` ❌ P1 · kat 1 · kaldıraç 253 — Paydaş ve concern modeli
- `N8-010` 🟡 P0 · kat 2 · kaldıraç 250 — Mantıksal mimari görünümü
- `N8-013` 🟡 P0 · kat 3 · kaldıraç 244 — Veri sahipliği ve arayüz sözleşmeleri
- `N8-106` ❌ P0 · kat 4 · kaldıraç 156 — Genişletilebilir part metadata
- `N8-117` ❌ P1 · kat 5 · kaldıraç 93 — Material category
- `N8-122` ❌ P1 · kat 6 · kaldıraç 38 — Material process defaults
- `N8-327` ❌ P1 · kat 7 · kaldıraç 7 — ISO 9013 cut-quality profiles

Kapsam sınırı → paydaş modeli → mantıksal mimari → veri sahipliği → part metadata → malzeme kategorisi → malzeme proses varsayılanları → ISO 9013 kalite profilleri. **244 madde N8-013'ü bekliyor.** Bu zinciri geç kurmak, üstüne yazılmış her şeyi yeniden yazmaktır.

### 3.5 Source zinciri — bölüm 3'ün tamamı buna bağlı

**N8-013** → **N8-059** → **N8-064** → **N8-065** → **N8-066** → **N8-068**

- `N8-013` 🟡 P0 · kat 3 · kaldıraç 244 — Veri sahipliği ve arayüz sözleşmeleri
- `N8-059` ❌ P0 · kat 4 · kaldıraç 86 — Source birinci sınıf veri modeli
- `N8-064` ❌ P1 · kat 9 · kaldıraç 11 — Dependency graph
- `N8-065` ❌ P1 · kat 10 · kaldıraç 5 — Dirty/outdated state machine
- `N8-066` ❌ P1 · kat 11 · kaldıraç 1 — Refresh selected
- `N8-068` ❌ P1 · kat 12 · kaldıraç 0 — Otomatik veya manuel propagation politikası

Veri sahipliği → Source modeli → bağımlılık grafiği → dirty state makinesi → seçili yenileme → propagation politikası. `N8-067` (update all) de N8-065'ten çıkar ve N8-068'e girer.

### 3.6 Extraction zinciri

**N8-023** → **N8-098** → **N8-069** → **N8-071** → **N8-073**

- `N8-023` 🟡 P0 · kat 1 · kaldıraç 232 — Point, segment ve polyline desteği
- `N8-098` 🟡 P1 · kat 2 · kaldıraç 41 — Gelişmiş layer semantics
- `N8-069` ❌ P1 · kat 5 · kaldıraç 9 — Reusable extraction profile
- `N8-071` 🟡 P1 · kat 6 · kaldıraç 1 — Extraction preview
- `N8-073` 🟡 P1 · kat 7 · kaldıraç 0 — Otomatik çoklu parça ayırma

Nokta/segment → katman semantiği → yeniden kullanılabilir extraction profili → import önizlemesi → otomatik çoklu parça ayırma. **N8-098 kritik:** katman semantiği hem N8-069'un hem N8-076 (DXF), N8-356 (export profili) ve N8-112 (grain) yolunun ön koşulu.

### 3.7 Yerleştirme zinciri

**N8-050** → **N8-176** → **N8-179** → **N8-183** → **N8-185** → **N8-190** → **N8-191**

- `N8-050` ✅ P0 · kat 1 · kaldıraç 106 — Touching ve epsilon politikası
- `N8-176` ✅ P0 · kat 4 · kaldıraç 75 — Exact polygon narrow phase
- `N8-179` ✅ P1 · kat 5 · kaldıraç 73 — No-Fit Polygon çekirdeği
- `N8-183` 🟡 P1 · kat 6 · kaldıraç 65 — Arbitrary-stock Inner-Fit Polygon
- `N8-185` ✅ P0 · kat 7 · kaldıraç 4 — Sheet corner/edge candidates
- `N8-190` 🟡 P0 · kat 8 · kaldıraç 3 — Four-corner bottom heuristic
- `N8-191` ✅ P1 · kat 9 · kaldıraç 1 — Compactness score

Temas/epsilon politikası → kesin çarpışma → NFP → keyfi stok IFP → köşe adayları → dört-köşe alt sezgiseli → kompaktlık skoru. `N8-132` (düzensiz stok) N8-183'ten çıkar; `N8-184` (part-in-part) da öyle.

### 3.8 Arama zinciri

**N8-022** → **N8-216** → **N8-194** → **N8-200** → **N8-201** → **N8-213** → **N8-226** → **N8-227**

- `N8-022` 🟡 P0 · kat 7 · kaldıraç 48 — Format bağımsız geometri soyutlaması
- `N8-216` 🟡 P2 · kat 8 · kaldıraç 22 — Geometry complexity score
- `N8-194` ❌ P2 · kat 9 · kaldıraç 19 — Hard-to-place score
- `N8-200` 🟡 P1 · kat 10 · kaldıraç 18 — Part ordering stratejileri
- `N8-201` ✅ P1 · kat 11 · kaldıraç 17 — Multiple greedy runs
- `N8-213` ✅ P1 · kat 12 · kaldıraç 11 — Anytime optimization
- `N8-226` ✅ P1 · kat 13 · kaldıraç 6 — Safe cancellation
- `N8-227` ❌ P2 · kat 14 · kaldıraç 2 — Crash-safe checkpoint/resume

Format bağımsız kernel → karmaşıklık skoru → zor-parça skoru → parça sırası → çoklu greedy → anytime → güvenli iptal → çökme-güvenli checkpoint. Kritik yolun büyük kısmı bu zincir.

### 3.9 Toolpath zinciri — bölüm 10 ve 11'in kökü

**N8-123** → **N8-262** → **N8-263** → **N8-267** → **N8-268** → **N8-269**

- `N8-123` ❌ P1 · kat 4 · kaldıraç 133 — Machine profile
- `N8-262` ❌ P1 · kat 5 · kaldıraç 76 — Machine-independent Toolpath IR
- `N8-263` ❌ P1 · kat 6 · kaldıraç 65 — NC operation model
- `N8-267` ✅ P1 · kat 7 · kaldıraç 13 — Inner-before-outer dependency DAG
- `N8-268` 🟡 P1 · kat 8 · kaldıraç 9 — Global cut-order optimization
- `N8-269` 🟡 P2 · kat 9 · kaldıraç 1 — Rapid travel routing

Makine profili → Toolpath IR → typed NC operasyon modeli → içten-dışa DAG → global kesim sırası → boşta hareket rotası. **76 madde N8-262'yi bekliyor.** `N8-265` (kerf telafisi) ve dolayısıyla `N8-049` (kerf/spacing ayrımı) da bu kökten çıkar.

### 3.10 NC ve makine zinciri

**N8-123** → **N8-310** → **N8-308** → **N8-307** → **N8-318** → **N8-317** → **N8-323**

- `N8-123` ❌ P1 · kat 4 · kaldıraç 133 — Machine profile
- `N8-310` ❌ P1 · kat 5 · kaldıraç 29 — Machine/controller capability model
- `N8-308` ❌ P2 · kat 7 · kaldıraç 15 — ISO 6983 base postprocessor
- `N8-307` ❌ P1 · kat 8 · kaldıraç 9 — Nest→Toolpath→NC pipeline
- `N8-318` ❌ P1 · kat 9 · kaldıraç 7 — NC package manifest ve lineage
- `N8-317` ❌ P2 · kat 10 · kaldıraç 1 — Signed NC job package
- `N8-323` ❌ P3 · kat 11 · kaldıraç 0 — Job dispatch ve acknowledgement

Makine profili → makine yetenek modeli → ISO 6983 temel post → nest→toolpath→NC hattı → manifest/lineage → imzalı NC paketi → iş gönderimi. **Canlı gönderim zincirin en sonunda ve ayrıca `N8-331` (hazard analizi) ile `N8-335` (komut yetkilendirme) olmadan açılamaz.**

### 3.11 Maliyet zinciri

**N8-106** → **N8-117** → **N8-118** → **N8-362** → **N8-363** → **N8-364**

- `N8-106` ❌ P0 · kat 4 · kaldıraç 156 — Genişletilebilir part metadata
- `N8-117` ❌ P1 · kat 5 · kaldıraç 93 — Material category
- `N8-118` ❌ P1 · kat 6 · kaldıraç 6 — Density ve weight hesapları
- `N8-362` ❌ P2 · kat 12 · kaldıraç 4 — Detailed cost model
- `N8-363` ❌ P2 · kat 13 · kaldıraç 1 — Part cost allocation
- `N8-364` ❌ P2 · kat 14 · kaldıraç 0 — Quotation engine

Part metadata → malzeme kategorisi → yoğunluk/ağırlık → ayrıntılı maliyet modeli → parça bazlı maliyet dağıtımı → teklif motoru. `N8-141` (LOWEST_COST stok politikası) ve `N8-346` (grafikler) de N8-362'yi bekler.

### 3.12 Rapor zinciri

**N8-106** → **N8-343** → **N8-348** → **N8-349** → **N8-350** → **N8-352**

- `N8-106` ❌ P0 · kat 4 · kaldıraç 156 — Genişletilebilir part metadata
- `N8-343` 🟡 P1 · kat 7 · kaldıraç 10 — Automatic rich nest report
- `N8-348` ❌ P1 · kat 8 · kaldıraç 4 — Report section show/hide
- `N8-349` ❌ P2 · kat 9 · kaldıraç 3 — Custom report templates
- `N8-350` ❌ P1 · kat 10 · kaldıraç 2 — Print-ready report
- `N8-352` ❌ P1 · kat 11 · kaldıraç 0 — PDF report export

Part metadata → otomatik zengin rapor → bölüm göster/gizle → özel şablonlar → baskıya hazır çıktı → PDF. `N8-351` (portatif HTML) de N8-350'den çıkar.

---

## 4. 17 katmanın tamamı — 386 madde

**Aynı katmandaki maddeler birbirini beklemez.** Katman içi sıralama
kaldıraca göre: yüksek kaldıraçlı önce.

### Katman 0 — 5 madde  ·  ✅ 3 · 🟡 2 · ❌ 0

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-033** | Merkezi tolerance sistemi | P0 | ✅ | _(kök — ön koşulu yok)_ | N8-023, N8-026, N8-035, N8-037, N8-048, N8-050 | 256 |
| **N8-001** | Ürün kapsam sınırı | P0 | 🟡 | _(kök — ön koşulu yok)_ | N8-009, N8-021 | 254 |
| **N8-034** | Sabit ölçekli sağlam aritmetik | P0 | ✅ | _(kök — ön koşulu yok)_ | N8-050, N8-179, N8-197 | 107 |
| **N8-002** | Kalıcı gereksinim kimlikleri | P0 | 🟡 | _(kök — ön koşulu yok)_ | N8-003, N8-004 | 26 |
| **N8-052** | Unit sistemi ve dönüşüm | P0 | ✅ | _(kök — ön koşulu yok)_ | N8-053 | 1 |

### Katman 1 — 7 madde  ·  ✅ 1 · 🟡 4 · ❌ 2

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-009** | Paydaş ve concern modeli | P1 | ❌ | N8-001 | N8-010, N8-020 | 253 |
| **N8-023** | Point, segment ve polyline desteği | P0 | 🟡 | N8-033 | N8-022, N8-024, N8-026, N8-035, N8-098 | 232 |
| **N8-050** | Touching ve epsilon politikası | P0 | ✅ | N8-033, N8-034 | N8-166, N8-176, N8-197 | 106 |
| **N8-003** | Normatif SHALL ifadeleri | P0 | ❌ | N8-002 | N8-005 | 24 |
| **N8-037** | Duplicate point/segment ve zero edge temiz… | P0 | 🟡 | N8-033 | N8-038, N8-040 | 6 |
| **N8-004** | Gereksinim kaynağı ve gerekçesi | P1 | 🟡 | N8-002 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-053** | Scale sanity check | P0 | 🟡 | N8-052 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 2 — 10 madde  ·  ✅ 3 · 🟡 5 · ❌ 2

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-010** | Mantıksal mimari görünümü | P0 | 🟡 | N8-009 | N8-011, N8-012, N8-013, N8-015 | 250 |
| **N8-024** | Kapalı polygon desteği | P0 | ✅ | N8-023 | N8-025, N8-039 | 202 |
| **N8-026** | Circle ve arc desteği | P0 | ✅ | N8-023, N8-033 | N8-022, N8-027, N8-028, N8-032, N8-076 | 56 |
| **N8-098** | Gelişmiş layer semantics | P1 | 🟡 | N8-023 | N8-069, N8-076, N8-112, N8-258, N8-264, N8-356 | 41 |
| **N8-197** | Numerical determinism | P1 | ✅ | N8-034, N8-050 | N8-202, N8-219, N8-220 | 26 |
| **N8-005** | Kabul kriteri şablonu | P0 | 🟡 | N8-003 | N8-006, N8-016 | 23 |
| **N8-035** | Açık kontur tespiti | P0 | 🟡 | N8-023, N8-033 | N8-036, N8-088 | 17 |
| **N8-020** | ISO/IEC 25010 kalite hedefleri | P1 | ❌ | N8-009 | N8-261, N8-384, N8-385 | 4 |
| **N8-040** | Overlapping edge tespiti | P0 | ❌ | N8-037 | N8-041 | 3 |
| **N8-038** | Collinear vertex sadeleştirme | P1 | 🟡 | N8-037 | N8-051 | 1 |

### Katman 3 — 12 madde  ·  ✅ 4 · 🟡 6 · ❌ 2

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-013** | Veri sahipliği ve arayüz sözleşmeleri | P0 | 🟡 | N8-010 | N8-014, N8-059, N8-106, N8-123, N8-248, N8-249 _(+3)_ | 244 |
| **N8-025** | Concave ve convex polygon desteği | P0 | ✅ | N8-024 | N8-029, N8-048, N8-176 | 199 |
| **N8-011** | Dağıtım görünümü | P1 | ❌ | N8-010 | N8-014, N8-339, N8-383, N8-386 | 33 |
| **N8-016** | Resmî test stratejisi | P0 | 🟡 | N8-005 | N8-007, N8-017, N8-018, N8-019, N8-055, N8-056 _(+1)_ | 21 |
| **N8-220** | Deterministic mode | P1 | ✅ | N8-197 | N8-221 | 21 |
| **N8-028** | Bezier, B-Spline ve NURBS desteği | P1 | ✅ | N8-026 | N8-032, N8-076, N8-082 | 6 |
| **N8-027** | Ellipse ve elliptical arc desteği | P1 | 🟡 | N8-026 | N8-032, N8-076 | 5 |
| **N8-039** | Self-intersection tespiti ve güvenli onarım | P0 | ✅ | N8-024 | N8-041 | 3 |
| **N8-006** | Doğrulama yöntemi sınıflandırması | P1 | ❌ | N8-005 | N8-007 | 2 |
| **N8-012** | Eşzamanlılık ve worker görünümü | P1 | 🟡 | N8-010 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-015** | Architecture Decision Record sistemi | P1 | 🟡 | N8-010 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-036** | Tiny gap snap repair | P0 | 🟡 | N8-035 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 4 — 17 madde  ·  ✅ 4 · 🟡 5 · ❌ 8

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-106** | Genişletilebilir part metadata | P0 | ❌ | N8-013 | N8-074, N8-095, N8-107, N8-108, N8-109, N8-112 _(+9)_ | 156 |
| **N8-123** | Machine profile | P1 | ❌ | N8-013 | N8-122, N8-125, N8-129, N8-137, N8-144, N8-169 _(+2)_ | 133 |
| **N8-029** | Outer contour ve hole modeli | P0 | ✅ | N8-025 | N8-022, N8-030, N8-044, N8-090 | 123 |
| **N8-048** | Robust offset geometry | P1 | ✅ | N8-025, N8-033 | N8-049, N8-101, N8-166, N8-183, N8-265 | 89 |
| **N8-059** | Source birinci sınıf veri modeli | P0 | ❌ | N8-013 | N8-054, N8-060, N8-061, N8-062, N8-063, N8-064 _(+6)_ | 86 |
| **N8-176** | Exact polygon narrow phase | P0 | ✅ | N8-025, N8-050 | N8-177, N8-179, N8-196 | 75 |
| **N8-014** | Güvenlik mimarisi görünümü | P2 | ❌ | N8-011, N8-013 | N8-021, N8-331, N8-336, N8-337, N8-338, N8-339 _(+1)_ | 30 |
| **N8-019** | Yaşam döngüsü ve release süreci | P1 | ❌ | N8-016 | N8-341, N8-342, N8-381, N8-386 | 9 |
| **N8-248** | Command-based undo/redo | P1 | 🟡 | N8-013 | N8-237, N8-245, N8-246, N8-247, N8-253, N8-300 | 8 |
| **N8-056** | Regression CAD/DXF corpus | P1 | 🟡 | N8-016 | N8-057, N8-058 | 3 |
| **N8-018** | Performans baseline ve bütçeleri | P1 | 🟡 | N8-016 | N8-199, N8-385 | 2 |
| **N8-032** | Adaptif curve polygonization | P1 | ❌ | N8-026, N8-027, N8-028 | N8-177, N8-260 | 2 |
| **N8-041** | Invalid ve near-zero polygon kontrolü | P0 | 🟡 | N8-039, N8-040 | N8-042 | 2 |
| **N8-007** | Çift yönlü izlenebilirlik | P1 | ❌ | N8-006, N8-016 | N8-008 | 1 |
| **N8-076** | Genişletilmiş DXF import | P0 | ✅ | N8-026, N8-027, N8-028, N8-098 | N8-077 | 1 |
| **N8-017** | Conformance test paketi | P1 | ❌ | N8-016 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-383** | Cross-platform ve offline deployment | P1 | 🟡 | N8-011 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 5 — 37 madde  ·  ✅ 2 · 🟡 11 · ❌ 24

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-117** | Material category | P1 | ❌ | N8-106 | N8-107, N8-114, N8-118, N8-119, N8-121, N8-122 _(+1)_ | 93 |
| **N8-262** | Machine-independent Toolpath IR | P1 | ❌ | N8-013, N8-123 | N8-049, N8-263, N8-265, N8-302, N8-306, N8-307 | 76 |
| **N8-030** | Multiple holes desteği | P0 | ✅ | N8-029 | N8-031, N8-042, N8-043, N8-159 | 73 |
| **N8-179** | No-Fit Polygon çekirdeği | P1 | ✅ | N8-034, N8-176 | N8-180, N8-181, N8-183 | 73 |
| **N8-044** | Winding ve başlangıç vertex normalizasyonu | P0 | 🟡 | N8-029 | N8-045, N8-046, N8-055 | 36 |
| **N8-310** | Machine/controller capability model | P1 | ❌ | N8-123 | N8-279, N8-287, N8-295, N8-308, N8-315, N8-320 | 29 |
| **N8-060** | Source revision ve content hash | P1 | ❌ | N8-059 | N8-086, N8-221, N8-379 | 24 |
| **N8-095** | Thickness override | P1 | 🟡 | N8-106 | N8-089, N8-121, N8-373 | 20 |
| **N8-125** | Tool database | P2 | ❌ | N8-123 | N8-124, N8-288, N8-305 | 20 |
| **N8-249** | Project save/load ve JSON şeması | P0 | 🟡 | N8-013, N8-059, N8-106 | N8-062, N8-128, N8-171, N8-227, N8-230, N8-250 _(+1)_ | 18 |
| **N8-112** | Grain/direction metadata | P1 | 🟡 | N8-098, N8-106 | N8-089, N8-097, N8-165 | 16 |
| **N8-088** | Sketch extraction | P1 | ❌ | N8-035, N8-059 | N8-084, N8-089, N8-096 | 15 |
| **N8-090** | Planar face extraction | P2 | ❌ | N8-029, N8-059 | N8-081, N8-091, N8-092, N8-093, N8-096 | 15 |
| **N8-339** | Network trust zones | P3 | ❌ | N8-011, N8-014 | N8-320 | 13 |
| **N8-337** | Authentication ve RBAC | P2 | ❌ | N8-014 | N8-335, N8-340, N8-366 | 11 |
| **N8-126** | Customer database | P2 | ❌ | N8-106 | N8-364, N8-365 | 10 |
| **N8-069** | Reusable extraction profile | P1 | ❌ | N8-059, N8-098 | N8-070, N8-071, N8-072, N8-356 | 9 |
| **N8-108** | Priority, deadline ve order metadata | P1 | 🟡 | N8-106 | N8-365 | 9 |
| **N8-336** | Device identity ve certificate enrollment | P3 | ❌ | N8-014 | N8-321, N8-322 | 9 |
| **N8-166** | Part-part spacing | P0 | 🟡 | N8-048, N8-050 | N8-113, N8-167, N8-168, N8-169 | 7 |
| **N8-021** | Makine kontrolü mevzuat sınırı | P1 | ❌ | N8-001, N8-014 | N8-331 | 6 |
| **N8-251** | Data grid sorting ve filtering | P1 | 🟡 | N8-106 | N8-116, N8-252, N8-253, N8-261 | 5 |
| **N8-381** | Public API ve plugin ecosystem | P2 | ❌ | N8-013, N8-019 | N8-302, N8-359, N8-372, N8-379 | 5 |
| **N8-074** | CAD metadata/BOM extraction | P1 | ❌ | N8-059, N8-106 | N8-075, N8-085 | 3 |
| **N8-338** | Encryption ve secrets management | P2 | ❌ | N8-014 | N8-317, N8-341 | 3 |
| **N8-259** | Annotations ve part IDs | P1 | 🟡 | N8-106 | N8-344, N8-360 | 2 |
| **N8-057** | Known-optimum micro tests | P2 | ❌ | N8-056 | N8-211 | 1 |
| **N8-109** | Job group constraint metadata | P2 | ❌ | N8-106 | N8-170 | 1 |
| **N8-008** | Standart madde uyum matrisi | P1 | ❌ | N8-007 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-058** | Fuzz ve metamorphic testler | P1 | ❌ | N8-016, N8-056 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-063** | Source exclusion | P1 | 🟡 | N8-059 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-077** | DWG import | P1 | ❌ | N8-076 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-177** | Curve-aware collision fidelity | P1 | 🟡 | N8-032, N8-176 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-260** | Display tolerance ve non-nestable fill | P2 | ❌ | N8-032 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-342** | Secure development lifecycle | P2 | ❌ | N8-014, N8-019 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-385** | Maintainability ve module quality metrics | P1 | ❌ | N8-018, N8-020 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-386** | Operational observability | P1 | 🟡 | N8-011, N8-019 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 6 — 42 madde  ·  ✅ 3 · 🟡 9 · ❌ 30

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-183** | Arbitrary-stock Inner-Fit Polygon | P1 | 🟡 | N8-048, N8-179 | N8-132, N8-184, N8-185, N8-187, N8-196, N8-236 | 65 |
| **N8-263** | NC operation model | P1 | ❌ | N8-262 | N8-258, N8-264, N8-267, N8-280, N8-282, N8-283 _(+10)_ | 65 |
| **N8-107** | Material ve thickness grouping | P0 | 🟡 | N8-106, N8-117 | N8-129 | 54 |
| **N8-031** | Multi-contour ve compound region | P1 | ❌ | N8-030 | N8-022, N8-051 | 50 |
| **N8-122** | Material process defaults | P1 | ❌ | N8-117, N8-123 | N8-124, N8-265, N8-327 | 38 |
| **N8-045** | Canonical origin ve translation normalizas… | P0 | ✅ | N8-044 | N8-046, N8-195 | 34 |
| **N8-221** | Result reproducibility envelope | P1 | ✅ | N8-060, N8-220 | N8-235, N8-318, N8-343 | 20 |
| **N8-043** | Sınırsız containment derinliği importu | P0 | ❌ | N8-030 | N8-073, N8-184, N8-267 | 17 |
| **N8-089** | Sheet-metal flat pattern extraction | P1 | ❌ | N8-088, N8-095, N8-112 | N8-084, N8-086, N8-096 | 14 |
| **N8-320** | Machine connector abstraction | P2 | ❌ | N8-310, N8-339 | N8-321, N8-322, N8-332 | 12 |
| **N8-092** | Silhouette extraction | P2 | ❌ | N8-090 | N8-083, N8-094, N8-096 | 10 |
| **N8-091** | Extrusion extraction | P2 | ❌ | N8-090 | N8-096 | 8 |
| **N8-365** | Job ve order management | P2 | ❌ | N8-108, N8-126 | N8-366 | 8 |
| **N8-118** | Density ve weight hesapları | P1 | ❌ | N8-117 | N8-142, N8-362 | 6 |
| **N8-331** | Hazard analysis ve safety scope | P2 | ❌ | N8-014, N8-021 | N8-323, N8-332, N8-335 | 5 |
| **N8-180** | NFP MultiPolygon ve hole robustness | P0 | ✅ | N8-179 | N8-186, N8-189 | 4 |
| **N8-356** | Export configuration profiles | P1 | ❌ | N8-069, N8-098 | N8-355, N8-357, N8-358, N8-359 | 4 |
| **N8-114** | Property inheritance/binding engine | P1 | ❌ | N8-106, N8-117 | N8-115 | 2 |
| **N8-119** | Material enable/disable, default ve color | P1 | ❌ | N8-117 | N8-120, N8-128 | 2 |
| **N8-042** | Hole geçerlilik kuralları | P0 | ❌ | N8-030, N8-041 | N8-054 | 1 |
| **N8-062** | Projeye sonradan source ekleme | P1 | ❌ | N8-059, N8-249 | N8-072 | 1 |
| **N8-071** | Extraction preview | P1 | 🟡 | N8-069 | N8-073 | 1 |
| **N8-081** | STEP AP242 import | P2 | ❌ | N8-059, N8-090 | N8-319 | 1 |
| **N8-093** | Nest face authoring | P2 | ❌ | N8-090 | N8-094 | 1 |
| **N8-253** | Multi-cell bulk edit | P1 | ❌ | N8-248, N8-251 | N8-254 | 1 |
| **N8-379** | PDM/PLM integration interface | P3 | ❌ | N8-060, N8-381 | N8-380 | 1 |
| **N8-049** | Kerf ve nest spacing ayrımı | P0 | 🟡 | N8-048, N8-262 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-055** | Property-based geometry tests | P1 | ❌ | N8-016, N8-044 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-070** | Müşteri/tedarikçi layer profilleri | P1 | ❌ | N8-069 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-075** | CSV/BOM iş girdisi | P1 | ❌ | N8-074 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-113** | Part-specific spacing override | P0 | ❌ | N8-106, N8-166 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-121** | Composite ve cured thickness | P3 | ❌ | N8-095, N8-117 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-170** | Same-sheet / separate-sheet group rules | P2 | ❌ | N8-109 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-211** | Branch and bound | P3 | ❌ | N8-057 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-250** | Auto-save ve recovery UI | P1 | 🟡 | N8-249 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-252** | Column show/hide, reorder ve saved views | P1 | 🟡 | N8-251 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-255** | Shape ve material colors | P1 | 🟡 | N8-106, N8-117 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-261** | Keyboard ve accessibility workflow | P1 | 🟡 | N8-020, N8-251 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-302** | General CAM handoff/plugin interface | P2 | ❌ | N8-262, N8-381 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-340** | Immutable audit log | P2 | ❌ | N8-337 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-341** | Secure update ve artifact verification | P2 | ❌ | N8-019, N8-338 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-354** | XML ve JSON data interchange | P2 | 🟡 | N8-013, N8-249 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 7 — 42 madde  ·  ✅ 5 · 🟡 10 · ❌ 27

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-129** | Temel Sheet modeli | P0 | 🟡 | N8-107, N8-123 | N8-130, N8-132, N8-133, N8-134, N8-136, N8-142 _(+1)_ | 53 |
| **N8-022** | Format bağımsız geometri soyutlaması | P0 | 🟡 | N8-023, N8-026, N8-029, N8-031 | N8-061, N8-078, N8-079, N8-082, N8-099, N8-158 _(+2)_ | 48 |
| **N8-046** | Canonical geometry signature | P1 | ✅ | N8-044, N8-045 | N8-047, N8-104, N8-159, N8-162, N8-181 | 30 |
| **N8-196** | Placement feasibility diagnostics | P1 | ❌ | N8-176, N8-183 | N8-174, N8-198, N8-204, N8-236, N8-240, N8-347 | 18 |
| **N8-124** | Process parameter database | P2 | ❌ | N8-122, N8-125 | N8-276, N8-277, N8-280, N8-281, N8-282, N8-283 _(+3)_ | 17 |
| **N8-265** | Kerf compensation | P1 | ❌ | N8-048, N8-122, N8-262 | N8-266, N8-274, N8-276, N8-278, N8-292, N8-328 | 17 |
| **N8-308** | ISO 6983 base postprocessor | P2 | ❌ | N8-263, N8-310 | N8-307, N8-309, N8-311, N8-313 | 15 |
| **N8-267** | Inner-before-outer dependency DAG | P1 | ✅ | N8-043, N8-263 | N8-268, N8-271, N8-273 | 13 |
| **N8-264** | Contour role classification | P1 | 🟡 | N8-098, N8-263 | N8-245, N8-274, N8-357 | 12 |
| **N8-343** | Automatic rich nest report | P1 | 🟡 | N8-106, N8-221 | N8-344, N8-345, N8-347, N8-348, N8-353 | 10 |
| **N8-096** | Preferred extraction method | P1 | ❌ | N8-088, N8-089, N8-090, N8-091, N8-092 | N8-097 | 7 |
| **N8-321** | OPC UA connector | P3 | ❌ | N8-320, N8-336 | N8-324 | 7 |
| **N8-322** | MTConnect connector | P3 | ❌ | N8-320, N8-336 | N8-324 | 7 |
| **N8-327** | ISO 9013 cut-quality profiles | P1 | ❌ | N8-122 | N8-168, N8-169, N8-328, N8-329 | 7 |
| **N8-366** | ERP/MRP REST API | P2 | ❌ | N8-337, N8-365 | N8-120, N8-367, N8-368, N8-369, N8-372 | 7 |
| **N8-084** | Autodesk IPT adapter | P3 | ❌ | N8-088, N8-089 | N8-085, N8-087, N8-374 | 4 |
| **N8-185** | Sheet corner/edge candidates | P0 | ✅ | N8-183 | N8-190 | 4 |
| **N8-186** | Existing vertex/edge candidates | P1 | ✅ | N8-180 | N8-187 | 2 |
| **N8-195** | Orientation/transform/AABB/hull caches | P1 | 🟡 | N8-045 | N8-175 | 2 |
| **N8-332** | Safe-state, interlock ve emergency-stop in… | P3 | ❌ | N8-320, N8-331 | N8-333, N8-334 | 2 |
| **N8-115** | Partial binding, unbind ve re-bind | P1 | ❌ | N8-114 | N8-116 | 1 |
| **N8-184** | Recursive part-in-part nesting | P1 | ✅ | N8-043, N8-183 | N8-188 | 1 |
| **N8-288** | Drilling operation support | P2 | ❌ | N8-125, N8-263 | N8-289 | 1 |
| **N8-335** | Command authorization ve dual approval | P3 | ❌ | N8-331, N8-337 | N8-323 | 1 |
| **N8-051** | Topology-preserving simplification | P1 | ❌ | N8-031, N8-038 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-054** | Geometri provenance ve repair raporu | P1 | 🟡 | N8-042, N8-059 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-072** | Batch/multiple file import | P1 | ❌ | N8-062, N8-069 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-073** | Otomatik çoklu parça ayırma | P1 | 🟡 | N8-043, N8-071 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-083** | STL planar/silhouette extraction | P2 | ❌ | N8-092 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-086** | SOLIDWORKS adapter | P3 | ❌ | N8-060, N8-089 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-094** | Projection/extrusion direction authoring | P2 | ❌ | N8-092, N8-093 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-189** | Contact-length score | P1 | 🟡 | N8-180 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-254** | Copy/paste ve duplicate row | P1 | ❌ | N8-253 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-258** | Etch/fabrication visualization | P1 | ❌ | N8-098, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-287** | Multi-head cutting constraints | P3 | ❌ | N8-263, N8-310 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-300** | Manual toolpath editing | P2 | ❌ | N8-248, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-319** | STEP-NC / AP238 interoperability | P3 | ❌ | N8-081, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-355** | Selected-sheet ve multi-sheet export | P1 | 🟡 | N8-356 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-358** | SVG preview/export | P1 | ❌ | N8-356 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-359** | OMX/ORD ve legacy format adapter’ları | P3 | ❌ | N8-356, N8-381 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-360** | Part labeling ve marking output | P2 | 🟡 | N8-259, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-380** | File locking, read-only sources ve workspa… | P3 | ❌ | N8-379 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 8 — 56 madde  ·  ✅ 6 · 🟡 14 · ❌ 36

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-132** | Irregular polygon stock | P1 | ✅ | N8-129, N8-183 | N8-143, N8-144, N8-146, N8-256, N8-377 | 38 |
| **N8-104** | PartDefinition ve PartInstance ayrımı | P0 | 🟡 | N8-046 | N8-105, N8-110, N8-111, N8-171, N8-373, N8-378 | 23 |
| **N8-216** | Geometry complexity score | P2 | 🟡 | N8-022 | N8-194, N8-215 | 22 |
| **N8-134** | Finite inventory quantity | P1 | 🟡 | N8-129 | N8-135, N8-138, N8-147 | 15 |
| **N8-061** | Source→Shape one-to-many ilişkisi | P0 | 🟡 | N8-022, N8-059 | N8-064 | 12 |
| **N8-268** | Global cut-order optimization | P1 | 🟡 | N8-267 | N8-246, N8-269, N8-270, N8-275, N8-295 | 9 |
| **N8-274** | Lead-in/lead-out generation | P2 | ❌ | N8-264, N8-265 | N8-247, N8-271, N8-277, N8-281, N8-294 | 9 |
| **N8-307** | Nest→Toolpath→NC pipeline | P1 | ❌ | N8-262, N8-308 | N8-314, N8-318 | 9 |
| **N8-236** | Drag placement | P1 | ✅ | N8-183, N8-196 | N8-237, N8-238, N8-239, N8-240 | 8 |
| **N8-304** | Estimated machine time engine | P1 | ❌ | N8-124, N8-263 | N8-301, N8-305, N8-362 | 8 |
| **N8-130** | Multiple sheet sizes | P1 | ✅ | N8-129 | N8-131, N8-138 | 7 |
| **N8-097** | Source-specific nest metadata | P1 | ❌ | N8-096, N8-112 | N8-163, N8-290 | 6 |
| **N8-324** | Live machine status monitoring | P3 | ❌ | N8-321, N8-322 | N8-325, N8-326 | 6 |
| **N8-099** | 2D CAD çizim primitive’leri | P2 | ❌ | N8-022 | N8-100, N8-101, N8-102, N8-103, N8-127 | 5 |
| **N8-204** | Local move search | P2 | ❌ | N8-196 | N8-205, N8-206 | 5 |
| **N8-348** | Report section show/hide | P1 | ❌ | N8-343 | N8-349 | 4 |
| **N8-181** | NFP cache | P1 | ✅ | N8-046, N8-179 | N8-182, N8-199, N8-219 | 3 |
| **N8-190** | Four-corner bottom heuristic | P0 | 🟡 | N8-185 | N8-173, N8-191 | 3 |
| **N8-136** | Stock enable/disable ve default | P1 | ❌ | N8-129 | N8-128, N8-137 | 2 |
| **N8-167** | Per-side sheet edge spacing | P0 | 🟡 | N8-129, N8-166 | N8-278 | 2 |
| **N8-311** | Postprocessor SDK | P2 | ❌ | N8-308 | N8-309, N8-312 | 2 |
| **N8-313** | NC syntax validation | P1 | ❌ | N8-308 | N8-314, N8-316 | 2 |
| **N8-367** | Work-order processing | P2 | ❌ | N8-366 | N8-370 | 2 |
| **N8-079** | PDF vector import | P2 | ❌ | N8-022 | N8-080 | 1 |
| **N8-085** | Autodesk IAM/assembly adapter | P3 | ❌ | N8-074, N8-084 | N8-376 | 1 |
| **N8-159** | Rotational symmetry period | P1 | ✅ | N8-030, N8-046 | N8-160 | 1 |
| **N8-169** | Common-line eligibility constraint | P2 | ❌ | N8-123, N8-166, N8-327 | N8-266 | 1 |
| **N8-175** | AABB broad phase | P0 | 🟡 | N8-195 | N8-178 | 1 |
| **N8-187** | NFP vertex/intersection candidates | P1 | 🟡 | N8-183, N8-186 | N8-198 | 1 |
| **N8-328** | Quality/tolerance rule validation | P2 | ❌ | N8-265, N8-327 | N8-303 | 1 |
| **N8-329** | ISO 17658 defect taxonomy | P2 | ❌ | N8-327 | N8-330 | 1 |
| **N8-047** | Duplicate part detection | P1 | 🟡 | N8-046 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-078** | SVG import | P2 | ❌ | N8-022 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-082** | IGES import | P3 | ❌ | N8-022, N8-028 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-087** | Creo adapter | P3 | ❌ | N8-084 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-116** | Binding status UI | P1 | ❌ | N8-115, N8-251 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-120** | Provider material import/synchronization | P2 | ❌ | N8-119, N8-366 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-142** | Stack cutting / stack size | P2 | ❌ | N8-118, N8-129 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-168** | Quality-driven spacing | P2 | ❌ | N8-166, N8-327 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-174** | Constraint explainability | P1 | 🟡 | N8-196 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-188** | Hole boundary candidates | P1 | ✅ | N8-184 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-245** | Cut direction editor | P2 | ❌ | N8-248, N8-264 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-276** | Automatic corner treatment | P2 | ❌ | N8-124, N8-265 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-280** | Oxyfuel preheat timing | P2 | ❌ | N8-124, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-282** | Waterjet quality ve dynamic feed | P2 | ❌ | N8-124, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-283** | Automatic height-control disable rules | P2 | ❌ | N8-124, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-284** | Protective-film vaporization | P3 | ❌ | N8-124, N8-263 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-289** | Tap ve countersink operations | P3 | ❌ | N8-288 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-299** | Versioned process rule tables | P1 | ❌ | N8-124 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-333** | Unexpected restart prevention | P3 | ❌ | N8-332 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-344** | Part preview ve property/source summary | P1 | ❌ | N8-259, N8-343 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-347** | Failed/unplaced part analysis | P1 | 🟡 | N8-196, N8-343 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-353** | XLSX ve CSV report export | P1 | 🟡 | N8-343 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-357** | DXF production export | P0 | 🟡 | N8-264, N8-356 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-372** | Generic steel-fabrication connectors | P3 | ❌ | N8-366, N8-381 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-382** | Pipe/fittings nesting discovery track | P4 | ❌ | N8-022 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 9 — 55 madde  ·  ✅ 6 · 🟡 13 · ❌ 36

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-146** | Remnant birinci sınıf modeli | P1 | ✅ | N8-132 | N8-147, N8-149, N8-257 | 27 |
| **N8-194** | Hard-to-place score | P2 | ❌ | N8-216 | N8-200 | 19 |
| **N8-064** | Dependency graph | P1 | ❌ | N8-059, N8-061 | N8-065, N8-230 | 11 |
| **N8-318** | NC package manifest ve lineage | P1 | ❌ | N8-221, N8-307 | N8-317, N8-326 | 7 |
| **N8-110** | Rotation policy alanı | P0 | ✅ | N8-104 | N8-155, N8-156, N8-157 | 6 |
| **N8-144** | Machine keep-out zones | P1 | 🟡 | N8-123, N8-132 | N8-145, N8-273, N8-293, N8-296 | 6 |
| **N8-138** | AS_LISTED stock selection | P1 | 🟡 | N8-130, N8-134 | N8-139, N8-140, N8-148, N8-233 | 5 |
| **N8-373** | 3D nest result extrusion | P3 | ❌ | N8-095, N8-104 | N8-374, N8-375 | 5 |
| **N8-111** | Mirror ve reversible alanları | P0 | 🟡 | N8-104 | N8-161 | 4 |
| **N8-271** | Chain cutting | P2 | ❌ | N8-267, N8-274 | N8-270, N8-272 | 4 |
| **N8-290** | Bevel angle ve side modeli | P2 | ❌ | N8-097, N8-263 | N8-291, N8-292 | 4 |
| **N8-171** | Lock part constraint | P1 | ❌ | N8-104, N8-249 | N8-172, N8-238 | 3 |
| **N8-205** | Remove and reinsert | P2 | 🟡 | N8-204 | N8-207, N8-212 | 3 |
| **N8-206** | Swap search | P2 | ❌ | N8-204 | N8-207 | 3 |
| **N8-349** | Custom report templates | P2 | ❌ | N8-348 | N8-350 | 3 |
| **N8-239** | Grid, vertex, edge, center ve sheet snap | P1 | 🟡 | N8-236 | N8-241 | 2 |
| **N8-100** | Trim ve extend | P2 | ❌ | N8-099 | N8-103 | 1 |
| **N8-191** | Compactness score | P1 | ✅ | N8-190 | N8-192 | 1 |
| **N8-215** | Dynamic search budget | P2 | 🟡 | N8-216 | N8-214 | 1 |
| **N8-237** | Rotate, mirror, duplicate ve delete araçları | P1 | ❌ | N8-236, N8-248 | N8-243 | 1 |
| **N8-269** | Rapid travel routing | P2 | 🟡 | N8-268 | N8-279 | 1 |
| **N8-278** | Plate-edge utilization strategy | P2 | ❌ | N8-167, N8-265 | N8-285 | 1 |
| **N8-295** | Repositioning machine planning | P2 | ❌ | N8-268, N8-310 | N8-296 | 1 |
| **N8-301** | Animated cut simulation | P1 | ❌ | N8-304 | N8-315 | 1 |
| **N8-325** | Alarm ve downtime state model | P3 | ❌ | N8-324 | N8-371 | 1 |
| **N8-080** | Raster-to-vector | P3 | ❌ | N8-079 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-101** | Fillet, chamfer ve CAD offset | P2 | ❌ | N8-048, N8-099 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-102** | Copy, array ve transform araçları | P2 | ❌ | N8-099 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-105** | Quantity yönetimi | P0 | ✅ | N8-104 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-127** | Parametric shape library | P2 | ❌ | N8-099 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-128** | Project templates | P1 | ❌ | N8-119, N8-136, N8-249 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-131** | Multi-sheet nesting | P1 | ✅ | N8-130 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-135** | Infinite stock | P1 | 🟡 | N8-134 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-137** | Multiple default stock sets | P2 | ❌ | N8-123, N8-136 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-143** | Sheet defect zones | P2 | 🟡 | N8-132 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-173** | Configurable starting corner | P1 | 🟡 | N8-190 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-178** | Spatial index | P1 | ❌ | N8-175 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-182** | Memory-budgeted cache | P2 | 🟡 | N8-181 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-198** | Geometry/placement debug visualizer | P1 | ❌ | N8-187, N8-196 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-199** | Placement benchmark ve profiling | P1 | 🟡 | N8-018, N8-181 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-219** | Parallel search | P2 | ❌ | N8-181, N8-197 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-240** | Live collision ve constraint feedback | P1 | ✅ | N8-196, N8-236 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-246** | Cut sequence editor | P2 | ❌ | N8-248, N8-268 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-247** | Lead-in/out editor | P2 | ❌ | N8-248, N8-274 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-256** | Sheet border ve dimension overlay | P1 | 🟡 | N8-132 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-266** | Common-line cutting | P2 | ❌ | N8-169, N8-265 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-275** | Heat-aware sequencing | P3 | ❌ | N8-268 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-277** | Small-hole quality optimization | P2 | ❌ | N8-124, N8-274 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-281** | Waterjet moving pierce | P2 | ❌ | N8-124, N8-274 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-303** | Quality-aware CAM trade-off engine | P2 | ❌ | N8-328 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-305** | Tool-life consumption estimate | P2 | ❌ | N8-125, N8-304 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-309** | Vendor/controller postprocessor profiles | P2 | ❌ | N8-308, N8-311 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-312** | Postprocessor configuration UI | P2 | ❌ | N8-311 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-314** | NC semantic trace validation | P1 | ❌ | N8-307, N8-313 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-316** | NC program preview ve diff | P2 | ❌ | N8-313 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 10 — 32 madde  ·  ✅ 4 · 🟡 6 · ❌ 22

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-200** | Part ordering stratejileri | P1 | 🟡 | N8-194 | N8-201 | 18 |
| **N8-149** | Remnant quality score | P2 | ✅ | N8-146 | N8-150, N8-151, N8-153, N8-193, N8-298 | 17 |
| **N8-147** | Remnant inventory | P2 | 🟡 | N8-134, N8-146 | N8-148, N8-154, N8-345, N8-368 | 9 |
| **N8-065** | Dirty/outdated state machine | P1 | ❌ | N8-064 | N8-066, N8-067, N8-231, N8-306 | 5 |
| **N8-230** | Optimization Study/Scenario entity | P1 | ❌ | N8-064, N8-249 | N8-231, N8-232, N8-233, N8-234 | 5 |
| **N8-326** | Production result ingestion | P2 | ❌ | N8-318, N8-324 | N8-330, N8-369 | 4 |
| **N8-161** | Mirror policy üçlüsü | P0 | 🟡 | N8-111 | N8-162, N8-163 | 3 |
| **N8-375** | Multi-body output | P3 | ❌ | N8-373 | N8-376, N8-377, N8-378 | 3 |
| **N8-157** | FREE rotation | P1 | ✅ | N8-110 | N8-158, N8-165 | 2 |
| **N8-207** | Cross-sheet/orientation/mirror moves | P2 | ❌ | N8-205, N8-206 | N8-209 | 2 |
| **N8-270** | Pierce minimization | P2 | ❌ | N8-268, N8-271 | N8-286, N8-297 | 2 |
| **N8-291** | V/X/K bevel strategies | P3 | ❌ | N8-290 | N8-293 | 2 |
| **N8-350** | Print-ready report | P1 | ❌ | N8-349 | N8-351, N8-352 | 2 |
| **N8-145** | Cutting table slat map | P2 | ❌ | N8-144 | N8-297 | 1 |
| **N8-156** | DISCRETE rotation set | P0 | 🟡 | N8-110 | N8-160 | 1 |
| **N8-172** | Partial re-nest constraint set | P1 | ❌ | N8-171 | N8-244 | 1 |
| **N8-238** | Lock/unlock ve move-to-sheet | P1 | 🟡 | N8-171, N8-236 | N8-244 | 1 |
| **N8-241** | Manual push | P1 | 🟡 | N8-239 | N8-242 | 1 |
| **N8-317** | Signed NC job package | P2 | ❌ | N8-318, N8-338 | N8-323 | 1 |
| **N8-103** | Dimensions, constraints ve entity editing | P2 | ❌ | N8-099, N8-100 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-140** | BEST_SINGLE_SIZE policy | P1 | ❌ | N8-138 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-155** | FIXED rotation | P0 | ✅ | N8-110 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-214** | FAST/BALANCED/BEST presets | P1 | ✅ | N8-215 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-243** | Cluster-based movement | P2 | ❌ | N8-237 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-272** | Bridging | P2 | ❌ | N8-271 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-273** | Tabs/microjoints | P2 | ❌ | N8-144, N8-267 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-279** | Rapid transition optimization | P2 | ❌ | N8-269, N8-310 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-285** | Edge piercing | P2 | ❌ | N8-278 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-292** | Bevel kerf ve compensation | P3 | ❌ | N8-265, N8-290 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-296** | Clamp transition planning | P2 | ❌ | N8-144, N8-295 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-315** | Machine envelope ve kinematic simulation | P2 | ❌ | N8-301, N8-310 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-374** | Detailed 3D source reuse | P3 | ❌ | N8-084, N8-373 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 11 — 31 madde  ·  ✅ 3 · 🟡 4 · ❌ 24

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-201** | Multiple greedy runs | P1 | ✅ | N8-200 | N8-202, N8-208, N8-213 | 17 |
| **N8-193** | Fragmentation ve usable-region score | P2 | 🟡 | N8-149 | N8-192, N8-217 | 13 |
| **N8-154** | Inventory lot, location ve cost traceability | P2 | ❌ | N8-147 | N8-362 | 5 |
| **N8-298** | Remnant trim operations | P2 | ❌ | N8-149, N8-263 | N8-153 | 2 |
| **N8-369** | Production feedback synchronization | P3 | ❌ | N8-326, N8-366 | N8-370 | 2 |
| **N8-066** | Refresh selected | P1 | ❌ | N8-065 | N8-068 | 1 |
| **N8-067** | Update all | P1 | ❌ | N8-065 | N8-068 | 1 |
| **N8-162** | Full-region mirror redundancy | P1 | ✅ | N8-046, N8-161 | N8-164 | 1 |
| **N8-209** | Simulated annealing | P3 | ❌ | N8-207 | N8-212 | 1 |
| **N8-293** | Torch-tilt clearance ve collision | P3 | ❌ | N8-144, N8-291 | N8-294 | 1 |
| **N8-345** | Sheet, inventory ve area details | P1 | 🟡 | N8-147, N8-343 | N8-346 | 1 |
| **N8-148** | Remnant-first allocation policy | P1 | 🟡 | N8-138, N8-147 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-158** | AUTO candidate angles | P2 | ❌ | N8-022, N8-157 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-160** | Fast rotation mode | P1 | ✅ | N8-156, N8-159 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-163** | Manufacturing mirror constraint | P1 | ❌ | N8-097, N8-161 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-165** | Grain exact ve tolerance constraint | P1 | 🟡 | N8-112, N8-157 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-231** | Automatic calculate | P2 | ❌ | N8-065, N8-230 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-233** | Study-specific stock strategy | P1 | ❌ | N8-138, N8-230 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-242** | Auto-push | P2 | ❌ | N8-241 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-244** | Interactive partial re-nest | P1 | ❌ | N8-172, N8-238 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-286** | Pre-piercing pass | P2 | ❌ | N8-270 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-297** | Slat-aware pierce/cut planning | P3 | ❌ | N8-145, N8-270 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-306** | Associative toolpath invalidation | P1 | ❌ | N8-065, N8-262 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-323** | Job dispatch ve acknowledgement | P3 | ❌ | N8-317, N8-331, N8-335 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-330** | Inspection feedback loop | P3 | ❌ | N8-326, N8-329 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-351** | Self-contained HTML report | P1 | ❌ | N8-350 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-352** | PDF report export | P1 | ❌ | N8-350 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-368** | Stock synchronization | P2 | ❌ | N8-147, N8-366 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-376** | Assembly output | P3 | ❌ | N8-085, N8-375 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-377** | Include stock in 3D output | P3 | ❌ | N8-132, N8-375 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-378** | Identical-instance grouping | P3 | ❌ | N8-104, N8-375 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 12 — 11 madde  ·  ✅ 3 · 🟡 2 · ❌ 6

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-213** | Anytime optimization | P1 | ✅ | N8-201 | N8-222, N8-223, N8-224, N8-225, N8-226 | 11 |
| **N8-217** | Multi-objective optimization | P1 | 🟡 | N8-193 | N8-139, N8-150, N8-151, N8-218, N8-224, N8-232 | 11 |
| **N8-362** | Detailed cost model | P2 | ❌ | N8-118, N8-154, N8-304 | N8-141, N8-346, N8-363 | 4 |
| **N8-202** | Randomized greedy | P1 | ✅ | N8-197, N8-201 | N8-203 | 2 |
| **N8-153** | Remnant trim-line generation | P2 | 🟡 | N8-149, N8-298 | N8-257 | 1 |
| **N8-208** | Beam search | P2 | ❌ | N8-201 | N8-212 | 1 |
| **N8-370** | ISA-95 / IEC 62264 manufacturing model | P3 | ❌ | N8-367, N8-369 | N8-371 | 1 |
| **N8-068** | Otomatik veya manuel propagation politikası | P1 | ❌ | N8-066, N8-067 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-164** | Lazy mirror search | P2 | ✅ | N8-162 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-192** | Cavity-fit score | P2 | ❌ | N8-191, N8-193 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-294** | Bevel lead ve sequence optimization | P3 | ❌ | N8-274, N8-293 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 13 — 16 madde  ·  ✅ 3 · 🟡 2 · ❌ 11

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-226** | Safe cancellation | P1 | ✅ | N8-213 | N8-227, N8-228 | 6 |
| **N8-151** | Minimize remnant length objective | P2 | ❌ | N8-149, N8-217 | N8-133, N8-152 | 2 |
| **N8-218** | Lexicographic objective engine | P1 | 🟡 | N8-217 | N8-234 | 2 |
| **N8-139** | BEST_MIX stock selection | P1 | ❌ | N8-138, N8-217 | N8-141 | 1 |
| **N8-150** | Minimize remnant width objective | P2 | ❌ | N8-149, N8-217 | N8-152 | 1 |
| **N8-203** | Random restart | P1 | ✅ | N8-202 | N8-210 | 1 |
| **N8-363** | Part cost allocation | P2 | ❌ | N8-362 | N8-364 | 1 |
| **N8-212** | Hybrid optimizer pipeline | P2 | ❌ | N8-205, N8-208, N8-209 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-222** | Minimum runtime | P1 | ❌ | N8-213 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-223** | Maximum runtime | P1 | ❌ | N8-213 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-224** | Target yield stop condition | P1 | ❌ | N8-213, N8-217 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-225** | No-improvement stop condition | P1 | ❌ | N8-213 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-232** | Compare studies, nests and sheets | P1 | 🟡 | N8-217, N8-230 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-257** | Trim ve remnant visualization | P1 | ✅ | N8-146, N8-153 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-346** | Count, efficiency, cost ve area charts | P2 | ❌ | N8-345, N8-362 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-371** | ISO 22400 KPI model | P3 | ❌ | N8-325, N8-370 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 14 — 8 madde  ·  ✅ 1 · 🟡 1 · ❌ 6

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-227** | Crash-safe checkpoint/resume | P2 | ❌ | N8-226, N8-249 | N8-384 | 2 |
| **N8-228** | Background worker architecture | P1 | ✅ | N8-226 | N8-229 | 2 |
| **N8-234** | Study-specific objective profile | P1 | 🟡 | N8-218, N8-230 | N8-235 | 1 |
| **N8-133** | Roll stock | P2 | ❌ | N8-129, N8-151 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-141** | LOWEST_COST stock policy | P2 | ❌ | N8-139, N8-362 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-152** | Minimize width×length objective | P2 | ❌ | N8-150, N8-151 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-210** | Genetic search over decisions | P3 | ❌ | N8-203 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-364** | Quotation engine | P2 | ❌ | N8-126, N8-363 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 15 — 3 madde  ·  ✅ 1 · 🟡 0 · ❌ 2

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-229** | Gerçekçi progress model | P1 | ✅ | N8-228 | N8-361 | 1 |
| **N8-384** | Fault-tolerance ve reliability SLO’ları | P1 | ❌ | N8-020, N8-227 | N8-334 | 1 |
| **N8-235** | Reproducible experiment runner | P2 | ❌ | N8-221, N8-234 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |

### Katman 16 — 2 madde  ·  ✅ 1 · 🟡 0 · ❌ 1

| ID | Başlık | P | D | ← Ön koşul | → Açtığı | Kald. |
|---|---|---|---|---|---|---:|
| **N8-334** | Fault handling ve controlled recovery | P2 | ❌ | N8-332, N8-384 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
| **N8-361** | Real-time optimizer statistics | P1 | ✅ | N8-229 | _(uç — hiçbir şeyi bloklamaz)_ | 0 |
