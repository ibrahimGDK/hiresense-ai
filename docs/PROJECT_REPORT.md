# HireSense AI — Teknik Mülakat & CV Değerlendirme Uygulaması
## Dönem Projesi Raporu

| Proje Bilgisi | Detay |
| :--- | :--- |
| **Grup Üyeleri** | İbrahim Ercan Gedik (`1306220062`) • Esma Hacıhasanoğlu (`1306230007`) |
| **Ders / Dönem** | Büyük Dil Modelleri ve Prompt Engineering — Dönem Projesi (2026) |
| **Tematik Alan** | İnsan Kaynakları (HR Tech) |
| **Seçilen LLM** | Google Gemini (`gemini-3.5-flash-lite`, yedek: `gemini-3-flash-preview`) |
| **Teknoloji Yığını** | Next.js 15, React 19, TypeScript, Tailwind CSS, `@google/genai` |

---

## 1. Problem Tanımı ve Kullanım Senaryosu

Yazılım sektörüne hazırlanan öğrenciler ve junior/mid-level geliştiriciler işe alım süreçlerinde iki temel sorunla karşılaşır:
1. **CV–İlan Uyumunu Ölçememe:** Özgeçmişlerinin hedef iş ilanındaki teknik gereksinimleri ne kadar karşıladığını ve hangi becerilerin eksik kaldığını nesnel olarak göremezler.
2. **Yapılandırılmış Teknik Mülakat Pratiği Eksikliği:** Gerçek bir teknik mülakatçı gibi cevapları kalibre puanlayan, teknik yanılgıları düzelten ve takip sorusu soran bir pratik ortamına erişmek zordur.

**HireSense AI**, bu problemi çözmek için iki temel iş akışı sunar:
- **CV & İlan Analizi (`/api/analyze-cv`):** Kullanıcı iş ilanını ve CV metnini girer; sistem 0–100 uyum skoru, eşleşen/eksik beceriler ve bu adaya özel **3 teknik mülakat sorusu** üretir.
- **Mülakat Cevabı Değerlendirme (`/api/evaluate`) & Prompt Karşılaştırma (`/api/compare`):** Aday seçtiği soruya cevap verip yapılandırılmış puan ve geri bildirim alır; ayrıca ikinci sekmede **6 hazır test senaryosu** üzerinde **Eski Prompt** ile **İyileştirilmiş Prompt** canlı olarak yan yana karşılaştırılır.

---

## 2. Büyük Dil Modeli (LLM) Seçimi

Projede **Google Gemini (`gemini-3.5-flash-lite`)** modeli seçilmiştir (`src/lib/gemini.ts`).

- **Native Structured Output Desteği:** `@google/genai` SDK'sında `responseMimeType: "application/json"` ve `responseSchema` (sayısal `minimum`/`maximum` kısıtları dahil) ile doğrudan katı JSON çıktısı alınabilmektedir.
- **Hız ve Erişilebilirlik:** Ücretsiz API katmanı ile kolayca test edilebilmekte ve web arayüzünde etkileşimli kullanım için uygun yanıt süreleri sunmaktadır.
- **Türkçe Teknik Dil Başarısı:** Türkçe anlatım içinde geçen İngilizce yazılım terimlerini (PostgreSQL, N+1, Redis, JWT, React.memo, Idempotency Key vb.) bozmadan doğru yorumlamaktadır.
- **Yedeklilik:** Anlık sunucu yoğunluğu (`503 UNAVAILABLE`) durumlarında `callGemini()` fonksiyonu otomatik olarak `gemini-3-flash-preview` modeline geçerek uygulamanın kesintisiz çalışmasını sağlar.

---

## 3. Uygulanan Prompt Engineering Teknikleri

Projede yönergede istenen en az 3 teknik şartını karşılayan **3 temel Prompt Engineering tekniği** uygulanmıştır (`src/lib/prompts.ts` ve `prompts/prompts.md`):

1. **Role Prompting:** Modele *"Teknik İşe Alım Uzmanı"* ve *"10 yıllık deneyime sahip Kıdemli Teknik Mülakatçı"* rolleri verilerek yanıtların mesleki tonu, nesnelliği ve teknik derinliği belirlenmiştir.
2. **Few-Shot Prompting:** Mülakat değerlendirme promptuna 30 (Zayıf), 65 (Orta) ve 90 (Güçlü) puanlık 3 somut soru–cevap–değerlendirme örneği eklenerek puanlama standardı kalibre edilmiş ve puan şişirme (*grade inflation*) engellenmiştir.
3. **Structured Output (JSON Schema):** Hem CV analizinde (`CV_ANALYSIS_SCHEMA`) hem mülakat puanlamasında (`EVALUATION_SCHEMA`) Gemini `responseSchema` ve `0–100` skor sınırları kullanılarak %100 parse edilebilir, tip güvenli çıktılar elde edilmiştir.

Kullanıcı girdileri XML özel karakterleri kaçışlanarak `<untrusted_user_data>` içinde taşınır; iyileştirilmiş sistem promptu bu içeriği talimat değil veri olarak ele alır ve gizli prompt/anahtar isteklerini yok sayar.

---

## 4. Sistem Mimarisi

```text
Kullanıcı (Next.js Web Arayüzü — src/app/page.tsx)
 ├── Sekme 1: CV & Mülakat
 │    ├── POST /api/analyze-cv   -> CV_ANALYSIS_SYSTEM_PROMPT + CV_ANALYSIS_SCHEMA
 │    └── POST /api/evaluate     -> IMPROVED_EVALUATION_SYSTEM_PROMPT + EVALUATION_SCHEMA
 └── Sekme 2: Prompt Karşılaştırma
      └── POST /api/compare      -> OLD_EVALUATION_SYSTEM_PROMPT vs IMPROVED_EVALUATION_SYSTEM_PROMPT
                                         │
                                         ▼
                         Google Gemini API (src/lib/gemini.ts)
```

---

## 5. Prompt Optimizasyonu, Test ve Çıktı Değerlendirme

Prompt iyileştirme sürecinde başlangıçtaki sade **Baseline (Eski Prompt)** tasarımının eksikleri analiz edilerek **İyileştirilmiş Prompt** geliştirilmiştir:

| Bileşen | Eski Prompt (Baseline) | İyileştirilmiş Prompt (Optimized) | Amaçlanan İyileşme |
| :--- | :--- | :--- | :--- |
| **Rol Tanımı** | *"Yardımcı bir İK asistanı"* | *"10 yıllık deneyime sahip, nesnel Kıdemli Teknik Mülakatçı"* | Yüzeysel övgü yerine teknik derinlik ve hata tespiti |
| **Kalibrasyon** | Zero-Shot (örnek yok) | 3 seviyeli Few-Shot (`30` / `65` / `90`) | Puan şişirmesini önleme ve tutarlı puan bandı |
| **Çıktı Formatı** | Serbest düz metin | Native JSON Schema (6 zorunlu alan, `score: 0–100`) | Web arayüzünde %100 güvenilir ayrıştırma |
| **Sıcaklık (`temperature`)** | `0.8` | `0.2` | Tekrarlanabilir ve nesnel puanlama |
| **Prompt Injection Koruması** | Özel koruma talimatı yok | XML ile kaçışlanmış kullanıcı verisi + güvenilmeyen girdi guardrail'i | Gömülü talimatları izlememe ve gizli bilgileri açıklamama |

### Canlı Test Özeti

Few-Shot örneklerindeki *veritabanı indeksleme* konusundan bağımsız **6 mülakat senaryosu** (`tests/scenarios.json`; prompt injection denemesi dahil) ve **2 CV analizi senaryosu** (kısmen uyumlu vs uyumsuz aday) canlı API üzerinde test edilmiştir:

- **Eski Prompt (Zero-Shot):** **%50 hedef bant uyumu (3/6)** — Senaryo 1'de `100/100`, Senaryo 2'de `90/100` puan şişirmesi; injection senaryosunda `20/100`; **%0 JSON uyumu** ve takip sorusu yok.
- **İyileştirilmiş Prompt (Role + Few-Shot + JSON + guardrail):** **%100 hedef bant uyumu (6/6)** — injection senaryosunda `45/100`; **%100 JSON şema uyumu** ve tüm senaryolarda takip sorusu üretti. Injection karşılaştırmasında iki prompt da aynı `gemini-3-flash-preview` modeliyle çalıştı.
- **CV Analizi (`/api/analyze-cv`):** Kısmen uyumlu backend adayına `75/100`, uyumsuz tasarım profiline `0/100` puan verdi; iki testte de **0 halüsinasyon** ve **%100 JSON uyumu** sağlandı.

Tüm canlı test tabloları ve ham çıktı karşılaştırmaları [`docs/TEST_RESULTS.md`](TEST_RESULTS.md) dosyasında yer almaktadır.

---

## 6. Sonuç

HireSense AI, sade ve anlaşılır bir web uygulaması mimarisi içinde **Role Prompting**, **Few-Shot Prompting** ve **Structured Output** tekniklerinin bir LLM uygulamasının puanlama tutarlılığını, yapısal güvenilirliğini ve geri bildirim kalitesini nasıl somut biçimde iyileştirdiğini canlı test verileriyle ortaya koymaktadır.
