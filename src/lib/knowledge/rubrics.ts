import { RoleTrack, SeniorityLevel } from "@/lib/types";

export interface RubricCriterion {
  id: string;
  name: string;
  weight: number;
  juniorExpectation: string;
  midExpectation: string;
  seniorExpectation: string;
  redFlags: string[];
}

export interface RoleRubric {
  track: RoleTrack;
  title: string;
  description: string;
  coreTechnologies: string[];
  criteria: RubricCriterion[];
}

export const ROLE_RUBRICS: Record<RoleTrack, RoleRubric> = {
  backend: {
    track: "backend",
    title: "Backend Yazılım Mühendisliği Değerlendirme Rubriği",
    description:
      "API tasarımı, veritabanı modelleme, eşzamanlılık, güvenlik ve gözlemlenebilirlik odaklı teknik değerlendirme matrisi.",
    coreTechnologies: [
      "Node.js / TypeScript",
      "Python / Go / Java",
      "PostgreSQL / Redis",
      "REST / GraphQL / gRPC",
      "Docker / CI-CD",
      "Authentication / RBAC",
    ],
    criteria: [
      {
        id: "api-design",
        name: "API & Sistem Tasarımı",
        weight: 25,
        juniorExpectation:
          "REST temel ilkeleri, HTTP durum kodları, temel CRUD endpoint tasarımı ve hata yönetimi.",
        midExpectation:
          "Idempotency, pagination, rate limiting, versioning ve katmanlı mimari ayrımı.",
        seniorExpectation:
          "Dağıtık sistem trade-off'ları, event-driven mimari, circuit breaker, yüksek erişilebilirlik.",
        redFlags: [
          "HTTP GET ile state değiştiren tasarım savunması",
          "Hata yönetimi veya doğrulama katmanı olmadan doğrudan DB yazımı",
        ],
      },
      {
        id: "database-performance",
        name: "Veritabanı Modelleme & Performans",
        weight: 25,
        juniorExpectation:
          "İlişkisel tablolar, primary/foreign key, temel JOIN ve index kavramı.",
        midExpectation:
          "B-Tree vs Hash index trade-off, N+1 sorgu problemi çözümü, transaction isolation seviyeleri, Redis caching.",
        seniorExpectation:
          "Query execution plan analizi, partitioning/sharding, read-replica tutarlılığı ve write-heavy optimizasyon.",
        redFlags: [
          "Her kolona index eklemenin her zaman performansı artıracağını iddia etmek",
          "ACID veya transaction kavramını açıklayamamak",
        ],
      },
      {
        id: "security-reliability",
        name: "Güvenlik & Güvenilirlik",
        weight: 25,
        juniorExpectation:
          "SQL Injection koruması (parameterized queries), şifre hashleme (bcrypt/argon2), temel JWT mantığı.",
        midExpectation:
          "Access/Refresh token rotasyonu, RBAC, girdi doğrulama, secret yönetimi ve yapılandırılmış loglama.",
        seniorExpectation:
          "Threat modeling, zero-trust servis iletişimi, SLO/SLI takibi, distributed tracing ve incident yönetimi.",
        redFlags: [
          "Şifreleri düz metin veya salt'sız MD5 ile saklamayı önermek",
          "JWT'nin şifreli olduğunu (imzalı yerine) sanmak",
        ],
      },
      {
        id: "testing-devops",
        name: "Test Edilebilirlik & Operasyon",
        weight: 25,
        juniorExpectation:
          "Unit test yazma alışkanlığı, Git akışı ve temel Docker container mantığı.",
        midExpectation:
          "Integration test stratejisi, CI/CD pipeline, migration yönetimi ve environment ayrımı.",
        seniorExpectation:
          "Zero-downtime deployment, canary/blue-green stratejisi, kapasite planlama ve maliyet optimizasyonu.",
        redFlags: [
          "Test yazmaya gerek olmadığını sadece manuel testin yeterli olduğunu savunmak",
        ],
      },
    ],
  },
  frontend: {
    track: "frontend",
    title: "Frontend Yazılım Mühendisliği Değerlendirme Rubriği",
    description:
      "Modern React/Next.js mimarisi, durum yönetimi, tarayıcı performansı, erişilebilirlik ve TypeScript hakimiyeti.",
    coreTechnologies: [
      "React / Next.js",
      "TypeScript",
      "HTML5 / CSS3 / Tailwind",
      "State Management",
      "Web Performance / Core Web Vitals",
      "Testing (Vitest / Playwright)",
    ],
    criteria: [
      {
        id: "react-architecture",
        name: "Bileşen Mimarisi & Render Yaşam Döngüsü",
        weight: 30,
        juniorExpectation:
          "Props/state farkı, temel hook'lar (useState, useEffect), kontrollü formlar ve key kullanımı.",
        midExpectation:
          "Render maliyet analizi, memoization trade-off'ları, custom hook soyutlaması, Server vs Client Component ayrımı.",
        seniorExpectation:
          "Tasarım sistemi mimarisi, micro-frontend veya büyük ölçekli state mimarisi, concurrent rendering anlayışı.",
        redFlags: [
          "Virtual DOM'un her zaman gerçek DOM'dan hızlı olduğunu mutlak gerçek gibi sunmak",
          "useEffect bağımlılık dizisini rastgele boş bırakmak",
        ],
      },
      {
        id: "typescript-quality",
        name: "TypeScript & Kod Güvenliği",
        weight: 20,
        juniorExpectation:
          "Interface/type tanımları, union tipler ve `any` kullanımından kaçınma.",
        midExpectation:
          "Generics, discriminated unions, API yanıt doğrulama ve strict null safety.",
        seniorExpectation:
          "Tip seviyesi soyutlamalar, monorepo tip paylaşımı ve tasarım zamanı kontrat güvenliği.",
        redFlags: ["Her hata durumunda `as any` kullanarak derleyiciyi susturmak"],
      },
      {
        id: "web-performance",
        name: "Web Performansı & Ağ Optimizasyonu",
        weight: 25,
        juniorExpectation:
          "Görsel optimizasyonu, lazy loading ve gereksiz API çağrılarından kaçınma.",
        midExpectation:
          "LCP/CLS/INP metrikleri, code splitting, caching (SWR/React Query), bundle analizi.",
        seniorExpectation:
          "Critical rendering path optimizasyonu, hydration maliyeti azaltma, streaming SSR ve RUM gözlemlenebilirliği.",
        redFlags: [
          "Performans ölçmeden (profiler/Lighthouse kullanmadan) ezbere optimizasyon önermek",
        ],
      },
      {
        id: "a11y-ux",
        name: "Erişilebilirlik (a11y) & Kullanıcı Deneyimi",
        weight: 25,
        juniorExpectation:
          "Semantik HTML etiketleri, responsive tasarım ve temel klavye navigasyonu.",
        midExpectation:
          "ARIA rolleri, odak yönetimi (focus trap), kontrast ve hata durumları tasarımı.",
        seniorExpectation:
          "WCAG AA uyumlu bileşen kütüphanesi standartları ve otomatik erişilebilirlik testleri.",
        redFlags: ["Tıklanabilir her eleman için `<div>` kullanıp semantik HTML'i yok saymak"],
      },
    ],
  },
  fullstack: {
    track: "fullstack",
    title: "Full-Stack Yazılım Mühendisliği Değerlendirme Rubriği",
    description:
      "Uçtan uca ürün geliştirme, frontend-backend kontrat tasarımı, veri akışı ve canlıya alma yetkinliği.",
    coreTechnologies: [
      "TypeScript",
      "Next.js / React",
      "Node.js / Express / FastAPI",
      "PostgreSQL / Prisma",
      "Auth & Security",
      "Docker / Cloud Deploy",
    ],
    criteria: [
      {
        id: "end-to-end-architecture",
        name: "Uçtan Uca Veri Akışı & Kontratlar",
        weight: 30,
        juniorExpectation:
          "Frontend'den backend API'ye istek atma, JSON işleme ve veritabanına kaydetme.",
        midExpectation:
          "Paylaşılan şema/tip güvenliği, optimistic UI, hata kurtarma ve kimlik doğrulama akışları.",
        seniorExpectation:
          "Sistem sınırlarını doğru çizme, caching katmanları, ölçeklenebilir veri senkronizasyonu.",
        redFlags: [
          "Sadece frontend validasyonu yapıp backend doğrulamasını atlamak",
        ],
      },
      {
        id: "data-and-api",
        name: "Veri Modelleme & Backend Kalitesi",
        weight: 25,
        juniorExpectation: "Temel ORM kullanımı ve CRUD işlemleri.",
        midExpectation:
          "İlişkisel şema tasarımı, migration stratejisi, sorgu optimizasyonu ve güvenli auth.",
        seniorExpectation:
          "Yüksek trafikli veri modelleme, arka plan iş kuyrukları (queues) ve veri tutarlılığı.",
        redFlags: ["API anahtarlarını client bundle içine gömmek"],
      },
      {
        id: "ui-craft",
        name: "Arayüz Kalitesi & Durum Yönetimi",
        weight: 25,
        juniorExpectation: "Temiz bileşen ayrımı, loading/error state'leri.",
        midExpectation:
          "Server state vs client state ayrımı, responsive ve erişilebilir etkileşimler.",
        seniorExpectation:
          "Karmaşık iş akışlarında modüler frontend mimarisi ve performans bütçesi.",
        redFlags: ["Yükleme ve hata durumlarını kullanıcıya göstermemek"],
      },
      {
        id: "delivery-ownership",
        name: "Ürün Sahipliği & Yayın Süreci",
        weight: 20,
        juniorExpectation: "Git PR kültürü, env değişkenleri yönetimi.",
        midExpectation:
          "CI/CD, otomatik testler, loglama ve canlı hata takibi.",
        seniorExpectation:
          "Mimari karar belgeleri (ADR), teknik borç yönetimi ve gözlemlenebilirlik.",
        redFlags: [".env dosyasını veya gizli anahtarları repoya commit etmek"],
      },
    ],
  },
  "ai-ml": {
    track: "ai-ml",
    title: "AI / LLM Mühendisliği Değerlendirme Rubriği",
    description:
      "Büyük dil modelleri, Prompt Engineering, RAG mimarisi, değerlendirme (evals) ve güvenlik bariyerleri.",
    coreTechnologies: [
      "Python / TypeScript",
      "LLM APIs (Gemini / OpenAI)",
      "RAG & Vector Databases",
      "Prompt Engineering & Evals",
      "Tool Calling / Agents",
      "Guardrails & Latency Optimization",
    ],
    criteria: [
      {
        id: "prompt-and-llm",
        name: "Prompt Engineering & Model Kontrolü",
        weight: 30,
        juniorExpectation:
          "System/user prompt ayrımı, few-shot örnekler ve yapılandırılmış JSON çıktısı alma.",
        midExpectation:
          "Prompt chaining, rubric/CoT kalibrasyonu, temperature/sampling kontrolü ve model seçimi trade-off'ları.",
        seniorExpectation:
          "Sistematik prompt versiyonlama, maliyet-gecikme-kalite optimizasyonu ve karmaşık agent akışları.",
        redFlags: [
          "LLM çıktısını her zaman %100 doğru varsayıp doğrulama/şema kontrolü koymamak",
        ],
      },
      {
        id: "rag-grounding",
        name: "RAG & Halüsinasyon Azaltma",
        weight: 25,
        juniorExpectation:
          "Embedding, chunking ve vektör aramanın temel işleyişini bilmek.",
        midExpectation:
          "Chunk boyutu/overlap ayarları, hybrid search, reranking ve kaynak atıfı (citation) zorunluluğu.",
        seniorExpectation:
          "Retrieval vs Generation hata ayrıştırması, metadata filtreleme ve yüksek hacimli indeks mimarisi.",
        redFlags: ["Tüm dokümanı rastgele bölüp retrieval kalitesini hiç ölçmemek"],
      },
      {
        id: "evals-observability",
        name: "Değerlendirme (Evals) & Test",
        weight: 25,
        juniorExpectation:
          "Farklı test senaryoları ile çıktıları manuel kıyaslama.",
        midExpectation:
          "Golden dataset oluşturma, deterministik metrikler + LLM-as-a-Judge kullanımı ve A/B karşılaştırma.",
        seniorExpectation:
          "CI içi otomatik regresyon eval pipeline'ı, drift takibi ve insan geri bildirimi döngüsü.",
        redFlags: [
          "Sadece tek bir 'vibe check' örneğiyle promptun üretime hazır olduğunu savunmak",
        ],
      },
      {
        id: "ai-safety-security",
        name: "AI Güvenliği & Prompt Injection Direnci",
        weight: 20,
        juniorExpectation:
          "Prompt injection kavramını bilme ve hassas veri paylaşmama.",
        midExpectation:
          "Veri-talimat sınırlandırması (delimiters), çıktı şema kısıtları ve tool yetki sınırlandırması.",
        seniorExpectation:
          "Çok katmanlı guardrail mimarisi, PII maskeleme ve adversarial red-teaming.",
        redFlags: [
          "Kullanıcı girdisini doğrudan sistem talimatıyla karıştırıp yetkisiz araç çalıştırmaya izin vermek",
        ],
      },
    ],
  },
};

/**
 * Grounded Retrieval (Mini-RAG):
 * Kullanıcının seçtiği rol, seviye ve iş ilanı/CV metnine göre ilgili rubrik kriterlerini
 * ve seviye beklentilerini dinamik olarak seçip prompt bağlamına hazırlar.
 */
export function retrieveGroundedRubricContext(
  track: RoleTrack,
  seniority: SeniorityLevel,
  extraText = ""
): {
  rubric: RoleRubric;
  formattedContext: string;
  matchedCriteriaCount: number;
} {
  const rubric = ROLE_RUBRICS[track] ?? ROLE_RUBRICS.backend;
  const lowered = extraText.toLowerCase();

  const scoredCriteria = rubric.criteria
    .map((c) => {
      const keywords = `${c.name} ${c.juniorExpectation} ${c.midExpectation} ${c.seniorExpectation}`
        .toLowerCase()
        .split(/[\s,/()-]+/)
        .filter((w) => w.length > 3);
      const hits = keywords.reduce(
        (acc, kw) => (lowered.includes(kw) ? acc + 1 : acc),
        0
      );
      return { criterion: c, relevanceScore: hits };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);

  const expectationKey =
    seniority === "junior"
      ? "juniorExpectation"
      : seniority === "senior"
        ? "seniorExpectation"
        : "midExpectation";

  const lines = [
    `[RUBRİK BAĞLAMI — ${rubric.title} | Hedef Seviye: ${seniority.toUpperCase()}]`,
    `Temel Teknolojiler: ${rubric.coreTechnologies.join(", ")}`,
    `Değerlendirme Kriterleri:`,
    ...scoredCriteria.map(
      ({ criterion }, idx) =>
        `${idx + 1}. ${criterion.name} (Ağırlık: %${criterion.weight})\n` +
        `   - Beklenen Seviye (${seniority}): ${criterion[expectationKey]}\n` +
        `   - Kırmızı Bayraklar (Puan Kırma Sebepleri): ${criterion.redFlags.join(" | ")}`
    ),
  ];

  return {
    rubric,
    formattedContext: lines.join("\n"),
    matchedCriteriaCount: scoredCriteria.length,
  };
}
