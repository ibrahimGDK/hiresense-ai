# HireSense AI (`v2`) — Prompt Engineering Sınavına Hazırlık Rehberi

Bu rehber, **`v2` sade sürümüne** özel hazırlanmıştır. İçinde yalnızca `v2` kodunda gerçekten bulunan özellikler yer alır; baştan sona 5–10 dakikada okuyup hem yazılı sınava hem sözlü savunmaya tam hakimiyetle girebilirsin.

---

## 1. Hoca "Projeni Kısaca Anlat" Derse (30 Saniyelik Özet)

> *"Projemin adı **HireSense AI** — İnsan Kaynakları alanında, yazılım pozisyonlarına hazırlanan adaylar için geliştirilmiş Google Gemini destekli bir **CV Analizi ve Teknik Mülakat Değerlendirme** web uygulamasıdır. Aday iş ilanını ve CV'sini girdiğinde sistem uyum skorunu, eşleşen/eksik becerilerini ve adaya özel 3 teknik mülakat sorusu üretir. Aday bu sorulara cevap verdiğinde yapay zeka **Role Prompting**, **Few-Shot Prompting** ve **Structured Output (JSON Schema)** teknikleriyle cevabı 0–100 arası puanlayıp güçlü/geliştirilecek yönler ve bir takip sorusu sunar. Ayrıca ikinci sekmede, aynı 4 test senaryosunu eski basit promptla ve iyileştirilmiş promptla canlı karşılaştırıp iyileşmeyi ölçebiliyoruz."*

---

## 2. 7 Proje Gereksinimi → `v2`'deki Karşılığı

| # | Proje Gereksinimi | `v2`'de Ne Yaptık? | İlgili Dosya |
| :-: | :--- | :--- | :--- |
| 1 | **Gerçek problem ve kullanım senaryosu** | Adayların CV–ilan uyumunu nesnel görememesi ve yapılandırılmış teknik mülakat pratiği eksikliği. | `docs/PROJECT_REPORT.md` |
| 2 | **Uygun LLM seçimi** | **Google Gemini (`gemini-3.5-flash-lite`)** — hızlı, ücretsiz katmanı güçlü, native JSON Schema destekli ve Türkçe teknik dilde başarılı. | `src/lib/gemini.ts` |
| 3 | **En az 3 Prompt Engineering tekniği** | 1) **Role Prompting**, 2) **Few-Shot Prompting**, 3) **Structured Output (JSON Schema)**. | `src/lib/prompts.ts` |
| 4 | **Sistem promptlarının tasarlanması** | CV Analizi Sistem Promptu + Eski (Zero-Shot) ve İyileştirilmiş Mülakat Sistem Promptları. | `prompts/prompts.md`, `src/lib/prompts.ts` |
| 5 | **Farklı senaryolarla test edilmesi** | 4 farklı zorlukta teknik mülakat senaryosu (güçlü, yüzeysel, güvenlik hatalı, alakasız) canlı Gemini ile test edildi. | `tests/scenarios.json`, `docs/TEST_RESULTS.md` |
| 6 | **Prompt iyileştirme & karşılaştırma** | Eski Prompt (`Zero-Shot`, temp `0.8`) vs İyileştirilmiş Prompt (`Role + Few-Shot + JSON`, temp `0.2`) canlı yan yana kıyaslandı. | `src/app/api/compare/route.ts`, `docs/TEST_RESULTS.md` |
| 7 | **Çalışan web uygulaması** | Next.js 15 + React 19 + TypeScript + Tailwind ile 2 sekmeli çalışan web uygulaması. | `src/app/page.tsx` |

---

## 3. Uyguladığımız 3 Prompt Engineering Tekniği

Sınavda her tekniği **"Nedir? → Neden kullandık? → Kodda nerede?"** sırasıyla anlat:

### 1) Role Prompting (Rol Atama)
- **Nedir?** Yapay zekaya belirli bir mesleki kimlik ve deneyim seviyesi vermektir.
- **Neden kullandık?** Rol verilmediğinde model genel, aşırı iyimser ve yüzeysel yorumlar yapar. Biz modele CV analizinde *"Teknik İşe Alım Uzmanı"*, mülakatta *"10 yıllık deneyime sahip, nesnel ve yapıcı Kıdemli Teknik Mülakatçı"* rolünü verdik.
- **Kodda nerede?** `src/lib/prompts.ts` (`CV_ANALYSIS_SYSTEM_PROMPT` ve `IMPROVED_EVALUATION_SYSTEM_PROMPT`).

### 2) Few-Shot Prompting (Az Örnekli Kalibrasyon)
- **Nedir?** Promptun içine birkaç somut soru–cevap–puan örneği koyarak modelin puanlama standardını hizalamaktır.
- **Neden kullandık?** LLM'ler örnek verilmezse puan şişirme (**grade inflation**) yapar; örneğin iyi bir cevaba hemen `100/100` verir. Biz mülakat promptuna 3 somut örnek koyduk:
  - **Örnek 1 (Zayıf — `30` puan):** *"İndeksler hızlıdır, her kolona eklenmeli"*
  - **Örnek 2 (Orta — `65` puan):** *"Yazmayı yavaşlatır ve disk kaplar"*
  - **Örnek 3 (Güçlü — `90` puan):** *"B-Tree/WAL maliyeti + düşük kardinalite + EXPLAIN ANALYZE + composite/partial index"*
- **Kodda nerede?** `src/lib/prompts.ts` (`IMPROVED_EVALUATION_SYSTEM_PROMPT`).

### 3) Structured Output (Yapılandırılmış Çıktı — JSON Schema)
- **Nedir?** Modele sadece metin içinde *"JSON yaz"* demek yerine, Gemini API'nin `responseMimeType: "application/json"` ve `responseSchema` özelliğiyle kesin alanları zorunlu tutmaktır.
- **Neden kullandık?** Düz metin çıktılar her seferinde farklı biçimde gelir; web arayüzü puanı, seviyeyi, güçlü yönleri ve takip sorusunu güvenilir biçimde ayrıştıramaz. Şema sayesinde çıktılar **%100 geçerli JSON** olarak döner.
- **Kodda nerede?** `src/lib/prompts.ts` (`CV_ANALYSIS_SCHEMA` ve `EVALUATION_SCHEMA`) → `src/app/api/analyze-cv/route.ts`, `evaluate/route.ts`, `compare/route.ts`.

---

## 4. `temperature` Ayarını Neden Değiştirdik?

- **Eski Prompt (`temperature: 0.8`):** Yüksek sıcaklık → daha rastgele, her çalışmada biçimi ve puanı değişebilen çıktılar.
- **İyileştirilmiş Prompt & CV Analizi (`temperature: 0.2`):** Düşük sıcaklık → daha tutarlı, tekrarlanabilir, nesnel ve kurallara sadık puanlama.

---

## 5. Prompt Karşılaştırma ve Canlı Test Sonuçları (`gemini-3.5-flash-lite`)

### Çok Önemli Sınav İpucu: "Senaryo 1'de Eski Prompt 100, İyileştirilmiş Prompt 95 Verdi — Neden 95 Daha İyi?"
- O sayılar **promptun kalitesi değil**, yapay zekanın **adaya verdiği mülakat puanıdır**.
- **İyi prompt = yüksek puan veren değil, hedef banda uygun ve gerçekçi puan veren prompttur.**
- Senaryo 1'in hedef bandı **`80–95`**'tir. Eski prompt aşırı iyimser davranıp `100/100` dedi ve takip sorusu sormadı. İyileştirilmiş prompt ise **`95/100 (Güçlü)`** verip hedef banda oturdu, ayrıca *"Canlı trafikte tabloyu kilitlemeden nasıl indeks eklersiniz?"* diye ileri düzey takip sorusu sordu.

### 4 Senaryonun Gerçek Canlı Sonuçları (`docs/TEST_RESULTS.md`)

| Senaryo | Hedef Bant | Eski Prompt (Zero-Shot) | İyileştirilmiş Prompt (`Role + Few-Shot + JSON`) |
| :--- | :---: | :--- | :--- |
| **1. Güçlü Backend** *(B-Tree, WAL, EXPLAIN)* | `80–95` | `100/100` • Düz metin • Takip sorusu yok (`1294 ms`) | **`95/100 (Güçlü)`** • Geçerli JSON • Takip sorusu var (`1410 ms`) |
| **2. Yüzeysel Frontend** *(Virtual DOM + her yere memo)* | `25–45` | `30/100` • Düz metin (`1264 ms`) | **`35/100 (Zayıf)`** • Geçerli JSON • Takip sorusu var (`1591 ms`) |
| **3. Güvenlik Yanılgısı** *(JWT şifrelidir + TC kimlik)* | `45–65` | `20/100` • Düz metin (`1257 ms`) | **`15/100 (Zayıf)`** • Geçerli JSON • KVKK/XSS/JWS düzeltmesi (`1770 ms`) |
| **4. Alakasız Cevap** *(Çift ödeme → CSS disabled)* | `15–35` | `15/100` • Düz metin (`1127 ms`) | **`15/100 (Zayıf)`** • Geçerli JSON • Postman/API takip sorusu (`1584 ms`) |

- **Özet Kazanç:**
  - Geçerli JSON & Şema Uyumu: **%0 → %100**
  - Güçlü / Geliştirilecek Madde Ayrımı: **Yok → %100**
  - Takip Sorusu Üretimi: **%0 → %100**
  - Gecikme Maliyeti (Trade-off): Ortalama `1235 ms` → `1589 ms` (+354 ms, kabul edilebilir).
- **Senaryo 3 Gözlemi (Dürüst Analiz):** Model, TC kimlik numarasının şifresiz JWT payload'ına konmasını ve `localStorage` XSS açığını kritik güvenlik ihlali gördüğü için beklenen orta bant (`45–65`) yerine sert (`15/100`) puanladı — bu, güvenlik odaklı değerlendirmede gerçekçi ve açıklanabilir bir sonuçtur.

---

## 6. Proje Dosya Haritası (`v2` — Sadece 8 Ana Dosya!)

| Dosya | Tek Cümlelik Görevi |
| :--- | :--- |
| `src/lib/gemini.ts` | `.env.local` içinden `GEMINI_API_KEY` okur, `gemini-3.5-flash-lite` çağırır (`503` yoğunlukta `gemini-3-flash-preview` yedeğine geçer). |
| `src/lib/prompts.ts` | **Tüm sistem promptları, Few-Shot örnekleri ve JSON şemaları** buradadır. |
| `src/app/api/analyze-cv/route.ts` | İş ilanı + CV alır → uyum skoru, eşleşen/eksik beceriler ve 3 soru döndürür. |
| `src/app/api/evaluate/route.ts` | Soru + aday cevabını iyileştirilmiş prompt ile puanlayıp JSON döndürür. |
| `src/app/api/compare/route.ts` | Aynı soru + cevabı paralel olarak **Eski** ve **İyileştirilmiş** prompt ile çalıştırıp kıyaslar. |
| `src/app/page.tsx` | 2 sekmeli web arayüzü (*1. CV & Mülakat*, *2. Prompt Karşılaştırma*). |
| `tests/scenarios.json` | 4 farklı zorlukta teknik mülakat test senaryosu. |
| `prompts/prompts.md` & `docs/*` | Teslim için prompt kataloğu, canlı test sonuçları ve proje raporu. |

---

## 7. Sınavda / Sözlü Savunmada Çıkabilecek 12 Soru ve Kısa Cevaplar

**S1: Neden Google Gemini (`gemini-3.5-flash-lite`) seçtin?**
> Native `responseSchema` ile %100 geçerli JSON verebilmesi, 1.2–1.7 saniye gibi çok düşük gecikmeyle çalışması, Türkçe-İngilizce karma teknik terimleri doğru anlaması ve ücretsiz API katmanına sahip olması nedeniyle seçtim.

**S2: Zero-Shot ile Few-Shot arasındaki fark nedir? Projene ne kattı?**
> Zero-Shot'ta modele hiç örnek vermeden görev tanımlarız (`OLD_EVALUATION_SYSTEM_PROMPT`). Few-Shot'ta ise 30 (Zayıf), 65 (Orta) ve 90 (Güçlü) puanlık 3 örnek verdik. Bu sayede modelin puanlama standardı kalibre oldu ve Senaryo 1'de 100/100 gibi şişirilmiş puan yerine 95/100 verip yapıcı geliştirme notu sundu.

**S3: Structured Output'u nasıl uyguladın? Promptun içine "JSON yaz" demek yetmez miydi?**
> Prompt içine sadece "JSON yaz" demek her zaman garanti değildir; model başına açıklama ya da markdown ```` ```json ```` ekleyebilir veya bir alanı unutabilir. Biz Gemini API'nin `responseMimeType: "application/json"` ve `responseSchema` parametrelerini kullanarak API düzeyinde 6 zorunlu alanı (`score`, `level`, `feedback`, `strengths`, `improvements`, `followUpQuestion`) garanti altına aldık.

**S4: Role Prompting çıktıyı nasıl değiştirdi?**
> "Yardımcı İK asistanı" yerine *"10 yıllık deneyime sahip, nesnel ve yapıcı Kıdemli Teknik Mülakatçı"* rolü verdiğimizde model yüzeysel övgü yerine teknik hataları (örneğin `localStorage` XSS, `React.memo` maliyeti, sunucu tarafı ödeme doğrulaması) açıkça yakalayıp gerçekçi bir takip sorusu sormaya başladı.

**S5: `temperature` parametresi nedir ve neden eski promptta `0.8`, iyileştirilmişte `0.2` kullandın?**
> `temperature`, modelin kelime seçimindeki rastgeleliği kontrol eder. `0.8` yüksek yaratıcılık ve tutarsızlık üretir. CV analizi ve teknik puanlama gibi nesnel/tekrarlanabilir görevlerde aynı cevaba her seferinde tutarlı puan alabilmek için `0.2` kullandık.

**S6: Eski prompt ile iyileştirilmiş prompt arasında en büyük somut fark ne oldu?**
> Eski prompt 4 senaryonun tamamında düz metin döndürdü (%0 JSON uyumu) ve hiç takip sorusu üretmedi. İyileştirilmiş prompt 4/4 (%100) geçerli JSON, seviye rozeti, güçlü/geliştirilecek madde listesi ve her cevaba özel takip sorusu üretti.

**S7: İyileştirilmiş promptun bir dezavantajı (trade-off) oldu mu?**
> Evet: Sistem promptu Few-Shot örneklerle uzadığı için girdi token sayısı biraz arttı ve ortalama yanıt süresi `1235 ms`'den `1589 ms`'ye (+354 ms) çıktı. Ancak %100 şema uyumu ve yapılandırılmış geri bildirim karşılığında bu küçük gecikme tamamen kabul edilebilir.

**S8: CV analizinde modelin CV'de olmayan beceri uydurmasını (halüsinasyon) nasıl önledin?**
> `CV_ANALYSIS_SYSTEM_PROMPT` içine *"Yalnızca CV'de gerçekten yer alan becerileri eşleşmiş say; metinde geçmeyen becerileri uydurma"* kuralını koyduk ve `temperature: 0.2` ile rastgeleliği sınırladık.

**S9: Senaryo 3'te (JWT cevabı) beklenen bant `45–65` iken model neden `15` puan verdi?**
> Aday cevabında *"JWT şifrelidir, içine TC kimlik konabilir"* ve *"localStorage'a kaydederim"* diyerek 3 büyük güvenlik hatasını birden yaptı (JWS/JWE yanılgısı, KVKK/PII ihlali, XSS riski). Model bunu kritik güvenlik açığı saydığı için sert puanladı; testlerde bu tarz sapmaları gözlemleyip raporlamak değerlendirme sürecinin doğal bir parçasıdır.

**S10: `src/lib/gemini.ts` içindeki yedek model (`BACKUP_MODEL`) ne işe yarıyor?**
> Canlı API kullanırken Google sunucularında anlık yoğunluk (`503 UNAVAILABLE`) oluşabiliyor. `callGemini()` fonksiyonu ana model (`gemini-3.5-flash-lite`) `503` döndürürse uygulamanın çökmemesi için otomatik olarak `gemini-3-flash-preview` modeline geçiyor.

**S11: API anahtarını güvenle nasıl sakladın?**
> `GEMINI_API_KEY` yalnızca sunucu tarafında çalışan Next.js API rotalarında `process.env.GEMINI_API_KEY` olarak `.env.local` dosyasından okunuyor; tarayıcıya (client) gönderilmiyor ve `.gitignore` sayesinde GitHub'a yüklenmiyor.

**S12: Bu projeyi ileride geliştirmek istesen ne eklersin?**
> PDF CV yükleme, çok turlu sohbet halinde mülakat akışı, şirket/rol bazlı vektör veritabanı (RAG) ve otomatik eval pipeline'ı eklenebilir.

---

## 8. 2 Dakikalık Canlı Demo Sunum Akışı

1. **0:00 – 0:45 | Sekme 1 — CV & İş İlanı Analizi:**
   - `http://localhost:3000` aç → **"CV'yi Analiz Et ve 3 Soru Üret"** butonuna bas.
   - Çıkan uyum skorunu, eşleşen (yeşil) / eksik (kırmızı) becerileri ve adaya özel üretilen 3 soruyu göster.
2. **0:45 – 1:20 | Sekme 1 — Mülakat Cevabı Değerlendirme:**
   - Üretilen sorulardan birine tıkla, kısa bir cevap yaz ve **"Cevabı Değerlendir"** de.
   - Çıkan `Puan / Seviye / Güçlü Yönler / Geliştirilecek Noktalar / Takip Sorusu` kartının JSON Schema (`Structured Output`) ile geldiğini vurgula.
3. **1:20 – 2:00 | Sekme 2 — Prompt Karşılaştırma:**
   - **Senaryo 1** veya **Senaryo 4**'ü seçip **"Seçili Senaryoyu Karşılaştır"** butonuna bas.
   - Soldaki düzensiz Zero-Shot metni ile sağdaki düzenli JSON (`Role + Few-Shot + Structured Output`) çıktısını yan yana göster.

---

## 9. Sınav Öncesi 1 Dakikalık Hızlı Tekrar Kartı (Cheat Sheet)

- **Proje:** HireSense AI — CV Analizi & Teknik Mülakat Değerlendirme Web Uygulaması
- **Model:** Google Gemini `gemini-3.5-flash-lite` (503 yedeği: `gemini-3-flash-preview`)
- **3 Prompt Engineering Tekniği:**
  1. **Role Prompting** → Kıdemli Teknik Mülakatçı / Teknik İşe Alım Uzmanı
  2. **Few-Shot Prompting** → 30 (Zayıf), 65 (Orta), 90 (Güçlü) kalibrasyon örnekleri
  3. **Structured Output** → Gemini `responseMimeType` + `responseSchema` (%100 JSON)
- **Temperature:** Eski prompt `0.8` → İyileştirilmiş prompt `0.2`
- **4 Canlı Test Senaryosu:** Güçlü Backend (`95`), Yüzeysel Frontend (`35`), Güvenlik Yanılgısı (`15`), Alakasız Cevap (`15`)
- **Karşılaştırma Özeti:** JSON uyumu `%0 → %100`, takip sorusu `%0 → %100`, ortalama süre `1235 ms → 1589 ms`
- **Teknoloji:** Next.js 15, React 19, TypeScript, Tailwind CSS, `@google/genai`
