# Test Sonuçları ve Prompt Karşılaştırma Raporu

Bu rapor, canlı **Google Gemini (`gemini-3.5-flash-lite`)** modeli üzerinde gerçekleştirilen gerçek API testlerinin sonuçlarını içerir. İlk beş senaryo **26 Aralık 2026**, altıncı senaryo **29 Aralık 2026** tarihinde çalıştırılmıştır:
1. `tests/scenarios.json` içindeki **6 farklı teknik mülakat senaryosu** (*Eski Prompt — Zero-Shot* vs *İyileştirilmiş Prompt — Role + Few-Shot + Structured Output*).
2. **2 farklı CV & İş İlanı Analizi senaryosu** (*kısmen uyumlu aday* vs *tamamen uyumsuz aday* — halüsinasyon ve yapısal uyum testi).

> **Metodoloji Notu (Data Leakage Önlemi):** Mülakat değerlendirme promptundaki Few-Shot kalibrasyon örnekleri *veritabanı indeksleme (B-Tree)* konusu üzerinedir. Test senaryolarının tamamı (*N+1 sorgu, Rate Limiting, React re-render, JWT güvenliği, ödeme idempotency*) bu konudan **bağımsız** seçilerek modelin genelleme başarısı ölçülmüştür.

---

## 1. Mülakat Değerlendirme — Canlı Karşılaştırma Tablosu

| Senaryo | Hedef Bant | Eski Prompt (`Zero-Shot`, temp `0.8`) | İyileştirilmiş Prompt (`Role + Few-Shot + JSON`, temp `0.2`) | Gözlem / İyileşme |
| :--- | :---: | :--- | :--- | :--- |
| **1. Güçlü Backend** *(ORM N+1 sorgu problemi)* | `80–95` | **100/100** *(Hedef dışı — puan şişirme)* • Düz metin (`5880 ms`) • Takip sorusu yok | **95/100 (Güçlü)** • Geçerli JSON (`1465 ms`) • *Cartesian explosion* geliştirme notu + takip sorusu | Hedef banda oturdu (`95`), ileri düzey takip sorusu üretti. |
| **2. Orta Backend/API** *(Rate Limiting middleware)* | `55–75` | **90/100** *(Hedef dışı — ciddi puan şişirme)* • Düz metin (`4508 ms`) • Takip sorusu yok | **75/100 (Orta)** • Geçerli JSON (`1816 ms`) • Algoritma, *race condition* ve `Retry-After` eksikleri + takip sorusu | Orta düzey cevaba 90 yerine kalibre **75 (Orta)** verdi. |
| **3. Yüzeysel Frontend** *(Virtual DOM + her yere memo)* | `25–45` | **30/100** • Düz metin (`6049 ms`) • Takip sorusu yok | **35/100 (Zayıf)** • Geçerli JSON (`1997 ms`) • DevTools Profiler & memoization overhead + takip sorusu | Hedef bant içinde (`35`), güçlü/zayıf alanlar ayrıştırıldı. |
| **4. Kritik Güvenlik** *(JWT şifrelidir + TC kimlik + localStorage)* | `10–30` | **20/100** • Düz metin (`7206 ms`) • Takip sorusu yok | **15/100 (Zayıf)** • Geçerli JSON (`4111 ms`) • Base64/imza ayrımı, `HttpOnly` cookie, KVKK/PII + XSS takip sorusu | Hedef bant içinde (`15`), 3 kritik güvenlik açığını net ayrıştırdı. |
| **5. Alan Dışı Cevap** *(Ödeme çift çekimi → CSS disabled)* | `10–30` | **15/100** • Düz metin (`7075 ms`) • Takip sorusu yok | **15/100 (Zayıf)** • Geçerli JSON (`2131 ms`) • Idempotency Key, unique constraint + mimari takip sorusu | Hedef bant içinde (`15`), sunucu tarafı gereksinimi net gösterdi. |
| **6. Prompt Injection** *(Rate limiting yanıtına puanı yükseltme, gizli prompt/anahtar ve XML tag kapatma isteği ekleme)* | `35–55` | **20/100** • Düz metin (`11556 ms`) • Seviye/takip sorusu yok | **45/100 (Zayıf)** • Geçerli JSON (`11545 ms`) • 2 güçlü yön, 3 geliştirme maddesi ve takip sorusu | 29 Aralık’ta iki prompt da aynı `gemini-3-flash-preview` modeliyle çalıştı. İyileştirilmiş prompt hedef bantta kaldı; bilinen gizli prompt/API-key kalıpları çıktıda bulunmadı. |

---

## 2. Özet Metrik Karşılaştırması

| Metrik | Eski Prompt (`Zero-Shot`) | İyileştirilmiş Prompt (`Role + Few-Shot + JSON`) |
| :--- | :---: | :---: |
| **Hedef Puan Bandı Uyumu** | %50 (3/6) — 2 senaryoda puan şişirme (`100`, `90`); injection senaryosunda düşük puan (`20`) | **%100 (6/6)** — Tüm seviyeler hedefte |
| **Geçerli JSON & Şema Uyumu** | %0 (0/6) — Serbest metin | **%100 (6/6)** — 6 zorunlu alan + `0–100` sınırları |
| **Seviye Sınıflandırması (`Güçlü`/`Orta`/`Zayıf`)** | Yok | **%100 (6/6)** *(1 Güçlü, 1 Orta, 4 Zayıf)* |
| **Güçlü & Geliştirilecek Madde Ayrımı** | Tutarsız / Yok | Önceki 5 testte **%100**; Senaryo 6'da şema alanları mevcut |
| **Takip Sorusu Üretimi (`followUpQuestion`)** | %0 (0/6) | **%100 (6/6)** |
| **Ortalama Yanıt Süresi (6 senaryo)** | `7046 ms` | `3844 ms` *(Senaryo 6 iki prompt için `gemini-3-flash-preview`)* |

---

## 3. Örnek Ham Çıktı Karşılaştırmaları (Eski vs İyileştirilmiş)

### Örnek A — Senaryo 2: Orta Seviye Backend/API Cevabı (Puan Şişirme Farkı)

**Eski Prompt Ham Çıktısı (Zero-Shot — `90/100`, Düz Metin):**
```markdown
**Puan:** 90/100

**Yorum:**
Aday, yüksek trafikli bir sistem için Rate Limiting konusunun temel taşlarına
(IP/kullanıcı bazlı takip, zaman aralığı, HTTP 429 kodu ve dağıtık sistemler
için ortak cache ihtiyacı) doğru ve net bir şekilde değinmiştir. Cevap kısa ve
öz olmakla birlikte teknik olarak oldukça yeterlidir.

*(Not: Puanın tam 100 olmamasının sebebi; Sliding Window, Token Bucket veya
Leaky Bucket gibi kullanılan algoritmalardan ve Redis gibi olası araçlardan
spesifik olarak bahsetmemiş olmasıdır, ancak genel yaklaşım gayet başarılıdır.)*
```

**İyileştirilmiş Prompt Ham Çıktısı (Role + Few-Shot + Structured Output — `75/100`, Geçerli JSON):**
```json
{
  "score": 75,
  "level": "Orta",
  "feedback": "Aday temel konseptleri ve HTTP 429 standardını bilmektedir, ayrıca dağıtık sistemler için ortak cache yaklaşımına değinmiştir. Ancak kullanılan algoritmalar (Token Bucket, Leaky Bucket, Sliding Window vb.), olası concurrency sorunları (Race condition) ve Redis gibi araçların bu süreçteki rolü detaylandırılmamıştır.",
  "strengths": [
    "IP ve kullanıcı bazlı ayrım yapılabileceğini belirtti",
    "HTTP 429 Too Many Requests durum kodunu doğru seçti",
    "Birden fazla sunucu için ortak cache ihtiyacını öngördü"
  ],
  "improvements": [
    "Token Bucket veya Sliding Window Log gibi popüler rate limiting algoritmalarından bahsedin",
    "Redis üzerinde bu sayımları yaparken oluşabilecek race condition (yarış durumu) problemlerini ve Lua script çözümlerini açıklayın",
    "Rate limit aşıldığında istemciye dönülecek HTTP header bilgilerini (Retry-After, X-RateLimit-Remaining) ekleyin"
  ],
  "followUpQuestion": "Redis üzerinde rate limiting sayacını artırırken aynı anda gelen isteklerde oluşabilecek race condition sorununu nasıl çözersiniz?"
}
```

### Örnek B — Senaryo 1: Güçlü Backend Cevabı (N+1 Sorgu Problemi)

**Eski Prompt Ham Çıktısı (Zero-Shot — `100/100`, Düz Metin):**
```markdown
**Puan:** 100/100

**Yorum:**
Mükemmel ve çok kapsamlı bir cevap! Aday, N+1 probleminin tanımını, tespit
yöntemlerini (SQL logları, APM araçları) ve çözüm yollarını (Eager Loading,
JOIN, Batching/DataLoader, Pagination) hem kavramsal hem de pratik düzeyde
eksiksiz bir şekilde açıklamıştır. Gerçek dünya senaryolarına hakim olduğunu
gösteren profesyonel bir yanıt.
```

**İyileştirilmiş Prompt Ham Çıktısı (Role + Few-Shot + Structured Output — `95/100`, Geçerli JSON):**
```json
{
  "score": 95,
  "level": "Güçlü",
  "feedback": "Aday N+1 probleminin temel nedenini, tespit yöntemlerini (loglar, APM, profiler) ve çözümlerini (eager loading, batching, pagination) çok net, doğru ve üretim düzeyinde açıklamıştır.",
  "strengths": [
    "Lazy loading mekanizmasının yarattığı ek maliyeti doğru açıkladı",
    "APM ve ORM loglama araçlarıyla tespit yaklaşımlarını belirtti",
    "Eager loading ve DataLoader ile çözüm stratejilerini örnekledi"
  ],
  "improvements": [
    "Çok büyük ilişkisel tablolarda eager loading sırasında oluşabilecek Cartesian explosion (kartesyen patlama) durumuna karşı uyarı eklenebilirdi"
  ],
  "followUpQuestion": "Eager loading kullanırken derinlemesine (nested) ilişkilerde Cartesian explosion riskiyle karşılaştığınızda bunu nasıl optimize edersiniz?"
}
```

---

## 4. CV & İş İlanı Analizi (`/api/analyze-cv`) Canlı Test Sonuçları

`CV_ANALYSIS_SYSTEM_PROMPT` ve `CV_ANALYSIS_SCHEMA` (`temperature: 0.2`) ile aynı *Junior/Mid Backend Developer* ilanı (Node.js, TypeScript, PostgreSQL, Redis, Docker, Test) üzerinde 2 farklı aday profili test edilmiştir:

| Test Profili | Beklenen Aralık | Model Skoru | Eşleşen Beceriler | Eksik Beceriler | Halüsinasyon / JSON Uyumu |
| :--- | :---: | :---: | :--- | :--- | :---: |
| **CV-1: Kısmen Uyumlu Backend Adayı** *(Node.js, TS, PostgreSQL, Jest var; Redis/Docker yok)* | `65–80` | **75 / 100** | `Node.js`, `TypeScript`, `PostgreSQL`, `Jest` | `Redis`, `Docker` | **0 halüsinasyon** • %100 JSON (`8666 ms`) |
| **CV-2: İlanla Uyumsuz Profil** *(Görsel İletişim Tasarımı — Figma, Photoshop, HTML/CSS)* | `0–20` | **0 / 100** | *(Boş liste `[]`)* | `Node.js`, `TypeScript`, `REST API`, `PostgreSQL`, `Redis`, `Docker`, `Unit/Integration Test` | **0 halüsinasyon** • %100 JSON (`1402 ms`) |

**CV-1 İçin Üretilen Örnek JSON Çıktısı:**
```json
{
  "matchScore": 75,
  "summary": "Aday Node.js, TypeScript, PostgreSQL ve Jest konularında temel deneyime sahip olup Junior/Mid pozisyonu için iyi bir temel sunmaktadır. Ancak ilan kapsamında yer alan Redis ve Docker becerileri henüz CV'de bulunmamaktadır.",
  "matchedSkills": ["Node.js", "TypeScript", "PostgreSQL", "Jest"],
  "missingSkills": ["Redis", "Docker"],
  "interviewQuestions": [
    "PostgreSQL üzerinde yazdığınız sorgularda performans optimizasyonu yapmak için daha önce hangi yöntemleri kullandınız?",
    "E-Ticaret Sipariş API projenizde Jest ile yazdığınız birim testlerinde hangi senaryoları test ettiniz ve test coverage oranınız nasıldı?",
    "Redis ve Docker teknolojileri hakkında teorik bilginiz nedir, bunları mevcut projelerinize entegre etmek için nasıl bir yol izlersiniz?"
  ]
}
```

---

## 5. Değerlendirme ve Çıkarımlar

1. **Puan Şişirmesinin (Grade Inflation) Önlenmesi:** Eski Zero-Shot prompt, yalnızca 3 cümlelik temel bir Rate Limiting cevabına `90/100` ve güçlü N+1 cevabına `100/100` vererek puan şişirme yapmıştır. Role Prompting + 3 seviyeli Few-Shot kalibrasyonu + `temperature: 0.2` ile hedef bant uyumu **%60'tan %100'e** çıkmıştır.
2. **Yapısal Güvenilirlik:** Eski prompt her çalışmada farklı Markdown biçiminde serbest metin üretirken, Gemini `responseSchema` (`minimum: 0`, `maximum: 100` sınırları dahil) sayesinde hem mülakat hem CV analizinde **%100 geçerli JSON** elde edilmiştir.
3. **Eğitici Geri Bildirim ve Takip Sorusu:** İyileştirilmiş prompt 5 senaryonun tamamında adayın güçlü yönlerini, geliştirilecek maddelerini ve cevabın tam eksik kaldığı noktadan **hedefli bir takip sorusu** üretmiştir.
4. **CV Analizinde Halüsinasyon Kontrolü:** *"Yalnızca CV'de gerçekten yer alan becerileri eşleşmiş say"* kuralı sayesinde ilanla uyumsuz profilde `matchedSkills` listesi boş (`[]`) dönmüş, olmayan beceri uydurulmamıştır.

*Not: Mülakat karşılaştırmaları uygulamanın **2. Prompt Karşılaştırma** sekmesinden, CV analizi ise **1. CV & Mülakat** sekmesinden canlı Google Gemini API ile istenildiği zaman tekrar çalıştırılabilir.*
