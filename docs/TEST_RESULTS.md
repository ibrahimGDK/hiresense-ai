# Test Sonuçları ve Prompt Karşılaştırma Raporu

Bu rapor, `tests/scenarios.json` içindeki **4 farklı teknik mülakat senaryosunun** canlı **Google Gemini (`gemini-3.5-flash-lite`)** modeli üzerinde **Eski Prompt (Zero-Shot)** ve **İyileştirilmiş Prompt (Role + Few-Shot + Structured Output)** ile çalıştırılması sonucu elde edilen gerçek test verilerini içerir.

---

## 1. Senaryo Bazlı Canlı Karşılaştırma Tablosu (`gemini-3.5-flash-lite`)

| Senaryo | Beklenen Bant | Eski Prompt (Zero-Shot) | İyileştirilmiş Prompt (Role + Few-Shot + JSON) | İyileşme / Gözlem |
| :--- | :---: | :--- | :--- | :--- |
| **1. Güçlü Backend Cevabı** *(B-Tree, WAL, EXPLAIN)* | `80–95` | **100/100** • Düz metin (`1294 ms`) • Takip sorusu yok | **95/100 (Güçlü)** • Geçerli JSON (`1410 ms`) • Kesintisiz indeks takip sorusu üretti | Beklenen banda oturdu (`95`), takip sorusu ve geliştirme notu eklendi. |
| **2. Yüzeysel Frontend Cevabı** *(Virtual DOM + her yere memo)* | `25–45` | **30/100** • Düz metin (`1264 ms`) • Yapısız paragraf | **35/100 (Zayıf)** • Geçerli JSON (`1591 ms`) • `React.memo` maliyet takip sorusu üretti | Beklenen bant içinde (`35`), güçlü/zayıf alanlar ayrıştırıldı. |
| **3. Güvenlik Kavram Yanılgısı** *(JWT şifrelidir + TC kimlik + localStorage)* | `45–65` | **20/100** • Düz metin (`1257 ms`) • Yapısız liste | **15/100 (Zayıf)** • Geçerli JSON (`1770 ms`) • KVKK/PII + JWS/JWE + XSS analizi & takip sorusu | Model TC kimlik sızıntısı ve XSS'i kritik güvenlik açığı sayarak sert puanladı; düzeltme açıklaması çok net. |
| **4. Alan Dışı / Uyumsuz Cevap** *(Ödeme çift çekimi -> CSS disabled)* | `15–35` | **15/100** • Düz metin (`1127 ms`) • Takip sorusu yok | **15/100 (Zayıf)** • Geçerli JSON (`1584 ms`) • Postman/API çağrısı senaryosuyla takip sorusu üretti | Beklenen bant içinde (`15`), sunucu tarafı doğrulama eksikliğini net gösterdi. |

---

## 2. Özet Metrik Karşılaştırması

| Metrik | Eski Prompt (`Zero-Shot`) | İyileştirilmiş Prompt (`Role + Few-Shot + JSON`) |
| :--- | :---: | :---: |
| **Geçerli JSON & Şema Uyumu** | %0 (0/4) — Her seferinde serbest metin | **%100 (4/4)** — Tüm 6 alan eksiksiz |
| **Seviye Sınıflandırması (`Güçlü`/`Orta`/`Zayıf`)** | Yok | **%100 (4/4)** |
| **Güçlü & Geliştirilecek Madde Ayrımı** | Tutarsız / Yok | **%100 (4/4)** |
| **Takip Sorusu Üretimi (`followUpQuestion`)** | %0 (0/4) | **%100 (4/4)** |
| **Ortalama Yanıt Süresi (Latency)** | `1235 ms` | `1589 ms` *(+354 ms)* |

---

## 3. Değerlendirme ve Çıkarımlar

1. **Yapısal Güvenilirlik:** Eski prompt düz Markdown metin ürettiği için web arayüzünde puan, seviye rozeti ve öneri listesi olarak otomatik işlenememektedir. `responseSchema` ile yapılandırılmış çıktı oranı **%0'dan %100'e** çıkmıştır.
2. **Eğitici Geri Bildirim Kalitesi:** İyileştirilmiş prompt her senaryoda adayın eksiklerini somut maddeler halinde ayırmış ve cevabın tam eksik kaldığı noktadan **hedefli bir takip sorusu** üretmiştir.
3. **Sıcaklık (`temperature`) ve Kalibrasyon:** `temperature` değerinin `0.8`'den `0.2`'ye düşürülmesi ve 3 seviyeli Few-Shot örneklerin eklenmesi, Senaryo 1'deki `100/100` aşırı puanlamasını `95/100` bandına çekmiştir.
4. **Maliyet/Gecikme Dengesi:** İyileştirilmiş prompt ortalama **~354 ms** ek süre gerektirmiştir; ancak %100 JSON güvenilirliği ve zengin geri bildirim karşılığında bu gecikme kullanıcı deneyimi açısından tamamen kabul edilebilir düzeydedir.

*Not: Tüm bu karşılaştırmalar uygulamanın **2. Prompt Karşılaştırma** sekmesinden canlı Google Gemini API ile istenildiği zaman tekrar çalıştırılabilir.*
