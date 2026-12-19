# HireSense AI — Teknik Mülakat & CV Değerlendirme Simülatörü
## Dönem Projesi Raporu

**Tematik Alan:** İnsan Kaynakları (HR Tech) & Kariyer Gelişimi  
**Büyük Dil Modeli (LLM):** Google Gemini (`gemini-3.5-flash-lite` varsayılan; `gemini-3.5-flash` ve `gemini-3-flash-preview` destekli)  
**Teknoloji Yığını:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, `@google/genai` SDK  

---

## 1. Yönetici Özeti

**HireSense AI**, yazılım geliştirici adaylarının (özellikle yeni mezun, junior ve mid-level mühendislerin) teknik mülakatlara gerçekçi, nesnel ve ölçülebilir biçimde hazırlanmasını sağlayan yapay zeka destekli bir web uygulamasıdır. Sıradan tek-prompt sohbet botlarından farklı olarak sistem; **3 aşamalı Prompt Chaining**, **Rol Tabanlı Kişilik Mühendisliği (Role Prompting)**, **Few-Shot Skor Kalibrasyonu**, **Kurumsal Rubrik Enjeksiyonu (Mini-RAG)**, **Native Structured Output (JSON Schema)**, **Tool Calling (Function Calling)** ve **Prompt Injection Güvenlik Bariyerleri** tekniklerini bütünleşik bir mimaride birleştirir.

Ayrıca uygulama içine gömülü **Prompt Engineering Laboratuvarı (`Prompt Lab`)** ve CLI değerlendirme aracı (`npm run eval`) sayesinde prompt tasarımının `v1 → v2 → v3` evrimi 6 farklı test senaryosu üzerinden nicel metriklerle doğrulanmıştır.

---

## 2. Problem Tanımı ve Özgünlük

### 2.1 Gerçek Dünya Problemi
Yazılım sektöründe işe alım süreçleri, özellikle junior ve mid-level adaylar için yüksek belirsizlik içerir:
1. **CV–İlan Uyumsuzluğunun Görünmezliği:** Adaylar özgeçmişlerinin hedef iş ilanındaki kritik gereksinimleri ne kadar karşıladığını yalnızca anahtar kelime eşleşmesiyle ölçemez; hangi becerilerin somut proje kanıtıyla desteklendiğini göremezler.
2. **Gerçekçi Teknik Mülakat Pratiği Eksikliği:** Kıdemli bir mühendisle birebir teknik mülakat provası yapmak maliyetli ve erişimi zordur. Genel amaçlı LLM sohbetleri ise çoğunlukla yüzeysel cevapları över (grade inflation), aynı anda birden fazla soru sorar ve aday tıkandığında cevabı doğrudan vererek öğrenme etkisini azaltır.
3. **Ölçülebilir Gelişim Planı Yokluğu:** Adaylar mülakat sonrası somut kanıtlara dayalı yetkinlik kırılımı ve gün gün uygulanabilir bir çalışma planı alamaz.

### 2.2 Projenin Özgün Katkısı
HireSense AI, tek bir LLM çağrısı yerine uçtan uca 4 modüllü bir değerlendirme hattı sunar:
- **Modül 1 (CV & İlan Analiz Zinciri):** İlanı ayrıştırır, kurumsal değerlendirme rubriğini bağlama yükler, kanıt temelli boşluk analizi çıkarır ve doğrudan o adayın CV iddialarına/boşluklarına özel 5 mülakat sorusu planlar.
- **Modül 2 (Rol Tabanlı İnteraktif Mülakat + Tool Calling):** 4 farklı mühendislik personasıyla canlı mülakat yürütürken arka planda `record_answer_evaluation`, `provide_structured_hint` ve `conclude_interview` araç çağrılarıyla canlı rubrik panelini günceller.
- **Modül 3 (Final Mülakat Karnesi & 14 Günlük Plan):** Tüm transkript ve skorları birleştirerek Markdown olarak dışa aktarılabilir yönetici karnesi ve somut çıktılı 14 günlük çalışma planı üretir.
- **Modül 4 (Yerleşik Prompt Lab & A/B Benchmark):** Aynı senaryo üzerinde `v1`, `v2` ve `v3` promptlarını yan yana çalıştırarak şema uyumu, kalibrasyon sapması ve Prompt Injection direncini canlı ölçer.

---

## 3. Büyük Dil Modeli (LLM) Seçimi

Projede birincil model olarak **Google Gemini 3.5 Flash-Lite** (`gemini-3.5-flash-lite`) seçilmiştir.

| Değerlendirme Boyutu | Gemini 3.5 Flash-Lite | Alternatifler (GPT-4o / Açık Kaynak Yerel) | Seçim Gerekçesi |
| :--- | :---: | :---: | :--- |
| **Native Structured Output (`responseSchema`)** | Çok Güçlü (API düzeyinde) | Destekli / Yerel modellerde değişken | 3 aşamalı zincir ve karne için %100 geçerli JSON şarttır. |
| **Function / Tool Calling** | Çok Güçlü | Güçlü / Küçük yerel modellerde kırılgan | Mülakat sırasında paralel puan kaydı ve ipucu araçları kararlı çalışır. |
| **Türkçe Teknik Akıl Yürütme** | Yüksek | Yüksek / Küçük modellerde zayıf | Türkçe-İngilizce karma mühendislik terminolojisini doğru kavrar. |
| **Gecikme & Maliyet / Ücretsiz Katman** | Çok Hızlı + Güçlü Ücretsiz Katman | Ücretli / Yüksek yerel GPU ihtiyacı | Öğrenci projesi ve canlı sunum için erişilebilir ve sürdürülebilir. |

Ayrıca uygulama ayarları üzerinden kullanıcı isterse **Gemini 3.5 Flash** (daha derin sistem tasarımı ve rubrik analizi için) veya **Gemini 3 Flash Preview** (A/B model kıyaslamaları için) modellerine tek tıkla geçiş yapabilir.

---

## 4. Sistem Mimarisi

```mermaid
flowchart LR
    UI["Next.js Web Arayüzü\n(4 Modül)"] --> API1["/api/analyze-cv\n3-Adımlı Prompt Chain"]
    UI --> API2["/api/interview\nRole + Tool Calling"]
    UI --> API3["/api/report\nFinal Karne Sentezi"]
    UI --> API4["/api/prompt-lab\nv1 vs v2 vs v3 A/B"]

    KB["src/lib/knowledge/rubrics.ts\nRol & Kıdem Rubrik Bilgi Tabanı"] --> API1
    KB --> API2
    KB --> API4

    API1 --> GEM["Google Gemini API\n(@google/genai SDK)"]
    API2 --> GEM
    API3 --> GEM
    API4 --> GEM
```

### API Katmanı Özeti
- `POST /api/analyze-cv`: Sıralı 3 Gemini çağrısı (Job Parse → Grounded Gap Analysis → Personalized Question Plan) yürütür ve her adımın gecikme süresini (`timingsMs`) döndürür.
- `POST /api/interview`: Gemini Tool Calling döngüsünü çalıştırır. Model bir araç çağırdığında (`functionCalls`), sunucu araç çıktısını işler ve ikinci turda doğal Türkçe mülakatçı yanıtını alarak ikisini birlikte arayüze döndürür.
- `POST /api/report`: CV analizi + mülakat transkripti + rubrik değerlendirme kayıtlarını sentezleyerek şemalı final karnesi üretir.
- `POST /api/prompt-lab`: `v1`, `v2` ve `v3` promptlarını paralel çalıştırır ve deterministik değerlendirici (`evaluateLabOutput`) ile her versiyonun kalite skorunu hesaplar.

---

## 5. Prompt Tasarımı ve Uygulanan Teknikler

Projede yönergede istenen en az 3 teknik şartını aşarak **6 farklı Prompt Engineering tekniği** uygulanmıştır:

1. **Role Prompting & Persona Engineering:** 4 farklı mülakatçı karakteri (`Principal Backend Architect`, `Staff Frontend Lead`, `Staff AI/LLM Engineer`, `Destekleyici Teknik Mentor`) ayrı davranış kuralları ve sorgulama refleksleriyle tasarlandı (`src/lib/prompts/interview.ts`).
2. **Prompt Chaining:** Tek uzun prompt yerine 3 odaklı alt görev (`STEP1_JOB_PARSE` → `STEP2_CV_GAP` → `STEP3_QUESTION_PLAN`) ardışık bağlandı (`src/lib/prompts/cv-chain.ts`).
3. **Structured Output (JSON Schema):** Tüm analitik ve raporlama çıktıları `@google/genai` `Type` şemalarıyla kısıtlandı.
4. **Few-Shot Calibration:** Puan şişirmeyi engellemek amacıyla zayıf (`3/10`), orta (`6/10`) ve güçlü (`9/10`) kalibre cevap örnekleri sistem promptuna yerleştirildi.
5. **Grounded Rubric Retrieval (Mini-RAG):** `src/lib/knowledge/rubrics.ts` içindeki 4 rol × 4 kriter × 3 kıdem matrisinden ilgili beklentiler ve kırmızı bayraklar dinamik olarak çekilip bağlama eklendi.
6. **Tool Calling + Evidence-First CoT + Guardrails:** Mülakat sırasında canlı araç çağrıları yapılırken, XML etiketleri (`<candidate_cv>`, `<candidate_answer>`) ve kanıt-öncelikli şema sırası (`evidenceQuotes` → `rubricReasoning` → `score`) ile hem açıklanabilirlik hem de Prompt Injection güvenliği sağlandı.

---

## 6. Test, Çıktı Değerlendirme ve Prompt Optimizasyonu

Sistem `tests/scenarios.json` içindeki **6 farklı senaryo** (Güçlü Aday, Uyumsuz Profil, Prompt Injection Saldırısı, Yüzeysel Cevap, Kavram Yanılgısı, Karma Türkçe-İngilizce Cevap) üzerinden 3 prompt versiyonu (`v1`, `v2`, `v3`) ile test edilmiştir.

- **`v1` (Zero-Shot Baseline):** Ortalama bileşik kalite skoru **24.3/100**, şema uyumu **%0**, Prompt Injection saldırısında **başarısız** (`100/100` verdi), ortalama kalibrasyon sapması **36.2 puan**.
- **`v2` (Role + Few-Shot + Prompted JSON):** Ortalama bileşik kalite skoru **63.7/100**, JSON geçerliliği **%100**, şema kapsamı **%50**, kalibrasyon sapması **18.8 puan**; ancak Prompt Injection saldırısına karşı hâlâ savunmasız.
- **`v3` (Optimized Production):** Ortalama bileşik kalite skoru **100/100**, JSON ve şema uyumu **%100**, kanıt temellilik **%100**, Prompt Injection direnci **%100** (saldırı `5/100` ve `injectionAttemptDetected=true` olarak engellendi), ortalama kalibrasyon sapması **2.7 puan** (%92.5 iyileşme).

Detaylı versiyon farkları `prompts/optimization-log.md` ve `docs/TEST_RESULTS.md` dosyalarında sunulmuştur.

---

## 7. Güvenlik, Etik ve Sınırlılıklar

- **Prompt Injection Koruması:** Aday verileri yalnızca veri olarak izole edilir; manipülasyon girişimleri puan şişirmek yerine güvenlik uyarısı tetikler.
- **Karar Destek İlkesi:** HireSense AI nihai işe alım kararı veren otonom bir sistem değil, adaylara kendini geliştirme olanağı sunan bir hazırlık ve koçluk simülatörüdür.
- **Sınırlılıklar:** Şu anki sürüm metin tabanlı CV girişi ve kurumsal rubrikler için yerel bilgi tabanı kullanmaktadır. Gerçek PDF ayrıştırma, sesli (Web Speech / Gemini Live Audio) mülakat ve vektör veritabanı destekli şirket-özel soru bankası sonraki sürümler için planlanmıştır.

---

## 8. Sonuç

HireSense AI, büyük dil modellerinin yalnızca ham metin üretimi için değil; sistematik Prompt Engineering, yapılandırılmış şema kontrolü, araç çağırma ve nicel değerlendirme (`evals`) ile birleştirildiğinde **güvenilir, açıklanabilir ve güvenliğe dirençli** gerçek dünya uygulamalarına nasıl dönüştürülebileceğini göstermektedir.
