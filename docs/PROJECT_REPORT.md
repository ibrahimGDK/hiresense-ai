# HireSense AI — Teknik Mülakat & CV Değerlendirme Uygulaması
## Dönem Projesi Raporu

**Tematik Alan:** İnsan Kaynakları (HR Tech)  
**Seçilen LLM:** Google Gemini (`gemini-3.5-flash-lite`)  
**Teknoloji Yığını:** Next.js 15, React 19, TypeScript, Tailwind CSS, `@google/genai`  

---

## 1. Problem Tanımı ve Kullanım Senaryosu

Yazılım sektörüne hazırlanan öğrenciler ve junior/mid-level geliştiriciler işe alım süreçlerinde iki temel sorunla karşılaşır:
1. **CV–İlan Uyumunu Ölçememe:** Özgeçmişlerinin hedef iş ilanındaki teknik gereksinimleri ne kadar karşıladığını ve hangi becerilerin eksik kaldığını nesnel olarak göremezler.
2. **Yapılandırılmış Teknik Mülakat Pratiği Eksikliği:** Gerçek bir teknik mülakatçı gibi cevapları puanlayan, eksikleri net gösteren ve takip sorusu soran bir pratik ortamına erişmek zordur.

**HireSense AI**, bu problemi çözmek için iki temel iş akışı sunar:
- **CV & İlan Analizi:** Kullanıcı iş ilanını ve CV metnini girer; sistem 0–100 uyum skoru, eşleşen/eksik beceriler ve bu adaya özel **3 teknik mülakat sorusu** üretir.
- **Mülakat Cevabı Değerlendirme & Prompt Karşılaştırma:** Aday ürettiği soruya cevap verip yapılandırılmış puan/geri bildirim alır; ayrıca ikinci sekmede aynı test senaryoları üzerinde **Eski Prompt** ile **İyileştirilmiş Prompt** canlı olarak karşılaştırılır.

---

## 2. Büyük Dil Modeli (LLM) Seçimi

Projede **Google Gemini (`gemini-3.5-flash-lite`)** modeli seçilmiştir.

- **Native Structured Output Desteği:** `@google/genai` SDK'sında `responseSchema` ile doğrudan katı JSON çıktısı alınabilmektedir.
- **Düşük Gecikme ve Erişilebilirlik:** Canlı testlerde ortalama **1.2 – 1.7 saniye** yanıt süresi vermekte ve ücretsiz API katmanı ile kolayca test edilebilmektedir.
- **Türkçe Teknik Dil Başarısı:** Türkçe anlatım içinde geçen İngilizce yazılım terimlerini (PostgreSQL, B-Tree, JWT, React.memo vb.) bozmadan doğru yorumlamaktadır.
- **Yedeklilik:** Anlık sunucu yoğunluğu (`503 UNAVAILABLE`) durumlarında `src/lib/gemini.ts` otomatik olarak `gemini-3-flash-preview` modeline geçerek uygulamanın kesintisiz çalışmasını sağlar.

---

## 3. Uygulanan Prompt Engineering Teknikleri

Projede yönergede istenen en az 3 teknik şartını karşılayan **3 temel Prompt Engineering tekniği** uygulanmıştır (`src/lib/prompts.ts`):

1. **Role Prompting:** Modele *"Teknik İşe Alım Uzmanı"* ve *"10 yıllık deneyime sahip Kıdemli Teknik Mülakatçı"* rolleri verilerek yanıtların mesleki tonu ve teknik derinliği belirlenmiştir.
2. **Few-Shot Prompting:** Mülakat değerlendirme promptuna 30 (Zayıf), 65 (Orta) ve 90 (Güçlü) puanlık 3 somut soru–cevap–değerlendirme örneği eklenerek puanlama standardı kalibre edilmiştir.
3. **Structured Output (JSON Schema):** Hem CV analizinde (`CV_ANALYSIS_SCHEMA`) hem mülakat puanlamasında (`EVALUATION_SCHEMA`) Gemini `responseSchema` kullanılarak %100 parse edilebilir, tip güvenli çıktılar elde edilmiştir.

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

## 5. Test, Değerlendirme ve Prompt Optimizasyonu

`tests/scenarios.json` dosyasında 4 farklı senaryo (Güçlü Backend, Yüzeysel Frontend, Güvenlik Kavram Yanılgısı, Alan Dışı Cevap) hazırlanmış ve canlı `gemini-3.5-flash-lite` üzerinde **Eski Prompt (Zero-Shot, `temperature: 0.8`)** ile **İyileştirilmiş Prompt (Role + Few-Shot + Structured Output, `temperature: 0.2`)** karşılaştırılmıştır.

- **Eski Prompt:** %0 JSON uyumu (düz metin), takip sorusu üretmedi, Senaryo 1'de `100/100` aşırı puan verdi. Ortalama gecikme: `1235 ms`.
- **İyileştirilmiş Prompt:** **%100 JSON şema uyumu**, her senaryoda seviye sınıflandırması, güçlü/geliştirilecek maddeler ve hedefli takip sorusu üretti. Ortalama gecikme: `1589 ms`.

Detaylı canlı test çıktıları [`docs/TEST_RESULTS.md`](TEST_RESULTS.md) dosyasında yer almaktadır.

---

## 6. Sonuç

HireSense AI, sade ve anlaşılır bir mimari içinde **Role Prompting**, **Few-Shot Prompting** ve **Structured Output** tekniklerinin bir LLM uygulamasının tutarlılığını, yapısal güvenilirliğini ve geri bildirim kalitesini nasıl somut biçimde iyileştirdiğini canlı verilerle ortaya koymaktadır.
