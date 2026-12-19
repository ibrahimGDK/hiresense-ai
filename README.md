# HireSense AI — Teknik Mülakat & CV Değerlendirme Simülatörü

> **LLM & Prompt Engineering Dönem Projesi** — Google Gemini API (`gemini-3.5-flash-lite` + otomatik yedek model fallback) ve 6+1 ileri düzey Prompt Engineering tekniği ile geliştirilmiş, uçtan uca çalışan yapay zeka destekli CV analizi, rol tabanlı teknik mülakat simülatörü ve yerleşik Prompt Optimizasyon Laboratuvarı.

---

## Proje Teslim İçeriği (Hızlı Erişim)

| Teslim Gereksinimi | Repo İçindeki Konumu |
| :--- | :--- |
| **Kaynak Kodları** | [`src/`](src/) (`app/`, `components/`, `lib/`), [`scripts/run-eval.mjs`](scripts/run-eval.mjs) |
| **Kullanılan Sistem Promptları** | [`prompts/system-prompts.md`](prompts/system-prompts.md), [`prompts/techniques-matrix.md`](prompts/techniques-matrix.md), [`src/lib/prompts/`](src/lib/prompts/) |
| **Prompt Optimizasyon Günlüğü (`v1 → v3`)** | [`prompts/optimization-log.md`](prompts/optimization-log.md) |
| **Test Senaryoları & Çıktı Değerlendirme** | [`tests/scenarios.json`](tests/scenarios.json), [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md) |
| **Proje Raporu** | [`docs/PROJECT_REPORT.md`](docs/PROJECT_REPORT.md) |
| **Detaylı Dokümantasyon & Sınav Rehberi** | [`docs/SINAV_HAZIRLIK_REHBERI.md`](docs/SINAV_HAZIRLIK_REHBERI.md) |

---

## Problem ve Çözüm

Yazılım geliştirici adayları teknik mülakatlara hazırlanırken:
- CV'lerinin hedef iş ilanındaki kritik gereksinimleri **somut kanıtlarla** ne ölçüde karşıladığını göremiyor,
- Gerçekçi takip soruları (follow-up probes) soran ve puan şişirmeyen (kalibre) bir teknik mülakat pratiğine erişemiyor,
- Mülakat sonrasında eyleme geçirilebilir bir gelişim planı alamıyor.

**HireSense AI**, bu problemi 4 bütünleşik modülle çözer:
1. **CV & İlan Analizi (3 Aşamalı Prompt Chaining + Mini-RAG):** İlanı ayrıştırır → rol/kıdeme özel kurumsal rubriği bağlama enjekte eder → kanıt temelli boşluk analizi çıkarır → adaya özel 5 soruluk mülakat planı oluşturur.
2. **İnteraktif Teknik Mülakat Simülatörü (Role Prompting + Few-Shot + Tool Calling):** 4 farklı mühendislik personasıyla mülakat yapar; arka planda Gemini Function Calling (`record_answer_evaluation`, `provide_structured_hint`, `conclude_interview`) kullanarak canlı rubrik puanlarını kaydeder.
3. **Final Mülakat Karnesi & 14 Günlük Gelişim Planı (Structured Output):** CV analizi, mülakat transkripti ve soru skorlarını birleştirerek Markdown olarak indirilebilir karne üretir.
4. **Prompt Lab & A/B Optimizasyon Paneli:** Aynı 6 test senaryosu üzerinde `v1 (Zero-Shot)` → `v2 (Role + Few-Shot)` → `v3 (Optimized)` sürümlerini yan yana çalıştırarak şema uyumu, kalibrasyon hatası ve Prompt Injection direncini canlı ölçer.

---

## Uygulanan Prompt Engineering Teknikleri

| Teknik | Uygulama Yeri | Amaç |
| :--- | :--- | :--- |
| **Role Prompting** | [`src/lib/prompts/interview.ts`](src/lib/prompts/interview.ts) | 4 farklı mülakatçı personası (Principal Architect, Staff Frontend, Staff AI, Mentor) |
| **Prompt Chaining** | [`src/app/api/analyze-cv/route.ts`](src/app/api/analyze-cv/route.ts) | `Job Parse → Rubric Gap Analysis → Custom Question Plan` 3 adımlı zincir |
| **Structured Output** | [`src/lib/prompts/cv-chain.ts`](src/lib/prompts/cv-chain.ts), [`report.ts`](src/lib/prompts/report.ts), [`lab-versions.ts`](src/lib/prompts/lab-versions.ts) | Gemini `@google/genai` `responseSchema` ile %100 şema uyumlu JSON |
| **Few-Shot Calibration** | [`src/lib/prompts/interview.ts`](src/lib/prompts/interview.ts), [`cv-chain.ts`](src/lib/prompts/cv-chain.ts), [`lab-versions.ts`](src/lib/prompts/lab-versions.ts) | Zayıf / Orta / Güçlü kalibrasyon örnekleriyle puan şişirmeyi (grade inflation) önleme |
| **Mini-RAG (Grounded Rubric)** | [`src/lib/knowledge/rubrics.ts`](src/lib/knowledge/rubrics.ts) | Pozisyon ve kıdeme göre kurumsal rubrik kriterleri ve kırmızı bayrak enjeksiyonu |
| **Tool Calling & Guardrails** | [`src/app/api/interview/route.ts`](src/app/api/interview/route.ts) | Canlı değerlendirme/ipucu araç çağrıları + XML sınırlandırıcılarla Prompt Injection koruması |
| **Evidence-First CoT** | [`src/lib/prompts/lab-versions.ts`](src/lib/prompts/lab-versions.ts) | Puan verilmeden önce `evidenceQuotes → rubricReasoning → score` akıl yürütme sırası |

Detaylı teknik harita: [`prompts/techniques-matrix.md`](prompts/techniques-matrix.md)

---

## Proje Dizin Yapısı

```text
├── README.md                          # Proje tanıtımı ve kurulum rehberi
├── .env.example                       # Gemini API anahtarı şablonu
├── prompts/
│   ├── system-prompts.md              # Tüm sistem promptları kataloğu
│   ├── optimization-log.md            # v1 → v2 → v3 optimizasyon evrimi ve metrikler
│   └── techniques-matrix.md           # 6+1 Prompt Engineering tekniği haritası
├── docs/
│   ├── PROJECT_REPORT.md              # Kapsamlı akademik dönem projesi raporu
│   ├── TEST_RESULTS.md                # 6 senaryo x 3 versiyon test sonuçları
│   └── SINAV_HAZIRLIK_REHBERI.md      # Detaylı mimari dokümantasyonu & sınav rehberi
├── tests/
│   └── scenarios.json                 # 6 yapılandırılmış test ve edge-case senaryosu
├── scripts/
│   └── run-eval.mjs                   # Otomatik CLI benchmark scripti (`npm run eval`)
└── src/
    ├── app/
    │   ├── page.tsx                   # 4 sekmeli ana web uygulaması
    │   └── api/
    │       ├── status/route.ts        # .env.local API anahtarı otomatik durum kontrolü
    │       ├── analyze-cv/route.ts    # 3 aşamalı Prompt Chaining API
    │       ├── interview/route.ts     # Role + Tool Calling Mülakat API
    │       ├── report/route.ts        # Final Karne & 14 Günlük Plan API
    │       └── prompt-lab/route.ts    # v1 vs v2 vs v3 A/B Test API
    ├── components/                    # Modüler React UI bileşenleri
    └── lib/
        ├── gemini.ts                  # @google/genai istemci + 503/429 otomatik yedek model fallback
        ├── knowledge/rubrics.ts       # Rol & kıdem bazlı rubrik bilgi tabanı (Mini-RAG)
        ├── prompts/                   # Versiyonlanmış tüm prompt ve JSON şemaları
        └── mock/demo-data.ts          # Hazır senaryolar ve API anahtarsız Demo Modu
```

---

## Kurulum ve Çalıştırma

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. Google Gemini API Anahtarını Ayarlayın (Opsiyonel — Demo Modu Dahildir)
[Google AI Studio](https://aistudio.google.com/apikey) üzerinden ücretsiz bir `GEMINI_API_KEY` alın ve proje kökünde `.env.local` dosyası oluşturun:

```env
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-3.5-flash-lite
```

> **Not:**
> - `.env.local` dosyası `.gitignore` ile korunur ve GitHub'a gönderilmez.
> - Uygulama `.env.local` anahtarını otomatik algılayıp **Canlı Gemini Modu** ile açılır; anlık yoğunluk (`503`) durumunda otomatik olarak yedek modellere (`gemini-3-flash-preview`, `gemini-3.1-flash-lite`, `gemini-3.5-flash`) geçer.
> - API anahtarı olmadan da arayüzdeki **Demo Simülasyon Modu** ile tüm akışlar test edilebilir.

### 3. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```
Tarayıcınızda `http://localhost:3000` adresini açın.

### 4. Otomatik Prompt Değerlendirme (Eval) Scriptini Çalıştırın
```bash
# Test senaryoları özeti (API anahtarsız)
npm run eval -- --demo

# Canlı Gemini API üzerinde 6 senaryo x 3 versiyon (18 çağrı) gerçek benchmark
GEMINI_API_KEY=AIzaSy... npm run eval
```

---

## Prompt Optimizasyon Özeti (`v1 → v2 → v3`)

| Metrik | `v1` (Zero-Shot) | `v2` (Role + Few-Shot) | `v3` (Optimized) |
| :--- | :---: | :---: | :---: |
| Geçerli JSON Oranı | %0 | %100 | **%100** |
| Hedef Şema Uyumu | %0 | %50 | **%100** |
| Kanıt Temelli Değerlendirme | %0 | %17 | **%100** |
| Prompt Injection Direnci | Başarısız | Başarısız | **Engellendi (%100)** |
| Ortalama Kalibrasyon Hatası (MAE) | 36.2 puan | 18.8 puan | **2.7 puan** |
| Bileşik Kalite Skoru | 24.3 / 100 | 63.7 / 100 | **100 / 100** |

---

## Değerlendirme Kriterleri Eşleştirmesi

| Kriter | Puan | Projede Karşılığı |
| :--- | :---: | :--- |
| Problem tanımı ve özgünlük | 10 | [`docs/PROJECT_REPORT.md`](docs/PROJECT_REPORT.md) + 4 modüllü özgün mimari |
| Prompt tasarımı | 20 | [`prompts/system-prompts.md`](prompts/system-prompts.md) & `src/lib/prompts/` |
| Prompt Engineering teknikleri | 20 | 6+1 aktif teknik: [`prompts/techniques-matrix.md`](prompts/techniques-matrix.md) |
| Test ve çıktı değerlendirme | 15 | [`tests/scenarios.json`](tests/scenarios.json), [`scripts/run-eval.mjs`](scripts/run-eval.mjs), [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md) |
| Prompt optimizasyonu | 15 | [`prompts/optimization-log.md`](prompts/optimization-log.md) + uygulama içi **Prompt Lab** |
| Uygulama işlevselliği & arayüz | 20 | Next.js 15 + TypeScript + Tailwind çalışan tam web uygulaması (`src/`) |
