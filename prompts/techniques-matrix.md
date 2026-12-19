# Uygulanan Prompt Engineering Teknikleri Matrisi

Proje yönergesi **en az 3 farklı Prompt Engineering tekniği** gerektirmektedir. **HireSense AI** içerisinde birbirini tamamlayan **6 ileri düzey teknik** aktif olarak kodlanmış ve doğrulanmıştır:

| # | Prompt Engineering Tekniği | Uygulandığı Modül / Dosya | Çözdüğü Gerçek Problem |
| :-: | :--- | :--- | :--- |
| 1 | **Role Prompting & Persona Engineering** | `src/lib/prompts/interview.ts` (`INTERVIEW_PERSONAS`) | Tekdüze chatbot yanıtları yerine 4 farklı mühendislik lideri profiliyle gerçekçi takip sorusu ve ton uyumu sağlar. |
| 2 | **Prompt Chaining (3 Aşamalı Zincir)** | `src/app/api/analyze-cv/route.ts`, `src/lib/prompts/cv-chain.ts` | Tek büyük promptta oluşan dikkat dağılması ve halüsinasyonu önler: `İlan Ayrıştırma` → `Kanıtlı Boşluk Analizi` → `Kişisel Soru Planı`. |
| 3 | **Structured Output (Native JSON Schema)** | `src/lib/prompts/cv-chain.ts`, `report.ts`, `lab-versions.ts` | Gemini `@google/genai` `responseSchema` ile %100 parse edilebilir, tip güvenli UI bileşen verisi garantiler. |
| 4 | **Few-Shot Prompting (Skor Kalibrasyonu)** | `src/lib/prompts/interview.ts`, `src/lib/prompts/cv-chain.ts`, `lab-versions.ts` | LLM'lerin tüm cevaplara 70–90 verme eğilimini (grade inflation) zayıf/orta/güçlü referans örneklerle kalibre eder. |
| 5 | **Grounded Rubric Retrieval (Mini-RAG)** | `src/lib/knowledge/rubrics.ts` (`retrieveGroundedRubricContext`) | Seçilen rol ve kıdeme özel kurumsal yetkinlik matrisi ile kırmızı bayrakları dinamik olarak sistem bağlamına enjekte eder. |
| 6 | **Tool Calling (Function Calling) + Anti-Injection Guardrails** | `src/app/api/interview/route.ts` (`INTERVIEW_TOOL_DECLARATIONS`) | Mülakat sırasında konuşmayı bozmadan arka planda canlı skor kartı (`record_answer_evaluation`), kontrollü ipucu (`provide_structured_hint`) ve kapanış (`conclude_interview`) çağırır; XML sınırlandırma ile prompt injection'ı engeller. |

> Ayrıca **Evidence-First Chain-of-Thought (CoT)** sıralaması (`evidenceQuotes` → `rubricReasoning` → `score`) hem CV boşluk analizinde hem de Prompt Lab `v3` sürümünde tüm puanlama kararlarını açıklanabilir kılar.
