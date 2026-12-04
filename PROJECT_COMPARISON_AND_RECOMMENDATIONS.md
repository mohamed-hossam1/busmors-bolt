# مقارنة وتحليل شامل بين مشروع BusMora النموذجي (Prototype) والمشروع الأساسي (Final Requirements)

> **نطاق التقرير:** مراجعة هندسية ومنتجية مقارنة بين:
> 1. **المشروع الحالي (Prototype):** [`busmors-bolt`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/package.json) — تطبيق Next.js 16 متكامل متصل بـ Supabase وVercel AI SDK وComposio.
> 2. **المشروع الأساسي (Final Project Specs):** [`busmora-docs`](file:///home/mohamed/Mohamed/busmora/busmora-docs/README.md) — المرجع التوثيقي الرسمي (PRD v2.0، المعمارية، التصميم، خطط التنفيذ، Domain Model، وقرارات الاستراتيجية).
>
> **منهجية التحليل:** تم فحص الملفات الفعلية والكود المصدري ومخططات SQL في المشروع الأول، ومقارنتها بملفات المتطلبات والتصميم والتنفيذ في المشروع الثاني (مع الإشارة الصريحة لأي تضارب داخلي داخل التوثيق أو أي جداول غير مفعّلة في الكود). المشروع الأساسي (`busmora-docs`) هو **المرجع الرئيسي**، والـ Prototype يُعامل كمصدر للأفكار العملية والتحسينات والتجارب الميدانية.

---

## 1. Overview of Both Projects

### 1.1 نظرة عامة مقارنة

| البُعد | المشروع الحالي (Prototype — `busmors-bolt`) | المشروع الأساسي (Final Project — `busmora-docs`) |
|---|---|---|
| **الهدف الفعلي** | نموذج عملي متكامل (Working MVP/Beta Prototype) لاختبار تدفق المنتج بسرعة وإطلاقه لمستخدمين تجريبيين عبر أكواد دعوة (Beta Promo). | منصة إنتاجية (Production Platform) قابلة للتوسع وبأمان مؤسسي: "النظام التشغيلي الأول للتسويق للمنشآت الصغيرة والمتوسطة في منطقة MENA". |
| **الحالة الحالية** | كود شغّال فعليًا (Next.js App + Supabase Migrations + AI Agents + UI)، مرّ بمرحلة تحول كبيرة في `20261125` لإعادة بناء الموظف التسويقي (`Employee v2`). | توثيق مرجعي شامل ([`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md)، [`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md)، [`BACKEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/BACKEND-TECHNICAL-DESIGN.md)، [`FRONTEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/FRONTEND-TECHNICAL-DESIGN.md)) مع هيكل أولي لـ 4 مستودعات (`busmora-web`, `busmora-api`, `busmora-ai`, `busmora-docs`). |
| **التكديس التقني (Tech Stack)** | Monolith: Next.js 16.4.6 + React 19 + Tailwind CSS 3.4 + Supabase (Auth/Postgres/RLS/RPC) + Vercel AI SDK `ai` v6 + `@composio/core` + `reactflow` + `recharts` + `qrcode` ([`package.json`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/package.json)). | Multi-repo / 4 Deployables: Next.js 14+ CSR (`busmora-web`) + NestJS 10+ & Drizzle ORM (`busmora-api`) + Temporal Cloud (`workers-workflows`) + Python FastAPI / LangGraph / LiteLLM / Scrapling / Playwright (`busmora-ai`) + PostgreSQL 16 + Qdrant + Redis + Cloud KMS + S3 + Langfuse. |
| **نموذج الوكلاء الذكيين (AI Agents)** | تسلسل حواري داخل طلب HTTP واحد: `Orchestrator` ← `Director` ← (`Research` أو `Content`) + `marketing-analyst` معطّل برمجيًا، باستخدام 27 ملف `SKILL.md` محملة تدريجيًا. | رسم بياني دائم عبر Temporal + LangGraph: `Orchestrator` يوجّه المهام غير المتزامنة بحد أقصى **مهمتين جاريتين** (`limit 2`) وطابور FIFO، مع Qdrant RAG، وميزانية بحث قابلة للتمديد بموافقة المالك (`awaiting_budget_approval`). |
| **ملاحظات حرجة من الفحص** | 1) يحتوي مخططات SQL لجداول وميزات وُجدت في عقود المرحلة الثانية ثم أُهملت أو لم تُبنَ في الواجهة (`analysis_imports`, `media_assets`, `question_research_links`).<br>2) الهجرة [`20261125000000_drop_legacy_employee_agent.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261125000000_drop_legacy_employee_agent.sql) حذفت نظام الـ Tasks الدائمة والطوابير بالكامل لصالح محادثة فورية. | يحتوي تضاربًا داخليًا موثقًا في التواريخ بين [`core/prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) / [`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md) (بتاريخ 30 أكتوبر 2026: النشر عبر Meta Graph API واجتياز App Review AC-30) وبين [`planning/11-execution-contract.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/11-execution-contract.md) (بتاريخ 15 نوفمبر 2026: استبدال Meta API بـ **Scrapling + Playwright** باستخدام جلسات متصفح مشفرة مملوكة للعميل). |

---

## 2. Architecture Comparison

### 2.1 مقارنة المعمارية الكلية

| الجانب المعماري | Prototype (`busmors-bolt`) | Final Project (`busmora-docs`) | التقييم والتوجيه |
|---|---|---|---|
| **الهيكل العام للتطبيق** | **Next.js Full-Stack Monolith:** واجهة React + API Route Handlers + Server Actions تتصل مباشرة بـ Supabase عبر RLS و`SECURITY DEFINER` RPCs ([`src/server/auth.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/auth.ts), [`src/app/api/employee/chat/route.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/app/api/employee/chat/route.ts)). | **4 Deployables / 8 Process Roles (Platform-Centred B1 + Amendment A1):**<br>- `web` (Next.js CSR)<br>- `api-http` & `api-activities` (NestJS — **الكاتب الوحيد لـ PostgreSQL**)<br>- `workers-workflows` & `workers-publish` (Temporal + Playwright/MCP)<br>- `ai-http`, `ai-agent`, `ai-crawl` (Python FastAPI + LangGraph + Scrapling). راجع [`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md#L1-L260) و[`BACKEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/BACKEND-TECHNICAL-DESIGN.md). | معمارية `busmora-docs` هي الأنسب للإنتاج؛ لأن تشغيل الوكلاء والزحف والنشر داخل طلب HTTP واحد في Next.js غير مستدام عند إغلاق المتصفح أو انتهاء المهلة. |
| **تنفيذ المهام الطويلة والبقاء حية** | طلب HTTP متدفق `SSE ReadableStream` بمهلة `maxDuration = 300` ثانية في [`src/app/api/employee/chat/route.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/app/api/employee/chat/route.ts#L1-L150). إذا أُغلق المتصفح أو انقطع الطلب يتوقف التنفيذ ولا يُستكمل. | **Temporal Cloud Durable Execution** + حارس تنفيذ (`Execution Guard`) ومهام مستقلة تتجاوز إغلاق المتصفح أو إعادة تشغيل الخادم (NFR-05، FR-23، [`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md)). | **المشروع الأساسي أفضل جذريًا.** لا يجوز نقل نمط الـ Prototype الحالي (`300s HTTP stream`) إلى الإنتاج، ويجب الالتزام بـ Temporal + Event Replay. |
| **طبقة البيانات والكتابة** | تعدد المسارات: Client Supabase (بـ RLS)، Server Supabase، و`createAdminClient` (Service Role) عبر 45+ ملف Migration. | **Sole DB Writer:** `busmora-api` (NestJS + Drizzle ORM + `AsyncLocalStorage` UoW) هو الكاتب الوحيد؛ لا يوجد اتصال DB مباشر من المتصفح ولا من Python `busmora-ai` (إلا Qdrant، والكتابة تمر عبر `api-activities` أو callbacks موقّعة). | **المشروع الأساسي أفضل** من ناحية الأمان وقابلية الصيانة ومنع تسرب منطق الأعمال بين العميل والخادم. |
| **بنية الـ AI والوكلاء** | Vercel AI SDK (`generateText` / `streamText`) + `agent-runtime.ts` + `orchestrator.ts` + `director.ts` + `research.ts` + `content.ts` + 27 ملف `SKILL.md` ([`tool-registry.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/tool-registry.ts)). | **Python LangGraph + LiteLLM + Langfuse:** وكيل محادثة (`ai-http`) ووكيل مهام (`ai-agent`) + ذاكرة دلالية Qdrant + ضغط سياق تلقائي (`Compaction`) + خط تحكّم وثائق فقط (`D-20`) للتقييم (`Control vs Treatment`). | دمج: **اعتماد بنية Python LangGraph + Qdrant من الأساسي، مع استعارة نظام المهارات الـ `SKILL.md` والتوجيه الطبقي (Orchestrator/Director/Specialists) من الـ Prototype.** |
| **الزحف (Web Crawling)** | Node.js: JSON-LD + الجلب المباشر أو Jina Reader + استخلاص حتمي/ذكاء اصطناعي ([`src/server/crawl.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/crawl.ts)). | `ai-crawl` يستخدم **Scrapling** (مكتبة Python متقدمة لتخطي الحماية والتكيف مع تغير DOM) مع تتبع التغطية (`CrawlCoverage`). | **المشروع الأساسي أفضل** باستخدام Scrapling على خادم Python، مع الاستفادة من منطق استخلاص JSON-LD وبناء مسودات البداية السريعة في [`src/server/crawl.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/crawl.ts). |
| **تشفير الأسرار والتكاملات** | RPC `save_ai_key` و`app_secrets` بتشفير على مستوى قاعدة البيانات (pgcrypto) وتخزين مفاتيح Composio على الخادم. | **Cloud KMS Envelope Encryption + S3 + Zero Token Exposure:** لا تمر الرموز للمتصفح أو LLM أبدًا، والتغليف بمفاتيح KMS (NFR-01، ADR-020). | **المشروع الأساسي أفضل** (معايير أمان أعلى وتجنب تخزين مفاتيح العميل المفتوحة بدون KMS). |
| **المراقبة والتشغيل الإداري (Ops & Admin)** | لوحة تحكم ويب متكاملة داخل التطبيق (`/admin/traces`, `/admin/promos`) وجداول `admin_traces` و`admin_trace_events` داخل PostgreSQL ([`src/server/admin/traces.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/admin/traces.ts)). | **CLI Operators + Langfuse (BTD-ADR-16 / K-06):** "لا توجد واجهة Admin HTTP داخل التطبيق؛ المراقبة في Langfuse، وإدارة التشغيل عبر `main.cli.ts`". | استعارة فكرة تتبع الأخطاء والـ Beta Promos، لكن بقرار منضبط: إبقاء تتبع AI في **Langfuse** (لا تكرار في Postgres)، وتقييم بناء Admin UI خفيف معزول فقط لعمليات الـ Promo/Support إن دعت الحاجة. |

---

## 3. Feature-by-Feature Comparison

> تم تغطية كل Feature موجودة في أحد المشروعين أو كليهما مع الإجابة المنهجية عن **الأسئلة الستة المطلوبة**.

### جدول ملخص سريع للميزات المشتركة والمتباينة

| # | الـ Feature | في Prototype (`busmors-bolt`) | في Final Project (`busmora-docs`) | الحالة / التطابق |
|---|---|---|---|---|
| 1 | الهوية والدخول والتحقق (Auth & Invite/OAuth) | Invite-Only Promo + هاتف مصري إلزامي + Email بدون Verification Link + Google مخفي افتراضيًا | Email Verification Link + Google OIDC + Account Linking صريح بدون Gate برومو | **معدّلة جذريًا** |
| 2 | الزحف المبدئي وبناء الملف (Onboarding & Crawl) | 3 خطوات + JSON-LD/Jina + اعتماد تلقائي أو مراجعة (`onboarding_state`) + Prefill إقليمي | 3 خطوات إلزامية + Scrapling + مراجعة واعتماد مجمّع + فشل واضح لا يحجب الإدخال اليدوي (FR-01–07) | **متقاربة مع اختلاف المحرك** |
| 3 | دماغ العمل (Business Brain & Graph & Export/Delete) | CRUD + Graph بـ `reactflow` + Proposals + بحث نصي، **بدون Vector Search أو تصدير أو حذف عميق** | مصدر حقيقة واحد + PostgreSQL + Qdrant Vector + تصدير JSON/CSV/MD + حذف غير متزامن مع سجل منع الاستعادة (FR-08–14) | **ناقصة في Prototype** |
| 4 | الموظف التسويقي والوكلاء (AI Employee & Orchestration) | Orchestrator + Director + Research/Content داخل Request واحد + Canvas + ClarificationCard | Orchestrator غير متزامن (Temporal) + بحد أقصى **2 مهام جارية** + Queue + Extension للبحث + Compaction (FR-15–29) | **أُعيد تصميمها (تراجعت المتانة في Prototype)** |
| 5 | المخرجات وتاريخ الإصدارات (Deliverables & Versioning) | جدول `deliverables` + `deliverable_versions` + 6 أنواع + قفل التحرير + `stale_reason` + طباعة/نسخ | Deliverable + Versions + ربط بـ Brain refs & Provenance + تنزيل Markdown/HTML/PDF + كشف تقادم عند تغير Brain (FR-24, AC-08) | **متطابقة بدرجة عالية** |
| 6 | الاعتماد والنشر على فيسبوك (Calendar & Publishing) | تقويم شهر/أسبوع + جدولة مباشرة على Facebook عبر **Composio** (15د–29 يوم) — نصوص فقط، بلا ReviewSession ولا List View | تقويم شهر/أسبوع/قائمة + مسارات PostVersion/Approval + **Temporal PostReleaseWorkflow** + صور (صورة واحدة) + تضارب بين Meta API وPlaywright/Scrapling | **معدّلة ومليئة بالفجوات الحرجة** |
| 7 | خارطة الطريق الاستراتيجية (Roadmap & Discovery & Reviews) | Discovery أسئلة ثابتة/هدف + AI Prefill + Ask-Director سطري + Check-in ومقارنة Learning Log (عكس قرار PRD بإيقاف المراجعة الدورية) | Adaptive Discovery + "Research this" بفتح محادثة/مهمة مع زر **Use in Roadmap** + **لا مراجعات دورية** (FR-47 Retired) + خطوات تنفيذية بمواثقة Owner | **الـ Prototype تراجع عن FR-52 وأحيا FR-47** |
| 8 | تحليل ملفات CSV / Excel وتقارير الأداء | **الجداول موجودة في SQL فقط (`analysis_imports`, `metric_observations`) بدون أي كود UI/API** | تحليل فوري (One-off CSV/.xlsx، بدون مزامنة آلية) لصياغة تشخيص ومقترحات مرتبطة بالبيانات (FR-38–40, AC-14, AC-25) | **مفقودة عمليًا في Prototype** |
| 9 | تعدد اللغات والتوطين (UI / Conversation / Register) | عربي/إنجليزي في UI وبعض الإعدادات، لكن شاشة Settings تعرض تغيير لغة الواجهة فقط ولا تعرض Register المحتوى | 3 إعدادات مستقلة: لغة الواجهة (`ui_language`) + لغة المحادثة (`conversation_language`) + درجة المحتوى (`content_register`: فصحى/مصرية/إنجليزية/ثنائية) (FR-44) | **مطبّقة في DB Prototype وغير مكتملة في UI** |
| 10 | الإشعارات وسجل المراجعة (Notifications & Audit Log) | NotificationCenter بسيط في الهيدر يفتقد Deep Links و`read-all` حقيقي + Audit log مرتبط بموافقة/نشر البوستات | مركز إشعارات سياقي مرتبط بالأحداث الحية (مهمة اكتملت/نشر فشل/تمديد ميزانية) مع Deep Links و`read_all` + Audit كامل | **بدائية في Prototype** |
| 11 | لوحة تحكم المشرف والتتبع + أكواد بيتا (Admin Traces & Promos) | `/admin/traces` + `/admin/promos` + QR + CSV + حصة 6 مهام ثقيلة + قفل هاتف مصري | **غير موجودة في التوثيق النهائي** (يعتمد الأساسي على Langfuse + CLI `main.cli.ts` + فواتير المرحلة 4) | **جديدة كليًا في Prototype** |
| 12 | تقارير إعلانات ميتا (Meta Ads Reporting MVP) | صفحة `/ads` + Composio `metaads` لقراءة الحملات/المصروفات (مخبأة خلف `META_ADS_PROVIDER`) | **مؤجلة صراحة إلى Phase 5 (`P5-01`, `AC-58`)** وممنوعة من الظهور في MVP لتعظيم التركيز | **جديدة ومخالفة لنطاق MVP** |
| 13 | مفاتيح AI المملوكة للعميل وبوابة التوجيه (BYO AI Keys) | Settings تسمح للمستخدم بإدخال مفتاح OpenAI/Groq/Anthropic/Google/OpenRouter/Custom مشفرًا | **مرفوضة/غير مقررة للمستخدمين:** المنصة تدير النماذج عبر LiteLLM وحسابها التجاري وتفرض حدود الخطط (NFR-08، Phase 4) | **جديدة في Prototype (مفيدة للتجربة، خطرة تجاريًا في الإنتاج)** |

---

### التحليل التفصيلي للميزات (الإجابة عن الأسئلة الستة لكل Feature)

#### Feature 1: التسجيل والدخول والتحقق من الحساب (Authentication, Beta Gate & OAuth)
- **ما هي وظيفة الـ Feature؟** تسجيل حساب جديد، تسجيل الدخول، التحقق من الهوية، وتأمين الوصول لمساحة العمل.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/app/api/auth/signup/route.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/app/api/auth/signup/route.ts#L1-L91) و[`src/screens/auth/SignUp.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/auth/SignUp.tsx#L1-L100) و[`src/lib/authFlags.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/lib/authFlags.ts#L1-L7): بوابة البيتا مفعلة افتراضيًا (`isBetaInviteOnly()` يعيد `true` إلا إذا كان `NEXT_PUBLIC_BETA_INVITE_ONLY=false`).
  - يتطلب التسجيل: البريد + كلمة المرور + **رقم هاتف مُطبّع بصيغة E.164 (يفترض مصر إذا بدأ بـ 01 أو بدون كود)** عبر `normalizePhone` + **كود برومو فردي الاستخدام (`BUSM-XXXX-XXXX`)**.
  - الخادم ينشئ المستخدم عبر Supabase Admin API بوضع `email_confirm: true` (تجاوز رابط تأكيد البريد الإلكتروني!)، ثم يستهلك الكود ذريًا via RPC `redeem_promo_code_for_user` مانحًا حصة مهام ثقيلة (مثل 6).
  - زر Google OAuth مخفي افتراضيًا (`isGoogleAuthEnabled()` = `false`)، وإذا فُعل يتطلب لاحقًا استكمال بوابة كود الدعوة عبر `/invite` ما لم يكن لديه `workspace_access`.
  - يوجّه [`SignIn.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/auth/SignIn.tsx#L34-L66) المشرفين تلقائيًا إلى `/admin/promos` عبر استدعاء `/api/admin/me`.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-50, AC-31, AC-32**) و[`BACKEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/BACKEND-TECHNICAL-DESIGN.md):
    - تسجيل البريد الإلكتروني **يجب** أن يرسل **رابط تحقق بالبريد (Email Verification Link)** ولا يمنح وصولًا كاملًا إلا بعد التأكيد (مع مسار إعادة إرسال وانتهاء صلاحية).
    - **Google OIDC** مفعّل كخيار أصيل بجانب البريد الإلكتروني.
    - إذا سجّل مستخدم بالبريد نفسه لاحقًا عبر Google (أو العكس)، يفرض النظام **ربط حسابات صريح وآمن (Explicit Account Linking)** بعد إثبات ملكية البريد لمنع الاستيلاء الصامت على الحسابات.
    - لا يوجد اشتراط كود دعوة أو رقم هاتف في Phase 1–2؛ حدود الباقات والدفع تأتي في **Phase 4 (`P4-01`, `P4-02`)** عبر Paymob/Stripe.
- **ما الاختلاف بين الطريقتين؟**
  - الـ Prototype استبدل التحقق بالبريد وGoogle Auth بنظام "دعوات بيتا + رقم هاتف + كود برومو" وإقرار البريد كـ Confirmed فورًا، بينما المشروع الأساسي يفرض Email Verification + Google OIDC + Safe Account Linking كمتطلب أمان وجودة (`AC-31`, `AC-32`).
- **ما الأفضل ولماذا؟**
  - **أمانيًا ومنتجيًا للإطلاق العام: المشروع الأساسي أفضل** (تجاوز تأكيد البريد يسمح بتسجيل أي بريد وهمي أو بريد شخص آخر، وتعطيل Google OIDC يرفع الاحتكاك عند التسجيل).
  - **لكن تكتيكيًا لإطلاق Closed Beta في السوق المصري:** فكرة **كود البرومو + منع إساءة الاستخدام بالهاتف** في Prototype ممتازة كطبقة "Beta Access" اختيارية.
- **ما التعديل المطلوب؟**
  - تطبيق تدفق المشروع الأساسي بالكامل في `busmora-api` و`busmora-web` (Email Verification Link + Google OIDC + Explicit Account Linking وفق `FR-50`)، مع **إضافة آلية Promo/Invite اختيارية قابلة للتبديل بـ Feature Flag** في مرحلة الإطلاق التجريبي المغلق فقط دون إلغاء تحقق البريد.

---

#### Feature 2: تهيئة النشاط والزحف المبدئي (Onboarding & Business Discovery Crawl)
- **ما هي وظيفة الـ Feature؟** نقل صاحب المنشأة من حساب فارغ إلى Brain منظّم عبر إدخال رابط موقعه (أو بياناته يدويًا)، تشغيل زحف آلي، ثم مراجعة الحقائق المستخلصة.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/screens/Onboarding.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/Onboarding.tsx#L1-L300)، [`src/features/onboarding/BusinessForm.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/onboarding/BusinessForm.tsx#L1-L38)، و[`src/server/crawl.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/crawl.ts#L1-L250):
  - شاشة 3 خطوات (`awaiting_url` ← `crawling` ← `review_pending` ← `complete`) قابلة للتخطي والانتقال للإدخال اليدوي (`BusinessForm` يأخذ اسم النشاط، الوصف، القطاع، الجمهور، والدولة).
  - عند إدخال URL، يستدعي الخادم `/api/crawl`: يفحص JSON-LD عبر `fetchSiteJsonLd` ثم يجلب المحتوى عبر Jina Reader (`r.jina.ai`) أو HTTP مباشر، ويحفظ صفحات حتى حد أقصى في `crawl_pages`، ويستخلص مسودات (`crawl_proposals`) قد تُعتمد تلقائيًا أو تعرض في شاشة المراجعة (`review_pending`) حسب مسارات `20261119080000_crawl_auto_approve.sql`.
  - يلتقط الإعدادات الإقليمية (الدولة/العملة/المنطقة الزمنية/السوق المستهدف).
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-01–FR-07, AC-01, AC-02, AC-29, AC-34**) و[`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md):
  - التدفق الإلزامي للخطوة 1: إدخال URL + اسم/قطاع/بلد + توثيق الحقائق.
  - يتم الزحف عبر عامل مخصص **`ai-crawl` في Python باستخدام Scrapling** ضمن Temporal Workflow مع تتبع تغطية الصفحات (`CrawlCoverage`: `pagesDiscovered`, `pagesRead`, `blockedPages`, `failureReason`).
  - أي حقيقة مستخلصة تدخل بحالة مسودة/مقترح (`Candidate`) ولا تدخل Brain كحقيقة معتمدة إلا بموافقة صريحة من المالك (`Approve All` أو انتقائي)، ويجب معالجة فشل الزحف (حظر Cloudflare/Anti-bot) برسالة صريحة وبديل فوري لإدخال/لصق النصوص يدويًا بدون كسر المسار (`AC-29`).
- **ما الاختلاف بين الطريقتين؟**
  1. محرك الزحف: Node.js + Jina في Prototype vs Python **Scrapling + Temporal** في الأساسي.
  2. اعتماد الحقائق: Prototype أضاف في Migration `20261119080000` اعتمادًا تلقائيًا (`crawl_auto_approve`) لتسريع البداية، بينما الأساسي يمنع تعديل Brain بدون موافقة المالك الصريحة (`FR-10`, `AC-03`) حتى لا تتلوث الذاكرة بافتراضات خاطئة.
  3. في الأساسي يتزامن الزحف مع فهرسة المتجهات في **Qdrant** ومصدر المرجع `source_refs` بشكل صارم.
- **ما الأفضل ولماذا؟**
  - **المشروع الأساسي أفضل** في المحرك (Scrapling أقدر على التعامل مع مواقع المتاجر في MENA المحمية وأدق في المتابعة غير المتزامنة عبر Temporal) وفي مبدأ **عدم التعديل التلقائي للـ Brain**.
  - **ميزة جيدة في Prototype:** استخلاص **`JSON-LD` (`schema.org`)** من [`src/server/crawl.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/crawl.ts) وإدارة التهيئة السريعة للعملة والسوق (`country`, `currency`, `timezone`).
- **ما التعديل المطلوب؟**
  - بناء `ai-crawl` بـ Scrapling + Temporal كما في التوثيق، ودمج استخلاص `JSON-LD` المهيكَل داخله لرفع دقة التقاط المنتجات والأسعار، مع **إلغاء الاعتماد التلقائي (Auto-approve)** والإبقاء على مراجعة المالك بضغطة `Approve Selected / Approve All`.

---

#### Feature 3: دماغ العمل والتمثيل المرئي وحوكمة البيانات (Business Brain, Graph, Export & Deep Delete)
- **ما هي وظيفة الـ Feature؟** قاعدة المعرفة المركزية للنشاط التجاري التي تحتوي على الحقائق المعتمدة (`Brand`, `Product`, `Audience`, `Competitor`, `Offer`, `Goal`, `Rule`, `Channel`, `Asset`)، مع تمثيلها بصريًا وحوكمتها.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/screens/BrainPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/BrainPage.tsx#L1-L300) و[`src/components/brain/BrainGraph.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/brain/BrainGraph.tsx#L1-L120) و[`src/server/employee/brain-store.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/brain-store.ts#L1-L100):
  - يعرض تبويب **Cards / List** وتبويب **Interactive Graph** مبني على `reactflow` (عقد + روابط `brain_edges`) مع إضافة/تعديل/أرشفة (Soft Delete) فورية أو عبر `brain_proposals`.
  - قراءة الـ AI للـ Brain في `brain-store.ts` هي استعلام SQL مباشر من `brain_nodes` بحد أقصى `200–500` سجل وتصفية بالكلمات أو التصنيف.
  - يدعم تبويب مقترحات معلقة (`brain_proposals` + `decide_brain_proposal` RPC).
  - **النواقص الفعلية بعد الفحص:** لا يوجد بحث دلالي (`Vector Search`)، لا يوجد زر تصدير بيانات Brain الكاملة (`JSON/CSV/Markdown`)، ولا يوجد سجل منع الاستعادة عند الحذف (`Deletion Suppression`) أو `brain_procedural_rules` المتعلمة تلقائيًا من تعديلات العميل.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-08–FR-14, AC-03, AC-15, NFR-09**)، [`domain/model.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/domain/model.md)، و[`strategy/decision-registry.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/strategy/decision-registry.md) (**D-20, D-22, D-23, D-43**):
  - يتكون Brain من: الحقائق الهيكلية في PostgreSQL + فهرسة متجهة في **Qdrant** لاسترجاع السياق الذكي دون حشو كامل القاعدة في كل برومبت.
  - **قواعد الإجراءات (Procedural Rules — D-43):** عندما يطلب الـ Owner تعديل أسلوب أو صيغة منشور أو يتكرر تعديل معين، يقترح النظام حفظ قاعدة دائمة في `brain_procedural_rules` (مثل "لا نستخدم إيموجي في البوستات الرسمية").
  - **التصدير والحذف العميق (FR-13, NFR-09, AC-15):** تصدير فوري لصورة كاملة من Brain والمخرجات (`JSON / CSV / Markdown`)، وحذف غير متزامن عميق يمحو العقدة من Postgres + Qdrant + السياقات المشتقة خلال SLA محدد ويحتفظ بـ Tombstone/Suppression Ledger يمنع الزاحف أو المحادثات القديمة من إعادة استيراد الحقيقة المحذوفة إلا بأمر صريح جديد.
- **ما الاختلاف بين الطريقتين؟**
  - الـ Prototype يقرأ كل العقد (حتى 500 سجل) في ذاكرة النص بدون متجهات (لا يصمد مع توسع الحساب والملفات)، ويمارس الحذف كـ `status = 'retired'` مباشر، ويفتقد Export وProcedural Rules وSuppression Ledger.
- **ما الأفضل ولماذا؟**
  - **المشروع الأساسي أفضل** في المعمارية والاسترجاع والحوكمة (`Qdrant` + `Export` + `Suppression Ledger` + `Procedural Rules`).
  - **ميزة تستحق النقل من Prototype:** الرسم التفاعلي بالـ **`reactflow` + `brain_edges`** في [`BrainGraph.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/brain/BrainGraph.tsx) يقدّم تجربة بصرية ملموسة تربط الجمهور بالمنتج والمنافس والهدف.
- **ما التعديل المطلوب؟**
  - تنفيذ منظومة Brain من `busmora-docs` (Postgres + Qdrant Sync + Export + Async Deep Delete + Suppression + Procedural Rules)، مع نقل واجهة **Graph View (`reactflow`)** فوق `brain_edges` كأحد منظوري العرض في `busmora-web`.

---

#### Feature 4: الموظف التسويقي بالذكاء الاصطناعي والوكلاء (AI Marketing Employee, Agents & Execution)
- **ما هي وظيفة الـ Feature؟** واجهة المحادثة التنفيذية التي يطلب فيها صاحب العمل مهام تسويقية (بحث، تحليل منافسين، كتابة محتوى، خطة نشر) فيقوم الذكاء الاصطناعي بالتنفيذ وطلب الإيضاحات وإخراج Deliverables أو مقترحات Brain.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/server/employee/agent-runtime.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agent-runtime.ts#L1-L300)، [`orchestrator.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agents/orchestrator.ts#L1-L450)، [`director.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agents/director.ts#L1-L350)، [`tool-registry.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/tool-registry.ts#L1-L221)، [`src/app/api/employee/chat/route.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/app/api/employee/chat/route.ts#L1-L300)، و[`src/screens/EmployeePage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/EmployeePage.tsx#L1-L250):
  - **حُذف نظام المهام الدائمة السابق** في الهجرة [`20261125000000_drop_legacy_employee_agent.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261125000000_drop_legacy_employee_agent.sql) (حذف جدول `tasks`, `task_steps`, `task_inputs`, `agent_events`, `enqueue_task`).
  - النظام الحالي (Employee v2) يعمل بنمط **Conversation-only Synchronous Streaming** بحد أقصى `300s`:
    - `Orchestrator` يقرّر: رد مباشر أو سؤال توضيحي عبر بطاقة `ClarificationCard` تفاعلية خطوة بخطوة ([`ClarificationCard.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/ClarificationCard.tsx#L1-L100)) أو تفويض إلى `Director`.
    - `Director` يقسّم المهمة بين وكيل `research` (للبحث عبر Tavily/Serper/Jina) ووكيل `content` (لصياغة المحتوى)، ويُنشئ مخرجات (`deliverables`) أو مسودات منشورات (`planned_posts`) أو مقترحات Brain.
    - **نقطة كود حاسمة:** في [`director.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agents/director.ts#L320)، استدعاء `marketing-analyst` يرجع فورًا `status: 'unavailable'` ("Specialist marketing-analyst is not enabled yet") رغم وجود 7 ملفات `SKILL.md` له!
    - الميزانية في [`src/config/agent-budgets.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/config/agent-budgets.ts#L1-L17) ثابتة (`maxLlmCalls: 50`, `maxToolCalls: 100`, `maxWallTimeMs: 10 * 60 * 1000`)؛ عند النفاد يُرجع `partial` ولا يوجد طلب تمديد من المالك.
    - توجد `AgentCanvas` جانبية ([`AgentCanvas.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/AgentCanvas.tsx#L1-L160)) تعرض مراحل التفكير والأدوات والمصادر والمسودات الحية.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-15–FR-29, AC-04–AC-10, AC-41, NFR-05**) و[`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md):
  - **الرد السريع vs المهام الدائمة (Amendment A1):** المحادثات الخفيفة تمر في `ai-http`؛ أي طلب بحث/إنشاء محتوى عميق يتحول إلى **Task دائم على Temporal** يستمر حتى لو أغلق المالك المتصفح، مع استرداد الأحداث (`SSE + Last-Event-ID Replay`).
  - **قيد التوازي الصارم (FR-16, AC-41):** بحد أقصى **مهمتين نشطتين في وقت واحد** لكل مساحة عمل عبر كل المحادثات (`limit = 2`)، وما يزيد يدخل **طابور FIFO** ويُسمح بإلغائه/ترتيبه.
  - **تمديد الميزانية بموافقة المالك (FR-27, AC-09):** إذا اقترب البحث من نفاد الخطوات، تتوقف المهمة بحالة `awaiting_budget_approval` وتسأل المالك عبر الواجهة هل يمدد الميزانية أم ينهي بالنتائج الحالية.
  - **اختبار الكفاءة (Evaluation Strategy — D-20):** يجب توفر مسار تحكم (`Control`) من المستندات فقط بدون Brain مقابل (`Treatment`) لقياس القيمة المضافة للـ Brain.
- **ما الاختلاف بين الطريقتين؟**
  - الـ Prototype تخلّى عن متانة المهام الطويلة (Durable Tasks) والطابور (Queue) وتمديد الميزانية، وركّز على تحسين **القدرات الإدراكية وتدفق الوكلاء (`Orchestrator -> Director -> Research/Content` + `SKILL.md` + `ClarificationCard` + `AgentCanvas`)**.
- **ما الأفضل ولماذا؟**
  - **البنية التشغيلية للمشروع الأساسي (Temporal + Queue Limit 2 + Budget Extension + Replay) إلزامية لا غنى عنها**؛ لأن المهام البحثية متعددة الخطوات تسقط حتمًا إذا ارتبطت بـ HTTP Stream لمدة 5 دقائق.
  - **أما تصميم الوكلاء وتجربة التفاعل في Prototype فممتازة جدًا** خصوصًا: (1) `ClarificationCard` التدرجية مع خيار "لست متأكدًا"، (2) حصر التخصصات بالـ `SKILL.md` المحملة عند الطلب (`read_skill`)، (3) لوحة `AgentCanvas` الحية.
- **ما التعديل المطلوب؟**
  - الحفاظ على **Temporal + Queue Limit 2 + `awaiting_budget_approval` + Event Replay** من `busmora-docs`.
  - دمج هيكلة **Orchestrator → Director → Specialists (`research`, `content`, وتفعيل `marketing-analyst` فعليًا للتحليل)**، مع نقل الـ 27 ملف `SKILL.md` إلى `busmora-ai` وتبني واجهات `ClarificationCard` و`AgentCanvas` في `busmora-web`.

---

#### Feature 5: المخرجات وإصداراتها والتقادم (Deliverables, Provenance & Staleness)
- **ما هي وظيفة الـ Feature؟** حفظ المخرجات الاحترافية (تقارير بحث، تحليل منافسين، باقات محتوى، تقويم نشر، تشخيص أداء) بإصدارات متعاقبة وربطها بمصادرها واكتشاف تقادمها عند تغير Brain.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/screens/DeliverablesPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/DeliverablesPage.tsx#L1-L447) و[`src/lib/types.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/lib/types.ts#L54-L83):
  - يدعم 6 أنواع: `research_report`, `competitor_analysis`, `content_posts`, `content_calendar`, `performance_diagnosis`, `general`.
  - يحتوي على جدول `deliverable_versions` لحفظ لقطات النسخ مع `source_refs`, `context_refs`, `limitations`.
  - يعرض شارة `stale_reason` عند تقادم السياق، ويدعم التعديل، عرض فرق/تاريخ النسخ، الطباعة، والنسخ.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-24, AC-08**) و[`domain/model.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/domain/model.md):
  - نفس المفهوم تقريبًا: Deliverable + Version history + Provenance (`brain_node_refs` + `web_sources` + `limitations`) + كشف آلي للـ Staleness عند تعديل/حذف عقدة في Brain كانت مستخدمة في المخرج، مع إضافة خيار **التصدير/التنزيل بصيغ احترافية (Markdown / PDF / HTML)** وإشارة بصرية دقيقة لقسم التحقق/القيود.
- **ما الاختلاف بين الطريقتين؟**
  - تطابق عالٍ جدًا؛ إلا أن الـ Prototype يكتفي بالنسخ والطباعة (`window.print`) ولا يصدّر ملفات `MD/PDF` منظمة، كما أن التحقق الآلي الدائم من تقادم كافة المخرجات بعد كل تحديث في Brain عبر Temporal (`BrainChanged` event) غير مفعّل كـ Background Job.
- **ما الأفضل ولماذا؟**
  - نموذج `busmora-docs` المربوط بالأحداث (`BrainFactChanged` ← تعليم المخرجات المتأثرة كـ `stale`) أدق وأوثق، وواجهة `DeliverablesPage` في Prototype نظيفة وتغطي الأساسيات.
- **ما التعديل المطلوب؟**
  - إبقاء بنية Prototype مع ربط تحديث `stale_reason` بالحدث الدائم في NestJS/Temporal وإضافة مولّد تصدير `PDF / Markdown`.

---

#### Feature 6: تقويم المحتوى والاعتماد والنشر على فيسبوك (Content Calendar, Approval & Social Publishing)
- **ما هي وظيفة الـ Feature؟** مراجعة المنشورات المقترحة من الموظف الذكي أو المنشأة يدويًا، اعتمادها صراحة، جدولتها على التقويم، ثم نشرها تلقائيًا على صفحة فيسبوك مع تتبع النتيجة والمراجعة.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/screens/CalendarPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/CalendarPage.tsx#L1-L550)، [`src/server/publishing/approve-and-publish.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/publishing/approve-and-publish.ts#L1-L97)، [`composio-provider.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/publishing/composio-provider.ts#L1-L164)، و[`src/server/publishing-actions.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/publishing-actions.ts#L1-L200):
  - **الواجهة:** عرض **Month / Week + قسم Unscheduled** (لا يوجد عرض **List View**، لا يوجد زر **"New Post" يدوي** داخل التقويم، ولا يوجد سحب وإفلات Drag & Drop لإعادة الجدولة).
  - **الصور والوسائط:** يوجد جدول `media_assets` في SQL ([`20261118020000_competition_contracts.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261118020000_competition_contracts.sql)), **لكن لا يوجد أي كود رفع صور أو معالجة وسائط في الواجهة أو في `composio-provider.ts`** (المنشورات نصية + هاشتاج فقط).
  - **النشر والجدولة:** يستخدم **Composio Managed OAuth** (أداة `FACEBOOK_CREATE_POST` في حزمة `20261116_01`). عند اختيار وقت مستقبلي (بين 15 دقيقة و29 يومًا)، يرسل المنشور فورًا إلى Meta لجدولته لدى فيسبوك (`published=false, scheduled_publish_time`) عبر RPC `approve_and_schedule_post`.
  - **الاعتماد الجماعي:** أزرار `Approve All / Reject All` تنفذ `updatePosts` حلقيًا بدون `ReviewSession` أو تتبع `post_version_id` صريح لكل نسخة مُراجعة.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-30–FR-37, FR-55, AC-12, AC-13, AC-30, AC-48–AC-52**)، [`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md):
  - **التقويم:** 3 عروض إلزامية (`Month / Week / List`) + **سحب وإفلات لإعادة الجدولة** + إنشاء منشور يدوي (`New Post` بدون AI) + **رفع صورة واحدة يزودها المالك (`media_assets` بفحص الصيغة والحجم والأبعاد)** + حالة منشور ثنائية المحور (`approval_state` + `execution_state` + `holds`).
  - **بوابة المراجعة (`ReviewSession` — FR-34, AC-50–52):** جلسة مراجعة مرتبطة بـ `post_version_id` الدقيق الذي شاهده العميل؛ إذا تغير النص أثناء المراجعة لا يُعتمد التعديل الخفي! والاعتماد الجماعي يرد نتائج تفصيلية لكل عنصر (`per-item outcome`).
  - **جدولة التنفيذ (Hold & Dispatch):** لا يُسلَّم المنشور لفيسبوك عند الضغط على جدولة بل يحتفظ به **Temporal `PostReleaseWorkflow`** داخل Busmora حتى لحظة النشر الفعلية (مما يسمح بالتعديل/الإلغاء/التوقف قبل النشر، ومعالجة التأخير عبر `latenessAllowanceMinutes` مع خيارات `reschedule/publish/cancel` للمالك).
  - **نقطة تضارب موثّقة داخل `busmora-docs` (الناقل التقني للنشر):**
    - [`core/prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) & [`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md) (30 أكتوبر): **Meta Graph API** الرسمي (يتطلب Meta App Review — AC-30).
    - [`planning/11-execution-contract.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/11-execution-contract.md) (15 نوفمبر 2026 — العقد الأحدث): يحسم التوجيه لصالح **Scrapling + Playwright عبر جلسات متصفح مشفرة مملوكة للعميل (`workers-publish`)** لإلغاء عائق Meta App Review بالكامل في المرحلة المبكرة.
- **ما الاختلاف بين الطريقتين؟**
  - في تجربة المستخدم والتدفق: Prototype يفتقر لـ List View، Drag & Drop، Manual Post، رفع الصورة الواحدة، `ReviewSession`، وTemporal Hold-before-Dispatch.
  - في وسيلة الربط بفيسبوك لدينا **ثلاث مدارس**: (1) Meta Graph API المباشر (`prd.md`), (2) Playwright/Scrapling (`11-execution-contract.md`), (3) **Composio Managed Auth** (`busmors-bolt`).
- **ما الأفضل ولماذا؟**
  - **لتدفق العمل والـ UX: المشروع الأساسي أفضل بفارق كبير** (خصوصًا Temporal Hold، الصورة الواحدة، List View، `New Post`، `ReviewSession`).
  - **لوَسيلة الربط بفيسبوك:** يجب حسم التضارب المعماري بحذر:
    - **Composio** (تجربة Prototype) سريع جدًا ومستقر نسبيًا لأن Composio يدير OAuth/Tokens وتطبيق Meta خاص به، لكنه يفرض اعتمادًا على طرف ثالث وتكلفة اشتراك وقيود أدواته (لا يدعم بسهولة كل مزايا الصورة/التفاعل أو قيود التوكنات الخاصة بك).
    - **Playwright/Scrapling** (`11-execution-contract.md`) يكسر حواجز Meta Review ويصلح للإطلاق السريع، لكنه هش أمام تغيرات DOM وحظر الجلسات في Meta.
    - **Meta Graph API المباشر** هو الأكثر استقرارًا على المدى الطويل بمجرد اجتياز Meta App Review.
- **ما التعديل المطلوب؟**
  - تطبيق واجهة وتدفق `busmora-docs` بالكامل (List View + Drag + New Post + صورة واحدة + `ReviewSession` + Temporal `PostReleaseWorkflow`).
  - تنفيذ واجهة مجردة موحدة **`SocialPublishAdapter`** في `workers-publish` تدعم البدء بـ **Composio أو Playwright** كناقل فوري أثناء استكمال **Meta Graph API App Review (AC-30)** بدل حرق الجهد في خيار واحد محفوف بالمخاطر.

---

#### Feature 7: خارطة الطريق الاستراتيجية واكتشاف الهدف (Roadmap, Discovery & Reviews)
- **ما هي وظيفة الـ Feature؟** توجيه صاحب العمل غير الخبير في التسويق عبر تشخيص تفاعلي مبني على Brain لتحديد هدف أساسي وخطوات تنفيذية عملية قابلة للتنفيذ عبر الموظف الذكي أو يدويًا.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/features/roadmap/discovery.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/roadmap/discovery.ts#L1-L120)، [`DiscoveryWizard.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/roadmap/DiscoveryWizard.tsx#L1-L160)، [`RoadmapExecutionDashboard.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/roadmap/RoadmapExecutionDashboard.tsx#L161-L260)، [`RoadmapAdaptationPanels.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/roadmap/RoadmapAdaptationPanels.tsx#L1-L160)، [`src/server/roadmap/generate.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/generate.ts#L1-L200)، و[`review.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/review.ts#L1-L200):
  - **Discovery:** يختار من 8 أهداف (مثل المبيعات المباشرة، الوعي، الحجوزات...) ولكل هدف مجموعة أسئلة ثابتة مُعرّفة في `discovery.ts`.
  - **ميزات جديدة أضيفت:** زر **AI Prefill** يملأ الإجابات من Brain (`prefill.ts`)، وزر **Ask Director** بجانب كل سؤال يفتح سؤالًا سريعًا من سطر واحد عبر `/api/roadmap/ask-director` (`save_director_question_proposal`) بدل فتح محادثة كاملة.
  - **التنفيذ والتعديل:** يولد خطة تتضمن `perceivedProblem`, `rootDiagnosis`, `primaryObjective`, `milestones`, و`steps`. الخطوات من نوع `director/content` تُنفَّذ بالانتقال المباشر لمحادثة الموظف (`/employee?conversationId=...&autorun=1`)، والخطوات اليدوية تُؤكد بملاحظة وإثبات المالك (`attest` / `complete`) أو الربط بـ UUID لمخرج/منشور.
  - **المراجعة الدورية وسجل التعلم:** Prototype أضاف `reviewCadence` (`weekly|biweekly|monthly`), شاشة `ReviewProgressModal` (`Continue / Adjust / Pause / Change direction`) في `review.ts`, وجدول `roadmap_learning_log` + تتبع `staleDependencies` عند تغير Brain!
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-47 [Retired], FR-51, FR-52, FR-57, FR-58 [Retired], AC-26 [Retired], AC-36–AC-40, AC-56**):
  - **FR-51:** الأسئلة تكون **تكيفية (Adaptive)** بناءً على Brain وإجابات الخطوات السابقة (لا قوائم جامدة بالكامل).
  - **FR-52 / AC-37 (فارق جوهري):** زر "Research this" بجانب أي سؤال صعب (مثل الميزانية أو شريحة العملاء) يفتح **محادثة/مهمة حقيقية مرتبطة بالسؤال (`question_research_links`)** يقوم فيها الموظف ببحث أو نقاش عميق، وبمجرد انتهائه يضغط المالك زر **`Use in Roadmap`** ليُملأ السؤال وتُستعاد نفس جلسة Discovery بالضبط!
  - **FR-47 & FR-58 [RETIRED]:** المرجع الرسمي **ألغى عمدًا المراجعات الدورية (`weekly/biweekly` reviews) وتكرار التقييم التلقائي** لتقليل تعقيد الواجهة وحمل الـ AI على المالك، واكتفى بتعديل الخطة عند الطلب أو عندما يصبح السياق متقادمًا (`AC-56`).
- **ما الاختلاف بين الطريقتين؟**
  1. Prototype حوّل **"Research this" (فتح محادثة متعمقة + `Use in Roadmap`)** إلى مساعد سطري مصغّر **`ask-director`** مع إبقاء جدول `question_research_links` ميتًا بلا استخدام.
  2. Prototype احتفظ/بنى نظام **Check-in دوري + Learning Log + Review Cadence**، بينما PRD v2.0 أسقطه عمدًا (`FR-47`, `AC-26`, `FR-58`).
  3. Prototype أضاف **AI Prefill** الموفّر للوقت وربط تشغيل الخطوات بسلاسة مع `Employee v2`.
- **ما الأفضل ولماذا؟**
  - **الأفضل في استكشاف الأسئلة:** نظام **`busmora-docs` (FR-52)** مع الاحتفاظ بـ **AI Prefill** من Prototype؛ لأن العميل قد يحتاج فعلًا بحث منافسين/أسعار عبر Employee للإجابة عن سؤال في Roadmap، لا مجرد سطر نصي من `ask-director`.
  - **الأفضل في المراجعات الدورية:** **إسقاطها في المرحلة الأولى والالتزام بـ `prd.md` (FR-47 Retired)** لتجنب تشتيت المالك وإهدار رصيد الـ AI، مع الاستفادة من منطق **تعديل الخطة عند الطلب (`revise.ts`) وتنبيه تغير Brain (`staleDependencies`)** كفكرة ممتازة! أمّا `learning.ts` فيبقى مؤجلًا أو خيارًا اختياريًا لاحقًا (Phase 3+).
- **ما التعديل المطلوب؟**
  - تفعيل جدول `question_research_links` وبناء مسار **`Research this` ↔ `Use in Roadmap`** كما في `FR-52`، مع إبقاء **AI Prefill** من [`prefill.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/prefill.ts) وربط زر Run بتمرير السياق للموظف كما في Prototype.
  - إزالة واجهات المراجعة الدورية الإلزامية (`dueReviewTitle` / `reviewCadence`) من المرحلة الأساسية حسب `FR-47`، والإبقاء على التعديل عند الطلب وتنبيه `Brain Changed`.

---

#### Feature 8: تحليل ملفات الأداء المرفوعة (One-Off CSV / Excel Performance Analysis)
- **ما هي وظيفة الـ Feature؟** رفع ملف تقارير إعلانات أو مبيعات (`CSV` / `.xlsx`) لتحليل الأداء فورًا داخل محادثة وإصدار تشخيص (`performance_diagnosis`) واقتراحات مبنية على الأرقام الحقيقية (دون مزامنة حية).
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - **غير مفعلة / مفقودة في التطبيق الفعلي:** بعد فحص الكود عبر `rg`، يوجد فقط تعريف الجداول في هجرة العقود [`20261118020000_competition_contracts.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261118020000_competition_contracts.sql) (`analysis_imports`, `metric_observations`)، و7 ملفات `SKILL.md` في مجلد `marketing-analyst`، بينما الوكيل `marketing-analyst` معطل نصيًا في [`director.ts#L320`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agents/director.ts#L320) ولا توجد أي واجهة رفع CSV/.xlsx أو قارئ ملفات.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-38–FR-40, AC-14, AC-25**): متطلب أساسي في MVP! يرفع المالك ملف CSV/.xlsx من الموظف الذكي، فيتحقق الخادم من الصيغة والأعمدة ويحولها إلى قياسات (`MetricObservations`) وتولد تحليلًا فوريًا واضحًا بقيود البيانات المفقودة.
- **ما الاختلاف بين الطريقتين؟**
  - موجودة كمتطلب رئيسي ومواصفات قاعدة بيانات في الأساسي، ومتوقفة عند طبقة SQL والـ Skills النظرية في Prototype.
- **ما الأفضل ولماذا؟**
  - **المشروع الأساسي (تنفيذها في MVP) أفضل** لأن أصحاب الأعمال في MENA يرسلون ملفات إعلانات ومبيعات CSV أكثر مما يربطون Meta Ads API، وهي ركيزة `marketing-analyst`.
- **ما التعديل المطلوب؟**
  - استكمال التنفيذ في `busmora-api` (Parser حتمي لـ CSV/.xlsx + Validation + حفظ `MetricObservations`) وتفعيل الـ 7 مهارات الموجودة في `src/server/employee/skills/marketing-analyst/` داخل وكيل Python `busmora-ai` لرفع الغطاء عن [`director.ts#L320`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agents/director.ts#L320).

---

#### Feature 9: إدارة اللغات الثلاث ولهجات المحتوى (Tri-Language & Content Register)
- **ما هي وظيفة الـ Feature؟** فصل لغة واجهة المستخدم (`ui_language`) عن لغة المحادثة مع الذكاء الاصطناعي (`conversation_language`) وعن لغة/لهجة المحتوى التسويقي المولد (`content_register`: فصحى / عامية مصرية / إنجليزية / ثنائي اللغة).
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`supabase/migrations/20261118020000_competition_contracts.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261118020000_competition_contracts.sql) توجد الأعمدة الثلاثة (`ui_language`, `conversation_language`, `content_register`) في `workspace_settings` و`types.ts`، **لكن** مكون الإعدادات [`AccountPreferences.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/settings/AccountPreferences.tsx#L1-L74) يتيح فقط تبديل لغة الواجهة (`en` / `ar`) ولا يعرض قوائم اختيار لغة المحادثة ولا درجة اللهجة (`content_register`)، مع تحول اتجاهي RTL/LTR سليم في الـ Layout.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-44, AC-11**) و[`strategy/evaluation.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/strategy/evaluation.md): يختار المالك كل إعداد على حدة من الإعدادات، ويلتزم الوكيل بها بصرامة (خاصة اللهجة المصرية مقابل الفصحى العربية مقابل الإنجليزية) مع مصطلحات تسويقية صحيحة.
- **ما الاختلاف بين الطريقتين؟**
  - Prototype يملك البنية التحتية في DB وملفات Skills/Prompts، لكنه لم يكشفها للمستخدم في واجهة `AccountPreferences.tsx`.
- **ما الأفضل ولماذا؟**
  - **المشروع الأساسي أفضل** لأن سوق MENA يحتاج كثيرًا مثلًا واجهة إنجليزية مع محادثة عربية وكتابة محتوى بالعامية المصرية!
- **ما التعديل المطلوب؟**
  - إظهار حقلي `conversation_language` و`content_register` في واجهة الإعدادات بـ `busmora-web` وربطهما مباشرة بحقن التعليمات في الـ AI Runtime.

---

#### Feature 10: مركز الإشعارات السياقية وسجل الأحداث (Notifications & Audit Trail)
- **ما هي وظيفة الـ Feature؟** تنبيه المستخدم عند اكتمال المهام الخلفية أو اقتراب نفاد الميزانية أو نجاح/فشل النشر مع نقله مباشرةً للعنصر المعني (`Deep Link`)، وتسجيل كل عملية حساسة في سجل تدقيق.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/features/notifications/NotificationCenter.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/notifications/NotificationCenter.tsx#L1-L154): يجلب أحدث 25 سجلًا من جدول `notifications`، يعرض العنوان والرسالة ووقت الإنشاء، ويدعم تمييز كمقروء. **المشكلة بعد فحص الكود (السطر 52):** لا يستعلم عن `subject_type` أو `subject_id`، ولا يحتوي على روابط انتقال (`Link`) عند الضغط على الإشعار، ومع إلغاء الـ Background Tasks في v2 لم تعد توجد محركات خلفية تصدر إشعارات حية تقريبًا.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**FR-56, AC-55**): إشعارات فورية في الوقت الحقيقي (`SSE`) + روابط عميقة (`Deep Links`: تنقلك مباشرة إلى `/deliverables/:id`, `/calendar?postId=...`, أو `/employee?taskId=...`) + تمييز الكل كمقروء بختم زمني `markAllReadBefore` لضمان الاتساق.
- **ما الاختلاف بين الطريقتين؟**
  - Prototype يملك UI جرس الإشعارات، لكنه مقطوع عن الروابط العميقة وعن الأحداث الخلفية الفعلية.
- **ما الأفضل ولماذا؟**
  - **المشروع الأساسي أفضل** لأن الإشعار بدون رابط مباشر لمكان المشكلة أو المخرج الجاهز عديم الفائدة تقريبًا عند العمل غير المتزامن.
- **ما التعديل المطلوب؟**
  - تطبيق إشعارات `busmora-docs` عبر Temporal events و`SSE` مع دعم `subject_type`/`subject_id` كروابط عميقة، والاستفادة من تصميم القائمة المنسدلة البسيط في `NotificationCenter.tsx`.

---

#### Feature 11: لوحة المشرف للتتبع وأكواد الدعوة وحصة المهام (Admin Observability, Beta Promos & Quota)
- **ما هي وظيفة الـ Feature؟** منح فريق التشغيل لوحة تحكم لتتبع مسار تنفيذ الوكلاء وأخطائهم (`/admin/traces`)، وإصدار أكواد دعوة بيتا ببطاقات QR وضبط حصة المهام الثقيلة للمستخدمين (`/admin/promos`).
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - [`src/server/admin/traces.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/admin/traces.ts), [`src/features/admin/TraceInspector.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/admin/TraceInspector.tsx), [`src/server/quota/heavy-tasks.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/quota/heavy-tasks.ts), و[`docs/plans/beta-promo-quota-status.md`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/docs/plans/beta-promo-quota-status.md).
  - تحفظ traces وtokens داخل PostgreSQL (`admin_traces`, `admin_trace_events`) وتعرض شجرة التنفيذ؛ بينما يدير المشرف أكواد `BUSM-XXXX-XXXX` وتُقتطع ذريًا من رصيد `heavy_tasks_limit` (مثل 6 مهام) عند تشغيل Director أو توليد Roadmap.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`BACKEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/BACKEND-TECHNICAL-DESIGN.md) (**BTD-ADR-16 / K-06**): لا توجد واجهة Admin HTTP داخل التطبيق؛ المراقبة في **Langfuse** وإدارة التشغيل via `main.cli.ts`، أما الحدود التجارية والباقات فتأتي في **Phase 4 (`P4-01`, `P4-02`)** من [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md).
- **ما الاختلاف بين الطريقتين؟**
  - Prototype بنى لوحة Admin داخلية + Postgres Traces + حصة بيتا 6 مهام، بينما الأساسي يفصل التشغيل في Langfuse/CLI ويؤجل الحصص المدفوعة للمرحلة 4.
- **ما الأفضل ولماذا؟**
  - للتتبع: **الأساسي (Langfuse) أفضل** لتجنب تضخيم قاعدة البيانات الإنتاجية. أمّا لإدارة الإطلاق التجريبي: **فكرة الـ Beta Promo + Heavy-Task Quota في Prototype ممتازة تكتيكيًا** لحماية تكلفة AI قبل الفوترة.
- **ما التعديل المطلوب؟**
  - استبعاد `admin_traces` من Postgres والاكتفاء بـ Langfuse، ونقل آلية `promo_codes` + `heavy_task_runs` اختياريًا خلف Feature Flag لمرحلة Closed Beta.

---

#### Feature 12: تقارير إعلانات ميتا للقراءة فقط (Meta Ads Reporting MVP)
- **ما هي وظيفة الـ Feature؟** ربط حساب Meta Ads وعرض مؤشرات الحملات (الإنفاق، مرات الظهور، النقرات، CTR، CPC) داخل صفحة `/ads`.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/screens/AdsReportPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/AdsReportPage.tsx), [`src/server/meta-ads/provider.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/meta-ads/provider.ts), و[`docs/research/meta-ads-implementation-plan.md`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/docs/research/meta-ads-implementation-plan.md): تربط الحساب عبر Composio (`metaads`) وتخزن اللقطات في `meta_ads_connections` و`meta_ads_reports`، ومحجوبة افتراضيًا بمتغير `META_ADS_PROVIDER`.
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**P5-01, AC-58**) و[`planning/03-epics.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/03-epics.md): مؤجلة صراحة إلى **Phase 5** بعد استقرار النشر والـ Brain وتحليل CSV.
- **ما الاختلاف بين الطريقتين؟**
  - بُنيت مبكرًا في Prototype باستخدام Composio، بينما التوثيق المرجعي يحظر إدخال تكاملات الإعلانات الحية في Phase 1–2.
- **ما الأفضل ولماذا؟**
  - **المشروع الأساسي أفضل** في الانضباط بالنطاق (Scope discipline) لأن تشتيت فريق الـ MVP بتقارير الإعلانات الحية يبطئ التسليم الأساسي.
- **ما التعديل المطلوب؟**
  - استبعادها من مسار MVP الأساسي، والاحتفاظ بتصميمها كمرجع هندسي عند الوصول إلى Phase 5 (`P5-01`).

---

#### Feature 13: مفاتيح الذكاء الاصطناعي المملوكة للمستخدم (BYO AI Keys & Gateway)
- **ما هي وظيفة الـ Feature؟** تمكين كل مستخدم من إدخال مفتاح API خاص به لمزودي الذكاء الاصطناعي وتغيير النموذج من شاشة الإعدادات.
- **كيف تعمل في المشروع الحالي (Prototype)؟**
  - في [`src/server/key-actions.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/key-actions.ts) و[`src/screens/SettingsPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/SettingsPage.tsx): تقبل مفاتيح `openai`, `groq`, `anthropic`, `google`, `openrouter`, `sovereigneg`, `custom` وتحفظها عبر RPC `save_ai_key`، بينما يتحكم الخادم بالوضع العام في [`src/config/ai-models.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/config/ai-models.ts).
- **كيف موصوفة أو مفروض تعمل في المشروع الأساسي (MD Files)؟**
  - في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**NFR-08**) و[`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md): المنصة نفسها تدير جميع مزودي النماذج مركزيًا عبر **LiteLLM** ومفاتيح الخادم المؤمنة، ولا يشتري صاحب المنشأة الصغيرة مفاتيح API خاصة به.
- **ما الاختلاف بين الطريقتين؟**
  - Prototype يفتح خيار BYO Keys من الواجهة كأداة تطوير/تجربة، بينما الأساسي يخفي تعقيد المزودين عن العميل تمامًا.
- **ما الأفضل ولماذا؟**
  - **المشروع الأساسي أفضل للمنتج التجاري** لأن عميل SMB في MENA لن ينشئ حساب OpenAI/Anthropic، كما أن تداول مفاتيح العملاء يرفع المخاطر الأمنية.
- **ما التعديل المطلوب؟**
  - إزالة واجهة BYO AI Keys من حسابات العملاء في النهائي، مع الاحتفاظ بتجربة التوجيه المرن بين المزودين داخليًا عبر **LiteLLM**.

---

## 4. UI/UX Comparison

### 4.1 مقارنة نظام التصميم (Design System) والتجربة البصرية

| المعيار | Prototype (`busmors-bolt`) | Final Project (`busmora-docs` — Design System 3.0) | الملاحظات والتقييم |
|---|---|---|---|
| **تكديس التصميم (CSS & UI Kit)** | **Tailwind CSS v3.4.19** (`tailwind.config.js`) + فئات مخصصة في `src/index.css` (`.btn-primary`, `.card`, `.input-field`, `.dashboard-stage`) + أيقونات `lucide-react` **بدون `shadcn/ui` أو Radix UI** ([`tailwind.config.js`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/tailwind.config.js#L1-L83), [`src/index.css`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/index.css#L1-L80)). | **Tailwind CSS v4** (`@theme` tokens) + **shadcn/ui + Radix UI** داخل `src/shared/ui` + منع الألوان الثابتة (`hex` hardcoded) في JSX؛ التزام كامل بـ **WCAG 2.2 AA** ([`DESIGN-SYSTEM.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/DESIGN-SYSTEM.md#L1-L300)). | **المشروع الأساسي أفضل هندسيًا** لوجود Radix accessibility، وإمكانية الاختبار، والالتزام بالـ Tokens. (أدوات `Prototype` مخصصة للسرعة وتفتقر لبعض سلوكيات الـ Dialog/Menu/Keyboard accessibility). |
| **الألوان والهوية البصرية** | لوحة **Cosmic Director** متطابقة تقريبًا: إطار داكن `#080911` / `#121520` وداخل Workspace مضيء/لافندر (`ink-50` / `#edf0fe`) مع بنفسجي أساسي `#6437fc` (`primary-500`) وتباين سليم. | لوحة **Cosmic Director 3.0** الرسمية: `--cosmic-deep: #080911`, `--cosmic-canvas: #171926`, Lavender `#edf0fe`, Electric Purple `#6437fc`, Cyan `#00b1ff`, Coral `#ff3067`, Gold `#e5b869` ([`DESIGN-SYSTEM.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/DESIGN-SYSTEM.md)). | متطابقان بصريًا إلى حد كبير؛ يبدو أن `busmors-bolt` طُبقت عليه بالفعل نفس هوية "Cosmic Director"! |
| **الخطوط ودعم العربية (Typography & RTL)** | يعتمد خط **`Inter`** المحلي فقط (`/fonts/busmora-8.woff2`, Latin unicode-range) ولا يُحمّل خطًا عربيًا مخصصًا في `index.css`؛ يستخدم خصائص منطقية مثل `ms-auto` و`border-inline-end` في بعض المواضع ([`src/index.css`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/index.css#L1-L78), [`src/app/[lang]/layout.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/app/[lang]/layout.tsx)). | **`Inter`** (للإنجليزية) + **`IBM Plex Sans Arabic`** (إلزامي للعربية) + استبدال تام لـ `ml-/mr-/pl-/pr-` بـ Logical Utilities (`ms-/me-/ps-/pe-`) ([`DESIGN-SYSTEM.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/DESIGN-SYSTEM.md)). | **المشروع الأساسي أفضل** لأن إضافة `IBM Plex Sans Arabic` تصنع فارقًا هائلًا في وضوح وقراءة الواجهات العربية. |
| **الهيكل الملاحي والتبويبات (`AppShell`)** | في [`src/components/AppShell.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/AppShell.tsx#L1-L121): Workspace Tabs: `Employee`, `Roadmap`, `Deliverables`, `Calendar`, `Ads` (بشرط العلم `adsEnabled`), `Brain`, `Settings` — بدون Dashboard رئيسية منفصلة أو Tasks tab. | في [`FRONTEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/FRONTEND-TECHNICAL-DESIGN.md) (§4 Routes Tree): `/employee`, `/brain`, `/deliverables`, `/calendar`, `/roadmap`, `/settings` (بدون `/ads` في MVP، ومع عرض حالة المهام الجارية داخل مساحة العمل). | قريب جدًا باستثناء تسلل `/ads` (الذي يجب تأجيله لـ Phase 5 حسب PRD) وبعض مسارات `/admin/*` في Prototype. |
| **مكونات التفاعل الذكي الجديدة** | 1) [`ClarificationCard.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/ClarificationCard.tsx): أسئلة منسّقة خطوة بخطوة مع شريط تقدم واختيارات و"غير متأكد".<br>2) [`AgentCanvas.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/AgentCanvas.tsx): لوحة حية لتقدم الوكلاء والأدوات.<br>3) [`BrainGraph.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/brain/BrainGraph.tsx): شبكة علاقات `reactflow`. | موصوفة مفهوميًا في PRD/FTD (Ephemeral Canvas Events + Clarifying Questions UI + Brain Graph/Cards) دون تفاصيل تنفيذية بنفس نضج مكونات Prototype. | **نقطة تفوق عملية للـ Prototype:** يُنصح بنقل فكرة وسلوك هذه المكونات الثلاثة إلى `busmora-web` (بإعادة بنائها فوق `shadcn/ui` + Tailwind v4). |
| **تجربة الهبوط والتسويق (Landing)** | [`MarketingLandingPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/marketing/ui/MarketingLandingPage.tsx) يضم لغة/تصميم داكن متجاوب ومباشر. | في [`DESIGN-SYSTEM.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/DESIGN-SYSTEM.md) (§9 Landing Rhythm) + مستودع `busmora-web`: تصميم أقسام متناوبة الداكن/الفاتح وقيم ترويجية موثقة. | يُبنى في `busmora-web` وفق §9 من `DESIGN-SYSTEM.md` مع الاستفادة من أي نصوص/تدفق أثبت جاذبية في Prototype. |

---

## 5. Database & Business Logic Comparison

### 5.1 مقارنة الجداول والـ Schema (SQL / ORM)

> يحتوي Prototype على **45+ ملف Migration** تحت `supabase/migrations/` تطورت عبر 3 مراحل (أكتوبر ← عقود 18–21 نوفمبر ← إعادة بناء الموظف + ميزات جديدة 25–26 نوفمبر). فيما يلي مقارنة التطابق مع [`BACKEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/BACKEND-TECHNICAL-DESIGN.md) (§7.2 Schema):

| الكيان / الجدول | Prototype (`busmors-bolt/supabase/migrations`) | Final Project (`busmora-docs`) | الفجوة / الحالة |
|---|---|---|---|
| **المساحة والإعدادات (`workspaces`, `workspace_settings`)** | موجودة وموسعة (`country, currency, timezone, ui_language, conversation_language, content_register, onboarding_state, crawl_status, confirmed_intake_version`). | موجودة ومقسمة بوضوح ضمن `workspaces`, `workspace_members`, `workspace_settings`, `users`, `auth_identities`. | Prototype يفتقد تعدد المستخدمين/الأدوار الحقيقي داخل نفس المساحة (يعتمد كثيرًا على `workspace_id = auth.uid()`!). الأساسي يدعم `workspace_members` تمهيدًا للفرق. |
| **الدماغ (`brain_nodes`, `brain_edges`, `brain_proposals`, `brain_procedural_rules`)** | `brain_nodes`, `brain_edges`, `brain_proposals` موجودة وعاملة. **`brain_procedural_rules` و`deletion_suppressions` غير موجودة.** | كافة الجداول + ربط معرفات المتجهات في **Qdrant** + `brain_procedural_rules` + سجل منع الاستعادة `deletion_suppressions`. | **يجب استكمال** `brain_procedural_rules` + Qdrant sync + `deletion_suppressions` كما في الأساسي. |
| **المحادثات والمهام (`conversations`, `messages`, `tasks`, `task_steps`, `task_inputs`, `agent_events`)** | **`conversations` و`messages` موجودة، لكن `tasks`, `task_steps`, `task_inputs`, `agent_events` حُذفت في [`20261125000000_drop_legacy_employee_agent.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261125000000_drop_legacy_employee_agent.sql)!** | جداول المهام الدائمة وإعادة تشغيل الأحداث (`tasks`, `task_inputs`, `task_budget_extensions`, `execution_events`, `idempotency_keys`) أساسية ومرتبطة بـ Temporal. | **حذف المهام في Prototype خطوة متراجعة لا تُنقل**؛ يجب اعتماد جداول المهام الدائمة في `busmora-api`. |
| **المخرجات (`deliverables`, `deliverable_versions`)** | موجودة ومطابقة تقريبًا مع `origin, source_refs, context_refs, limitations, stale_reason`. | مطابقة تمامًا مع ربط أقوى بـ `task_id` و`provenance`. | متطابقة؛ نقل التصميم نفسه إلى Drizzle. |
| **النشر والتقويم (`planned_posts`, `post_versions`, `post_approvals`, `review_sessions`, `media_assets`, `social_connections`, `audit_log`)** | `planned_posts`, `post_versions`, `post_approvals`, `media_assets`, `social_connections`, `audit_log` موجودة في SQL (لكن **`media_assets` غير مستخدم في الكود** و**`review_sessions` غير موجود**). | كاملة مع **`review_sessions`**, `post_versions`, `post_approvals`, `media_assets` (فحص + S3)، `social_connections` / جلسات المتصفح المشفرة (KMS)، `post_holds`. | **نقص واضح في Prototype** عند مستوى `review_sessions` وتنفيذ `media_assets`. |
| **التحليل (`analysis_imports`, `metric_observations`)** | **موجودة كجداول ميتة في [`20261118020000_competition_contracts.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261118020000_competition_contracts.sql) دون استخدام!** | مطلوبة وفعالة لتحليل ملفات CSV / Excel. | **تفعيلها فعليًا** في المشروع النهائي. |
| **خارطة الطريق (`roadmaps`, `roadmap_versions`, `roadmap_steps`, `question_research_links`, `roadmap_checkins`, `roadmap_learning_log`)** | الكل موجود: `question_research_links` ميت، بينما `roadmap_checkins` و`roadmap_learning_log` نشطان في Prototype. | `roadmaps`, `roadmap_versions`, `roadmap_steps`, `question_research_links` فقط (بدون checkins/learning_log بعد إلغاء FR-47/FR-58). | تفعيل `question_research_links` وتأجيل `checkins`/`learning_log`. |
| **جداول جديدة فقط في Prototype** | - `ai_keys`, `app_secrets`<br>- `admin_traces`, `admin_trace_events`<br>- `promo_codes`, `workspace_access`, `heavy_task_runs`<br>- `meta_ads_connections`, `meta_ads_reports` | غير موجودة في Schema الخاص بـ `BACKEND-TECHNICAL-DESIGN.md` (عدا جداول الاشتراكات في Phase 4 أو Langfuse الخارجي). | تقييم كل جدول بشكل منفصل حسب توصيات القسم 9. |

### 5.2 مقارنة منطق الأعمال الجوهري (Business Logic Rules)

1. **مبدأ الملكية والموافقة الصريحة (Owner-in-the-Loop):**
   - `busmora-docs` صارم: لا يُنشر بوست ولا تتعدل حقيقة Brain ولا تمتد ميزانية بحث ولا تتغير خطوة Roadmap يدوية إلا بتأكيد المالك المرتبط بالإصدار الدقيق (`version` / `postVersionId`).
   - `busmors-bolt` حافظ على هذا في Brain والمحتوى والـ Roadmap، لكنه تساهل فيه في نقطتين: السماح بالاعتماد التلقائي في الزحف (`crawl_auto_approve`) وغياب `ReviewSession` الدقيقة للتحقق من مطابقة `post_version_id`.
2. **الأمان وعزل البيانات (Tenant Isolation & Security Logic):**
   - `busmors-bolt` يعتمد على RLS و`SECURITY DEFINER` RPCs داخل Supabase حيث تفترض كثير من السياسات `workspace_id = auth.uid()`، ويحتوي بعض API Routes على عمليات عبر Admin client.
   - `busmora-docs` يفرض عزلًا مؤسسيًا عبر NestJS + `AsyncLocalStorage` UoW + `workspace_members` + مفاتيح KMS لأسرار الطرف الثالث وعدم تمرير أي أسرار للمتصفح أو LLM.
3. **نظام المهارات والتوجيه الذكي (Agent Business Logic):**
   - `busmors-bolt` يقدّم منطقًا عمليًا عبقريًا عبر **Progressive Skill Loading (`SKILL.md`)**، حيث لا يُحقن كل التوجيه التسويقي في كل نداء LLM بل يطلب الوكيل `read_skill` عند اللزوم لتوفير الـ Context والـ Tokens وزيادة التخصص، مع حصر أدوات كل دور (`ROLE_TOOL_ALLOWLIST`). هذا المنطق يتفوق على برومبتات كبيرة ثابتة ويجب نقله إلى `busmora-ai`.

---

## 6. New Features in Prototype

> الميزات الجديدة التي بُنيت فعليًا في `busmors-bolt` وليست موصوفة أو مقررة في `busmora-docs`:

| # | الميزة الجديدة | أين توجد في Prototype؟ | الوصف الدقيق | التقييم المبدئي |
|---|---|---|---|---|
| **N-1** | **نظام أكواد الدعوة (Beta Promo) وقفل الهاتف المصري وحصة المهام الثقيلة** | [`docs/plans/beta-promo-quota-status.md`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/docs/plans/beta-promo-quota-status.md), [`src/server/quota/heavy-tasks.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/quota/heavy-tasks.ts), [`src/lib/promo.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/lib/promo.ts), [`src/app/[lang]/admin/promos/page.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/app/%5Blang%5D/admin/promos/page.tsx), [`20261126000000_promo_codes_and_heavy_quota.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261126000000_promo_codes_and_heavy_quota.sql) | بوابة تسجيل مغلقة بكود فردي `BUSM-XXXX-XXXX`، فرض هاتف E.164 فريد، حجز واستهلاك ذري لحصة **6 مهام ثقيلة** (`reserve_heavy_task_slot` / `finalize_heavy_task_slot`) لـ Director + Roadmap Generation، ولوحة مشرف مع **توليد بطاقات QR** وتصدير CSV. | **ممتازة جدًا لمرحلة Beta/MVP التجريبية**؛ تمنع استنزاف تكاليف الـ LLM من المستخدمين الوهميين، لكن لا تحل محل Billing Phase 4. |
| **N-2** | **لوحة مراقبة وتتبع تنفيذ الذكاء الاصطناعي للمشرف (`Admin Execution Observability`)** | [`docs/plans/admin-promo-ui-status.md`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/docs/plans/admin-promo-ui-status.md), [`src/server/admin/traces.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/admin/traces.ts), [`src/server/observability/collector.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/observability/collector.ts), [`src/features/admin/TraceExplorer.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/admin/TraceExplorer.tsx), [`TraceInspector.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/admin/TraceInspector.tsx) | تسجيل شجري (`TraceTree`) لكل نداء وكيل، نموذج، أداة، ومهارة + Tokens والوقت والأخطاء مع منقي بيانات حساسة (`sanitize.ts`) في `/admin/traces`. | **الفكرة رائعة لتطوير وتنقيح الوكلاء**، لكن المشروع الأساسي يغطيها بالفعل بـ **Langfuse + OpenTelemetry** دون تضخيم PostgreSQL. |
| **N-3** | **تقارير إعلانات ميتا للقراءة فقط (`Meta Ads Reporting MVP`)** | [`docs/research/meta-ads-implementation-plan.md`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/docs/research/meta-ads-implementation-plan.md), [`src/server/meta-ads/provider.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/meta-ads/provider.ts), [`src/screens/AdsReportPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/AdsReportPage.tsx), `20261125120000_meta_ads_reporting.sql` | ربط حساب Meta Ads عبر Composio (`metaads`) وسحب تقارير الحملات/المصروفات/CTR/CPC للعرض في `/ads` (حاليًا محجوب خلف Flag `META_ADS_PROVIDER`). | **جيدة تقنيًا ومبكرة زمنيًا:** حسب `prd.md` (`P5-01`, `AC-58`) هي من نطاق **Phase 5** ويجب ألا تشتت فريق المرحلة 1–2. |
| **N-4** | **إدارة مفاتيح AI المملوكة للمستخدم + بوابة متعددة المزودين (`BYO AI Keys`)** | [`src/server/key-actions.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/key-actions.ts), [`src/screens/SettingsPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/SettingsPage.tsx), [`src/config/ai-models.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/config/ai-models.ts), [`src/server/ai-gateway.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/ai-gateway.ts) | السماح للمستخدم بإدخال مفتاحه لـ OpenAI, Groq, SovereignEG, Anthropic, Google, OpenRouter أو Custom URL مع السماح لوضع `AI_MODE=test|production` على الخادم. | **غير مناسبة للمنتج التجاري العام** (تعقيد شديد للمستخدم غير التقني ومخاطرة أمان بدون KMS)، لكن **فكرة التبديل بين المزودين في الخلفية عبر LiteLLM ممتازة**. |
| **N-5** | **معمارية المهارات النمطية (`SKILL.md` Progressive Loading)** | [`src/server/employee/skill-loader.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/tool-registry.ts) + 27 ملف `SKILL.md` في `src/server/employee/skills/{director,content,research,marketing-analyst}/` | تقسيم الخبرة التسويقية إلى 27 مهارة متخصصة تُقرأ ديناميكيًا عبر أداة `read_skill` لتقليل طول البرومبت ورفع دقة المخرجات. | **تحسين ممتاز يجب نقله فورًا** إلى `busmora-ai`! |
| **N-6** | **تعبئة الخارطة المسبقة (`AI Prefill`) وسؤال المدير السطري (`Ask Director`)** | [`src/server/roadmap/prefill.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/prefill.ts), [`ask-director.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/ask-director.ts) | `Prefill` يقترح إجابات أسئلة الـ Roadmap أوتوماتيكيًا من Brain؛ `Ask Director` يجاوب بجملة مقترحة على السؤال الصعب. | **`AI Prefill` ممتازة جدًا وتُضاف للمشروع النهائي**؛ أمّا `Ask Director` السطري لا يُغني عن `FR-52` (`Research this`). |
| **N-7** | **مراجعات التقدم النوعية وسجل التعلم (`Roadmap Check-ins & Learning Log`)** | [`src/server/roadmap/review.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/review.ts), `learning.ts`, [`RoadmapAdaptationPanels.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/roadmap/RoadmapAdaptationPanels.tsx) | نموذج Check-in لتقييم حالة الهدف (`Continue / Adjust / Pause / Change direction`) وحفظ الدروس في `roadmap_learning_log`. | تتعارض مع قرار `prd.md` بإلغاء المراجعات الدورية (`FR-47 Retired`)؛ تُحفظ كمرجع لـ Phase 3/4 فقط. |
| **N-8** | **بطاقة الإيضاح التدرجية (`ClarificationCard`) ولوحة التفكير الحية (`AgentCanvas`)** | [`ClarificationCard.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/ClarificationCard.tsx), [`AgentCanvas.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/AgentCanvas.tsx) | واجهات UX أنيقة لتجميع الأسئلة المتعددة ببطاقة خطوة بخطوة مع خيار "غير متأكد"، وعرض أنشطة الوكلاء الجانبية. | **تحسين UI/UX ممتاز يُنصح بتبنيه** في `busmora-web`. |

---

## 7. Missing Features from Final Requirements

> متطلبات أساسية موثقة في [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) و[`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md) وغير موجودة (أو موجودة كجداول فارغة) في `busmors-bolt`:

1. **تنفيذ المهام الطويلة الدائمة عبر Temporal + استرداد الأحداث (`FR-23`, `NFR-05`)**: الموظف v2 يسقط عند إغلاق الصفحة أو انتهاء الـ 300 ثانية.
2. **حد مهمتين نشطتين كحد أقصى عبر كل المحادثات + طابور FIFO (`FR-16`, `FR-53`, `AC-41`)**: أُلغي بالكامل في Migration `20261125000000`.
3. **طلب تمديد ميزانية البحث بموافقة المالك (`FR-27`, `AC-09`)**: Prototype يوقف البحث بصمت عند الحد ويعيد `partial` فقط.
4. **تحليل ملفات CSV / Excel (`FR-38–40`, `AC-14`, `AC-25`)**: الجداول `analysis_imports` و`metric_observations` موجودة في SQL فقط ولا يوجد أي parser أو واجهة رفع، كما أن `marketing-analyst` معطل برمجيًا في `director.ts#L320`.
5. **نشر صورة واحدة مرفوعة من المالك + التحقق من الوسائط (`FR-31`, `FR-33`, `AC-12`)**: جدول `media_assets` فارغ بالاستخدام، و`composio-provider.ts` ينشر نصوصًا فقط.
6. **بوابة المراجعة وحفظ الجلسات (`ReviewSession` & `postVersionId` strict matching — `FR-34`, `AC-50–52`)**: الاعتماد الجماعي لا يربط `postVersionId` في جلسة مراجعة محمية ضد التعديل المتزامن ولا يعيد مصفوفة نتائج تفصيلية بكل عنصر.
7. **تقويم المحتوى الكامل: عرض القائمة (`List View`) + زر `New Post` اليدوي + Drag & Drop (`FR-55`, `AC-48`)** + حجز النشر في الخادم حتى وقت الإطلاق (`PostReleaseWorkflow`) ومعالجة التأخير (`latenessAllowanceMinutes`).
8. **زر `Research this` بفتح محادثة/مهمة حقيقية + العودة بزر `Use in Roadmap` (`FR-52`, `AC-37`)**: جدول `question_research_links` متروك دون استخدام.
9. **البحث الدلالي بالمتجهات (Qdrant Vector Retrieval) + مسار التحكّم بالوثائق فقط للتقييم (`D-20`, `D-22`, `D-23`)**: Prototype يقرأ 200–500 حقيقة نصيًا فقط.
10. **تعلّم القواعد الإجرائية من تعديلات المالك (`Procedural Rules` — `D-43`)**: غير موجود.
11. **تصدير بيانات Brain الكاملة (`JSON/CSV/Markdown`) + الحذف العميق غير المتزامن + سجل منع الاستعادة (`FR-13`, `NFR-09`, `AC-15`)**: Prototype يقوم بحذف سطحي (`retired`) من العميل بدون تصدير شامل أو منع إعادة الاستيراد.
12. **التحقق من البريد الإلكتروني برابط + Google OIDC + ربط الحسابات الصريح (`FR-50`, `AC-31`, `AC-32`)**.
13. **اختيار اللغات الثلاث في واجهة المستخدم (`FR-44`, `AC-11`)**: `conversation_language` و`content_register` غير ظاهرتين في `AccountPreferences.tsx`.
14. **الإشعارات المرتبطة بالروابط العميقة (`Deep Links`) وختم القراءة (`FR-56`, `AC-55`)**: `NotificationCenter.tsx` يفتقد `subject_type`/`subject_id`.
15. **تطبيق التصميم المؤسسي المطلوب:** خط `IBM Plex Sans Arabic` + `shadcn/ui` + Radix UI + Tailwind v4 + Cloud KMS + خط أنابيب التقييم المنهجي (`24-case scenario library`).

---

## 8. Removed or Modified Features

| الـ Feature / العنصر | كيف تغيّرت أو أُزيلت في `busmors-bolt`؟ | الأثر على المنتج | المرجع في الكود/التوثيق |
|---|---|---|---|
| **جدولة المهام الدائمة (Task Queue & Agent Events)** | **أُزيلت** في الهجرة `20261125000000_drop_legacy_employee_agent.sql` واستُبدلت بمحادثة فورية streaming داخل طلب API. | **أثر سلبي خطير على الاعتمادية:** أي انقطاع للإنترنت أو إغلاق التبويب يقتل العمل البحثي. | [`20261125000000_drop_legacy_employee_agent.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261125000000_drop_legacy_employee_agent.sql) vs [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (FR-16, FR-23) |
| **ربط ونشر فيسبوك** | **تُعدّلت 3 مرات عبر المشروعين:** `prd.md` طلب Meta Graph API ← `11-execution-contract.md` عدّله إلى Playwright/Scrapling ← `busmors-bolt` نفّذه عبر **Composio** بجدولة مسبقة مباشرة عند فيسبوك (`published=false`). | Composio سهّل التجربة، لكنه نقل سلطة الحفظ/الجدولة إلى Meta مبكرًا فأفقدنا التحكم بإلغاء أو تعديل المنشور عبر Busmora `PostReleaseWorkflow`. | [`composio-provider.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/publishing/composio-provider.ts) vs [`11-execution-contract.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/11-execution-contract.md) vs [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) |
| **الاعتماد التلقائي لحقائق الزحف** | **تُعدّلت:** أُضيف في `20261119080000` مسار auto-approve لتقليل احتكاك Onboarding مقارنة بإصرار `prd.md` على موافقة صريحة (`FR-10`). | يزيد السرعة لكنه يخاطر بتسريب معلومات خاطئة عن أسعار أو خدمات النشاط إلى Brain مباشرة. | [`20261119080000_crawl_auto_approve.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261119080000_crawl_auto_approve.sql) vs `FR-10` |
| **خارطة الطريق: إحياء المراجعات الدورية واستبدال البحث العميق** | **تُعدّلت:** استُبدلت `Research this` (محادثة كاملة + `Use in Roadmap`) بـ `ask-director` المختصر، وعادت مراجعات التقدم الدورية رغم تقاعدها في PRD v2.0 (`FR-47`). | `ask-director` أسرع للأسئلة البسيطة، لكنه عاجز عندما يحتاج السؤال بحث سوق؛ والمراجعات الدورية تسبب ضوضاء. | [`ask-director.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/ask-director.ts), [`review.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/review.ts) vs `FR-47`, `FR-52` |
| **منصة X (Twitter سابقًا)** | **أُزيلت** في الهجرة `20261018002141_20261018200000_remove_x_platform.sql.sql` لصالح التركيز على Facebook (وInstagram مؤجلة). | **إزالة صحيحة تمامًا** وتتماشى 100% مع نطاق MVP في [`mvp-definition.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/strategy/mvp-definition.md) (التركيز على Facebook أولًا). | [`20261018002141_20261018200000_remove_x_platform.sql.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261018002141_20261018200000_remove_x_platform.sql.sql) |
| **وضع Admin داخل الواجهة** | **أُضيف** في Prototype (`/admin/promos`, `/admin/traces`) عكس قرار `BTD-ADR-16` في الأساسي (CLI + Langfuse فقط). | يُسهّل على الفريق غير البرمجي إصدار أكواد Beta، بينما تخزين Traces في Postgres يُضاعف الجهد مقارنة بـ Langfuse. | [`TraceExplorer.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/admin/TraceExplorer.tsx) vs [`BACKEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/BACKEND-TECHNICAL-DESIGN.md) |

---

## 9. Recommendations (Keep / Add / Modify / Remove)

> مرجعية القرارات: **المشروع الأساسي (`busmora-docs`) هو القاعدة المعمارية والمنتجية**، والجدول التالي يحدد بالضبط ماذا نُبقي، ماذا ننقل من Prototype إلى النهائي، ماذا نُعدّل، وماذا نحذف.

### 9.1 جدول القرارات التنفيذية

| التصنيف | العنصر / الميزة | المرجع في الملفات | السبب العملي والهندسي |
|---|---|---|---|
| **KEEP (من الأساسي)** | **المعمارية المنفصلة (`busmora-web` + `busmora-api` NestJS Sole Writer + `Temporal` + `busmora-ai` Python + Qdrant + KMS)** | [`SYSTEM-ARCHITECTURE.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/SYSTEM-ARCHITECTURE.md), [`BACKEND-TECHNICAL-DESIGN.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/BACKEND-TECHNICAL-DESIGN.md) | الضمان الوحيد لثبات المهام الطويلة (NFR-05)، عزل الأسرار (NFR-01)، وقابلية التوسع دون كوارث timeout أو تسريب صلاحيات. |
| **KEEP (من الأساسي)** | **قيد المهام النشطة `2` + FIFO Queue + Budget Extension بموافقة المالك (`awaiting_budget_approval`)** | [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (FR-16, FR-27, AC-09, AC-41) | يمنع حرق ميزانية الـ LLM ويجعل المالك شريكًا في التحكم بتعمق البحث. |
| **KEEP (من الأساسي)** | **تحليل CSV/.xlsx + نشر صورة واحدة + `ReviewSession` + List View + Manual Post + Drag/Drop** | [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (FR-31–40, FR-55) | فجوات وظيفية حرجة في Prototype تضعف القيمة اليومية لصاحب العمل في MENA. |
| **KEEP (من الأساسي)** | **تصدير Brain الكامل + الحذف العميق مع Deletion Suppression + Procedural Rules** | [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (FR-13, NFR-09), `D-43` | حماية حقوق بيانات المستخدم ومنع تكرار أخطاء الذكاء الاصطناعي. |
| **KEEP (من الأساسي)** | **Design System 3.0 الكامل (`Tailwind v4 + shadcn/ui + Radix + IBM Plex Sans Arabic`)** | [`DESIGN-SYSTEM.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/DESIGN-SYSTEM.md) | يرفع جودة العرض العربي وإتاحة الوصول (Accessibility) ويحافظ على هوية Cosmic Director. |
| **ADD (نقل من Prototype إلى النهائي)** | **1) هيكلة `Orchestrator → Director → Specialists` + نظام الـ `27 SKILL.md` المحملة تدريجيًا (`read_skill`)** | [`orchestrator.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agents/orchestrator.ts), [`director.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agents/director.ts), `src/server/employee/skills/**` | يقلل استهلاك التوكنز بنسبة كبيرة، يرفع جودة التخصيص التسويقي، ويفصل الأدوات لكل دور (`tool-registry`). يجب تفعيل `marketing-analyst` فوق نفس النموذج. |
| **ADD (نقل من Prototype إلى النهائي)** | **2) مكونات التفاعل: `ClarificationCard` (بطاقة خطوة بخطوة) + `AgentCanvas` + `BrainGraph` (`reactflow`)** | [`ClarificationCard.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/ClarificationCard.tsx), [`AgentCanvas.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/chat/AgentCanvas.tsx), [`BrainGraph.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/components/brain/BrainGraph.tsx) | تمنح المستخدم شعورًا فوريًا بوجود موظف حي ومنظم بدل شاشة دردشة جافة. |
| **ADD (نقل من Prototype إلى النهائي)** | **3) ميزة `AI Prefill` لأسئلة Roadmap + استخلاص `JSON-LD` السريع في الزحف** | [`prefill.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/prefill.ts), [`src/server/crawl.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/crawl.ts) | تقصّر وقت تعبئة الاستبيانات الاستراتيجية وتزيد دقة التقاط منتجات المتاجر (Shopify/WooCommerce/Salla/Zid). |
| **ADD (نقل مشروط بـ Feature Flag)** | **4) نظام Beta Promo Codes + QR + كوتا المهام الثقيلة (`heavy_task_runs`)** | [`heavy-tasks.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/quota/heavy-tasks.ts), [`PromoManager.tsx` specs](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/docs/plans/admin-promo-ui-status.md) | مثالي لإدارة الإطلاق التجريبي المغلق (Closed Beta) في مصر قبل تفعيل فواتير Paymob/Stripe في Phase 4، شرط أن يكون اختياريًا بـ Flag ولا يلغي Email Verification. |
| **MODIFY (تعديل ودمج)** | **1) ناقل النشر على فيسبوك (`SocialPublishAdapter`)** | [`composio-provider.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/publishing/composio-provider.ts) vs [`11-execution-contract.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/11-execution-contract.md) vs [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) | **تعديل النمط:** إبقاء Temporal `PostReleaseWorkflow` هو من يمسك الجدولة داخليًا حتى موعد النشر (لا إرسال `published=false` مسبقًا)، وعزل وسيلة التنفيذ خلف واجهة موحدة تبدأ بـ **Composio أو Playwright** مؤقتًا وتستقر على **Meta Graph API** عند اجتياز AC-30. |
| **MODIFY (تعديل ودمج)** | **2) مساعد أسئلة Roadmap (`FR-52`) + تنبيه `Brain Changed`** | [`ask-director.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/ask-director.ts), [`RoadmapExecutionDashboard.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/features/roadmap/RoadmapExecutionDashboard.tsx#L475-L483) | تحويل `ask-director` ليعمل مع تدفق **`Research this` + `question_research_links` + `Use in Roadmap`** الكامل، والاحتفاظ بمنطق اكتشاف تقادم خطوات Roadmap عند تعديل Brain. |
| **MODIFY (تعديل ودمج)** | **3) التسجيل والدخول (`Auth`)** | [`signup/route.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/app/api/auth/signup/route.ts) vs `FR-50` | إرجاع رابط تأكيد البريد الإلكتروني + Google OIDC + Explicit Account Linking، وإتاحة بوابة Promo/Phone فقط خلف Flag للـ Beta. |
| **REMOVE (استبعاد عن النهائي)** | **1) تنفيذ الموظف داخل HTTP Request لمدة 300s وحذف الـ Task Queue** | [`agent-runtime.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/employee/agent-runtime.ts), [`20261125000000_drop_legacy_employee_agent.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261125000000_drop_legacy_employee_agent.sql) | خطر إنتاجي كبير؛ يُستبدل بـ Temporal + `busmora-ai` Worker. |
| **REMOVE (استبعاد عن MVP)** | **2) جدول `admin_traces` في Postgres + صفحة `/ads` (Meta Ads) + `BYO AI Keys` للمستخدمين + مراجعات Roadmap الدورية (`Check-ins`)** | [`traces.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/admin/traces.ts), [`AdsReportPage.tsx`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/screens/AdsReportPage.tsx), [`key-actions.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/key-actions.ts), [`review.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/roadmap/review.ts) | - التتبع يكون في **Langfuse** (موجود أصلًا في المعمارية).<br>- `/ads` مؤجلة لـ **Phase 5 (`P5-01`)** حسب `prd.md`.<br>- `BYO Keys` غير عملي لجمهور SMB.<br>- `Check-ins` أُلغيت في `FR-47/FR-58`. |
| **REMOVE (استبعاد)** | **3) الاعتماد التلقائي الصامت لحقائق الزحف (`crawl_auto_approve`)** | [`20261119080000_crawl_auto_approve.sql`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/supabase/migrations/20261119080000_crawl_auto_approve.sql) | يخرق قاعدة ثقة Brain الصفرية (`AC-03`)؛ الاستبدال بـ `Approve All` صريح بعد معاينة الملخص. |

---

## 10. Final Decision & Implementation Roadmap

### 10.1 القرار المعماري والمنتجي النهائي

1. **المرجع الرئيسي للتنفيذ هو [`busmora-docs`](file:///home/mohamed/Mohamed/busmora/busmora-docs/README.md):** يُبنى المنتج النهائي بالمستودعات الأربعة (`busmora-web`, `busmora-api`, `busmora-ai`, `busmora-docs`) وبمعمارية **NestJS + Drizzle + Temporal + Python LangGraph/Scrapling + Qdrant + KMS**. لا ينبغي تطوير `busmors-bolt` ليصبح هو المنتج الإنتاجي النهائي مباشرة لأن بقاءه داخل طلبات HTTP المتزامنة وSupabase Direct Client يُصعّب ضمان النشر المجدول والمهام الطويلة والأمان المؤسسي.
2. **قيمة `busmors-bolt` الحقيقية هي مسرّع منتج وتجربة (UX & Agent Prompts Accelerator):** ننقل منه إلى المشروع النهائي:
   - عقلية الـ **27 ملف `SKILL.md`** وبنية `Orchestrator → Director → Specialists`.
   - مكونات التفاعل المصقولة: **`ClarificationCard`**, **`AgentCanvas`**, **`BrainGraph`**, و**`AI Prefill`**.
   - آلية **Beta Promo + Heavy-Task Quota** كـ Feature Flag جاهزة لإطلاق الموجة التجريبية المغلقة الأولى بأقل تكلفة حرق توكنز.
3. **قرارات حسم مطلوبة من المالك قبل بدء البرمجة (Open Decisions):**
   - **ناقل النشر الأول (Phase 2 Release):** حسم التضارب الموثق بين [`prd.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/core/prd.md) (**Meta Graph API**) و[`11-execution-contract.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/11-execution-contract.md) (**Playwright/Scrapling**) مع وجود تجربة ثالثة شغّالة في Prototype (**Composio**). *التوصية الهندسية:* استخدام `SocialPublishAdapter` يبدأ بـ **Composio (أو Playwright)** فورًا لإطلاق Beta، مع تشغيل التقديم على **Meta App Review (`AC-30`)** بالتوازي.
   - **تفعيل Beta Gate من اليوم الأول:** هل سيُطلق النهائي أولًا بـ Closed Beta Promo Gate + كوتا المهام الثقيلة كما في Prototype أم مفتوحًا بباقات تجريبية؟

---

### 10.2 خارطة طريق التنفيذ والنقل (Implementation Roadmap)

> مُواءَمة مع خطة الـ 16 أسبوعًا و99 مهمة (`T01`–`T99`) في [`planning/02-roadmap-and-schedule.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/02-roadmap-and-schedule.md) و[`planning/11-execution-contract.md`](file:///home/mohamed/Mohamed/busmora/busmora-docs/planning/11-execution-contract.md):

#### المرحلة 0 — تأسيس النواة والعقود (Weeks 1–3)
- تهيئة `busmora-api` (NestJS + Drizzle Schema الكامل شاملاً `tasks`, `review_sessions`, `media_assets`, `analysis_imports`, `question_research_links`, `deletion_suppressions`, `brain_procedural_rules`) + Cloud KMS + Temporal Cloud.
- تطبيق **Auth الكامل** وفق `FR-50` (Email Verification Link + Google OIDC + Explicit Account Linking) مع إضافة جدول وFlag اختياري لـ `promo_codes` + `heavy_task_runs` إذا تقرر إطلاق Closed Beta.
- تأسيس `busmora-web` بـ **Design System 3.0** (`Tailwind v4 + shadcn/ui + Radix + Inter + IBM Plex Sans Arabic` + ألوان Cosmic Director).

#### المرحلة 1 — الدماغ والزحف والهوية التجارية (Weeks 4–6)
- بناء `ai-crawl` بـ Python **Scrapling + Temporal** مع دمج **منطق استخلاص `JSON-LD` من [`src/server/crawl.ts`](file:///home/mohamed/Mohamed/busmora-bolt/busmors-bolt/src/server/crawl.ts)** (مع إبقاء اعتماد المالك الصريح للـ Proposals بدون auto-approve).
- بناء `Brain` في `busmora-api` + **Qdrant Sync** + الحذف العميق مع `deletion_suppressions` + التصدير الكامل (`JSON/CSV/MD`).
- نقل تجربة **`BrainGraph` (`reactflow`)** إلى `busmora-web` فوق `shadcn/ui` مع إظهار إعدادات اللغات الثلاث (`ui_language`, `conversation_language`, `content_register`) في Settings.

#### المرحلة 2 — الموظف الذكي والمهارات والمحلل (Weeks 7–10)
- بناء `busmora-ai` (`ai-http` + `ai-agent` عبر LangGraph + LiteLLM + Langfuse) مع فرض **حد 2 مهام نشطة + FIFO Queue** و**`awaiting_budget_approval`**.
- **نقل الـ 27 ملف `SKILL.md` وبروتوكول `Orchestrator → Director → Specialists`** من `busmors-bolt` مع:
  - تفعيل **`marketing-analyst`** فعليًا وربطه بـ CSV/.xlsx Parser حتمي (`analysis_imports` + `metric_observations` — FR-38–40).
  - إضافة مسار **Control Route (Documents-only)** لتشغيل مكتبة التقييم (`24-case scenario library`).
- **نقل مكونات UI من `busmors-bolt`:** `ClarificationCard` و`AgentCanvas` مرتبطة بأحداث `SSE + Replay` و`NotificationCenter` بالروابط العميقة.

#### المرحلة 3 — التقويم، المراجعة، والنشر الموثوق + Roadmap (Weeks 11–14)
- بناء التقويم الشامل في `busmora-web`: **Month / Week / List View + Drag & Drop + زر `New Post` + رفع صورة واحدة (`media_assets`)** + جلسة المراجعة **`ReviewSession` (`postVersionId`)**.
- بناء **Temporal `PostReleaseWorkflow`** (الحجز داخل Busmora حتى لحظة الإطلاق + `latenessAllowanceMinutes`) وربطه عبر `SocialPublishAdapter` (Composio/Playwright كمرحلة انتقالية + استكمال Meta App Review `AC-30`).
- بناء **Roadmap** بـ Adaptive Discovery + **نقل `AI Prefill` من Prototype** + تفعيل **`Research this` ↔ `Use in Roadmap` (`question_research_links`, FR-52)** + تنبيه `Brain Changed` (دون إحياء Check-ins الدورية المُلغاة).

#### المرحلة 4 — التحقق، التقييم، وما بعد MVP (Weeks 15–16 ثم Phase 4–5)
- تشغيل اختبارات التقييم المنهجية (`Treatment vs Control` عبر 24 سيناريو) واختبارات E2E الحرجة (استرداد المهام عند إعادة التشغيل، أمان KMS/Tenant Isolation).
- **(Phase 4 لاحقًا):** خطط الاشتراك والدفع (Paymob/Stripe) وتنبيهات حدود الاستخدام.
- **(Phase 5 لاحقًا):** نقل وإعادة استخدام تجربة **`Meta Ads Reporting` (`/ads`)** التي جُربت مبكرًا في `busmors-bolt` بعد نضج المحرك الأساسي.
