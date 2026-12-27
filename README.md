# HireSense AI — Teknik Mülakat & CV Değerlendirme Uygulaması

**Grup Üyeleri:** İbrahim Ercan Gedik (`1306220062`) • Esma Hacıhasanoğlu (`1306230007`)

Google Gemini API (`gemini-3.5-flash-lite`) ve temel Prompt Engineering teknikleri (**Role Prompting**, **Few-Shot Prompting**, **Structured Output**) kullanılarak geliştirilmiş, yapay zeka destekli CV analizi ve teknik mülakat değerlendirme web uygulamasıdır.

---

## Proje Teslim Dosyaları

| İçerik | Konum |
| :--- | :--- |
| **Kaynak Kodları** | [`src/`](src/) (`app/page.tsx`, `app/api/*`, `lib/gemini.ts`, `lib/prompts.ts`) |
| **Kullanılan Sistem Promptları** | [`prompts/prompts.md`](prompts/prompts.md) ve [`src/lib/prompts.ts`](src/lib/prompts.ts) |
| **Test Senaryoları ve Sonuçları** | [`tests/scenarios.json`](tests/scenarios.json) ve [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md) |
| **Proje Raporu** | [`docs/PROJECT_REPORT.md`](docs/PROJECT_REPORT.md) |

---

## Özellikler

1. **CV & İş İlanı Uyum Analizi (`/api/analyze-cv`):** İş ilanı ile CV metnini karşılaştırır; 0–100 uyum skoru, eşleşen/eksik beceriler ve adaya özel 3 teknik mülakat sorusu üretir.
2. **Mülakat Cevabı Değerlendirme (`/api/evaluate`):** Adayın cevabını 0–100 arasında puanlar, seviye (`Güçlü` / `Orta` / `Zayıf`), güçlü yönler, geliştirilecek noktalar ve bir takip sorusu üretir.
3. **Eski vs İyileştirilmiş Prompt Karşılaştırması (`/api/compare`):** 5 hazır test senaryosu üzerinde *Zero-Shot (eski)* ile *Role + Few-Shot + Structured Output (iyileştirilmiş)* çıktılarını canlı olarak yan yana karşılaştırır.

---

## Kullanılan Prompt Engineering Teknikleri

- **Role Prompting:** Kıdemli Teknik Mülakatçı ve Teknik İşe Alım Uzmanı rolleri.
- **Few-Shot Prompting:** 30 (Zayıf), 65 (Orta) ve 90 (Güçlü) puanlık 3 kalibrasyon örneği.
- **Structured Output (JSON Schema):** Gemini `responseMimeType` + `responseSchema` ile %100 geçerli JSON çıktısı.

---

## Kurulum ve Çalıştırma

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. Google Gemini API Anahtarını Ekleyin
Proje kökünde `.env.local` dosyası oluşturun ([Google AI Studio](https://aistudio.google.com/apikey) üzerinden ücretsiz anahtar alabilirsiniz):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Uygulamayı Başlatın
```bash
npm run dev
```
Tarayıcıda `http://localhost:3000` adresini açın.

---

## Proje Yapısı

```text
├── README.md
├── .env.example
├── prompts/
│   └── prompts.md              # Tüm sistem promptları ve teknik açıklamaları
├── docs/
│   ├── PROJECT_REPORT.md       # Dönem projesi raporu
│   └── TEST_RESULTS.md         # 5 mülakat + 2 CV canlı Gemini test & karşılaştırma sonuçları
├── tests/
│   └── scenarios.json          # 5 farklı seviyede teknik mülakat test senaryosu
└── src/
    ├── lib/
    │   ├── gemini.ts           # Google Gemini API istemcisi
    │   └── prompts.ts          # Tüm sistem promptları, Few-Shot örnekleri ve JSON şemaları
    └── app/
        ├── page.tsx            # 2 sekmeli web arayüzü
        └── api/
            ├── analyze-cv/route.ts
            ├── evaluate/route.ts
            └── compare/route.ts
```
