# Product Marketing Context — پرپیکس (PerPix)

**Document version:** v8 (Recorded founder decision: API section displays prices in USD per 1M LLM tokens and hides internal wallet tokens; Toman only where needed)
**Last updated:** 2026-12-26

> **قاعده مهم برای ایجنت‌های بعدی:** هر ادعا در این سند با برچسب **`[تأییدشده]`** (مستقیم از کدبیس یا منبع رسمی/بنیان‌گذار) یا **`[فرضیه]`** (نیازمند داده واقعی فروش یا راستی‌آزمایی) مشخص شده است. **هرگز فرضیه‌ها را به‌عنوان واقعیت قطعی یا شعار بازاریابی منتشر نکنید.**

## Product Overview
**One-liner:** `[تأییدشده]` پلتفرم هوش مصنوعی ایرانی برای ساخت عکس و ویدیو، زیرنویس فارسی هوشمند (وب + اندروید) و دسترسی PAYG به API مدل‌های زبانی و چندوجهی با پرداخت ریالی.
**What it does:** `[تأییدشده]` پرپیکس ۳ خط محصولی زیر یک برند و یک کیف پول دارد: (۱) استودیوی تولید عکس و ویدیو، (۲) استودیوی زیرنویس و تدوین فارسی (وب + اپ اندروید)، و (۳) API یکپارچه توسعه‌دهندگان.
**Product category:**
- وب و اندروید: استودیوی زیرنویس و تولید محتوای هوش مصنوعی
- خط API: درگاه (Gateway) تجمیع API مدل‌های هوش مصنوعی با پرداخت ریالی
**Product type:** B2C / Prosumer SaaS + Developer API (PAYG) + اپ اندروید (`studio` edition برای بازار/مایکت و APK مستقیم)
**Business model:**
- `[تأییدشده]` وب‌اپ: اشتراک (`core` و `caption`) + کیف پول اعتباری (`usdmicro` / توکن کیف پول)
- `[تأییدشده]` API توسعه‌دهندگان: پرداخت بر اساس مصرف بدون اشتراک (PAYG روی اسکوپ‌های API)
- `[تأییدشده]` بیلدهای استور اندروید (بازار/مایکت): فروش داخل اپ هنوز فعال نیست (`#sales` = `none`)

## Critical Business Risks (پیش از هر کمپین و تصمیم بزرگ!)
1. **ریسک حقوقی و تأمین بالادست (Upstream Region Policy) — `[تأییدشده با متن رسمی]`:**
   - **Anthropic:** ایران در فهرست مناطق پشتیبانی‌شده (`anthropic.com/legal/supported-regions`) نیست؛ نسخه فعلی از **۱۲ نوامبر ۲۰۲۶** اجرا می‌شود. *(اصلاح: ادعای قبلی درباره وجود جمله «ردیابی فروش مجدد» در صفحه رسمی پیدا نشد و پس گرفته می‌شود.)*
   - **OpenAI:** ایران در فهرست کشورها (`developers.openai.com/api/docs/supported-countries`) نیست و قرارداد خدمات (`openai.com/policies/services-agreement/`) فروش مجدد دسترسی حساب، انتقال کلید و ارائه سرویس بیرون از آن فهرست را منع می‌کند.
   - اگر مدل‌ها از واسطه‌ای مثل KIE گرفته می‌شوند، طرف قرارداد فرق دارد، ولی کاربر نهایی همچنان در منطقه پشتیبانی‌نشده است. **پیش از هر کمپین روی «Claude Code بدون VPN»، این موضوع باید با مشاور حقوقی روشن شود.**
2. **ریسک تداوم کسب‌وکار در اختلالات گسترده اینترنت ایران — `[تأییدشده]`:**
   - قطعی‌های گسترده ۲۰۲۶ نشان داد وابستگی به اینترنت بین‌الملل یک ریسک ساختاری کسب‌وکار است که صرفاً با «افزودن یک دامنه دوم» حل نمی‌شود.
3. **ریسک عدم شفافیت تقاضا (نبود داده قیف) — `[تأییدشده]`:**
   - هنوز ۵ عدد واقعی قیف (ثبت‌نام ← اولین کار ← صفحه قیمت/شارژ ← رفتن به درگاه ← پرداخت موفق) استخراج نشده است؛ بنابراین نمی‌توانیم ادعا کنیم مشکل «نیاز بازار نیست».

## Target Audience
**Segments — `[فرضیه — نیازمند تأیید با مصاحبه و داده فروش]`:**
1. سازندگان محتوا، تدوین‌گران، یوتیوبرها و ادمین‌های اینستاگرام (استودیو زیرنویس فارسی)
2. برنامه‌نویسان و توسعه‌دهندگان ایرانی (خط API — **مشروط به روشن شدن ریسک تأمین**)
3. فریلنسرها و تیم‌های کوچک محصول/اتوماسیون

**Decision-makers:** عمدتاً فردی / Self-serve.
**Primary use case:** `[تأییدشده از گزارش بنیان‌گذار]` تا امروز پرداخت واقعی فقط برای **زیرنویس فارسی (`caption`)** و **API** ثبت شده است.
**Jobs to be done:** `[فرضیه — نیازمند مصاحبه با حداقل ۱۰ کاربر ثبت‌نام‌کرده]`
- تولید زیرنویس فارسی تمیز و آماده انتشار با پرداخت ریالی
- دسترسی پایدار به API مدل‌های هوش مصنوعی با هزینه قابل‌کنترل و سقف خرج

## Personas
`[فرضیه — تا زمانی که مصاحبه واقعی انجام نشده از ساخت پرسوناهای قطعی خودداری شود.]`

## Problems & Pain Points
**Confirmed signals (فقط داده‌های واقعی بنیان‌گذار و کدبیس):**
- `[تأییدشده]` کاربران ثبت‌نام می‌کنند ولی پول نمی‌دهند و پیام پشتیبانی نمی‌دهند (ریزش خاموش).
- `[تأییدشده]` در استودیو، پنل «ویدیوی جدید» (`CreateDesignPanel` / `CreateCaptionOptions`) وقتی سهمیه روزانه تمام می‌شود (`REACHED`) دکمه ارتقا ندارد. *(اصلاح: `AutoCaptionPanel` داخل استودیو دکمه ارتقا دارد؛ نسخه‌های استور هم عمداً چیزی نمی‌فروشند.)*
- `[تأییدشده]` در کل اپ فقط ۳ رویداد آنالیتیکس ثبت می‌شود (`checkout_view`، `checkout_pay`، `purchase_paid`) و `trackEvent()` پیش از بارگذاری Clarity رویدادها را گم می‌کند.
- `[تأییدشده]` `/api/v1/llm-gateway` در `FLOW_PREFIXES` نیست.
- `[تأییدشده — تصمیم محصولی، نه باگ]` طبق docstring رسمی بک‌اند (`subscription/application/query_service.py:181`)، هر اشتراک پولی (حتی `caption`) عمداً همه مدل‌های عکس و ویدیو را باز می‌کند.
- `[اصلاح مهم — قبلاً اشتباه ثبت شده بود]` **موجودی صفر باگ نیست:** بک‌اند پیش از ساخت مبلغی را رزرو می‌کند و با موجودی آزاد کمتر رد می‌کند (`wallet/infrastructure/database/repository.py:232, 259`). پنهان کردن دکمه شروع ساخت در `payment/result/page.tsx` **درست است** و صرفاً کامنت داخل `wallet-balance.ts` قدیمی است.
- `[اصلاح مهم]` **پیام «اول اشتراک بخر» (`SubscriptionRequiredStep`) عملاً هیچ‌وقت نمایش داده نمی‌شود:** پنجره شارژ (`WalletChargeFlow`) فقط یک فراخوان دارد (`sidebar/index.tsx:79`) و آن هم همیشه `requiresSubscription={false}` می‌فرستد.
- `[اصلاح قیف]` از ۵ عدد قیف، **عدد ۳ (باز کردن صفحه قیمت یا پنجره شارژ)** در دیتابیس ثبت نمی‌شود و آنالیتیکس فقط صفحه `checkout` را می‌بیند؛ برای دیدنش باید رویداد کلاینت اضافه کرد.
**Unverified hypotheses:**
- `[فرضیه]` کاربران به‌دلیل ابهام واحد «توکن کیف پول» یا نبود نمایش مالیات پیش از خرید **اشتراک** منصرف می‌شوند. *(اصلاح: برای **شارژ کیف پول**، مبلغ نهایی با مالیات پیش از ارسال فرم در `TopupDiscountHint` نمایش داده می‌شود، به شرط رسیدن استعلام قیمت.)*
- `[فرضیه]` کاربران در انتخاب بین `core` و `caption` گیج می‌شوند.
- `[فرضیه]` لینک پشتیبانی روی سایت واقعی خالی/مرده است (**فقط در `.env` محلی خالی دیده شد؛ روی production باید مستقیم تست شود**).

## Competitive Landscape
**Direct — زیرنویس فارسی (بسیار مهم؛ پیش‌تر جا افتاده بود!) — `[تأییدشده]`:**
- **فارس‌آوا** (`live.farsava.com/subtitle-generator/`)
- **ساب‌ساز** (`subsaz.net`) — تست رایگان بدون ثبت‌نام (تا ۳ ویدیو زیر ۳ دقیقه) + ۲۰ دقیقه هدیه بعد از ثبت‌نام + بسته‌های دقیقه‌ای بدون انقضا (پرداخت به ازای مصرف، نه اشتراک ماهانه)
- **کپ‌سینک** (`capsync.app/pricing/`) — زیرنویس خودکار ریلز/شبکه‌های اجتماعی با پلن رایگان محدود و اشتراک ماهانه/سالانه
- **کپزی** (`capzy.app`) — ابزار زیرنویس خودکار شبکه‌های اجتماعی

**Direct — خط API ایران — `[تأییدشده]`:**
- **AvalAI** (`avalai.ir` / `chat.avalai.org`) — اعتبار هدیه تا **۵۰۰٬۰۰۰ تومان** (۲۰۰ هزار عمومی + ۳۰۰ هزار مدل‌های منتخب، ۷ روزه، یک بار به ازای شماره) + ۴۴۰+ مدل و ۰٪ کارمزد پایه روی اکثر مدل‌ها
- **Liara AI** (`liara.ir`) — برند قوی، فاکتور رسمی، مدل پلن ماهانه + توکن
- **ArvanCloud AIaaS** (`arvancloud.ir`) — سازمانی، Guardrails، فاکتور رسمی
- **MetisAI** (`metisai.ir`) — سازگار با ابزارهای کدنویسی و No-Code
- **GapGPT** (`gapgpt.app`) — چت‌بات کاربری + پنل API مجزا
- **TalkBot** (`talkbot.ir`) — بسته‌محور (دوره‌ای)

**Global reference:**
- **OpenRouter** (`openrouter.ai`) — ۰٪ مارکاپ روی توکن، **۵.۵٪ کارمزد شارژ اعتبار** (بیزینس ۸٪)

## Differentiation
- `[تأییدشده در کد]` تجربه راه‌اندازی ۱۰ ابزار کدنویسی در `/developers` با فایل کانفیگ جدا و تشخیص زنده اتصال.
- `[تأییدشده در کد]` پرداخت PAYG برای API بدون اجبار اشتراک.
- `[تأییدشده در کد]` رزرو و آزادسازی هزینه خطا (`RELEASED` = ۰ تومان) + سقف روزانه/ماهانه/کل روی هر کلید.
- `[تأییدشده در کد]` یک کیف پول مشترک برای LLM + زیرنویس فارسی + عکس/ویدیو.
- **ممنوعیت ادعاهای بی‌سند:** شعارهای «تنها API ریالی»، «بی‌رقیب در زیرنویس فارسی» و «ارزان‌تر از رسمی» (تا وقتی مدرک و مقایسه به‌روز نباشد) نباید استفاده شوند.

## Objections
| Objection | Response (صادقانه و دقیق) |
|-----------|--------------------------|
| «پرامپت و کدم ذخیره می‌شه؟» | پرپیکس متن پرامپت و خروجی LLM را ذخیره یا لاگ نمی‌کند (فقط متادیتای مالی نگه داشته می‌شود). **پروایدر بالادست سیاست خودش را دارد.** فایل‌های استودیو و خروجی تصویر/ویدیو تا ۷ روز ذخیره می‌شوند. |
| «اگر درخواست خطا بدهد پولم می‌رود؟» | هزینه موقتاً رزرو می‌شود و در خطا/timeout/خروجی صفر آزاد می‌شود (`RELEASED` = ۰ تومان). |
| «فاکتور رسمی شرکتی می‌دهید؟» | فعلاً خارج از اسکوپ است. |

**Anti-persona:** `[فرضیه]` سازمان‌های نیازمند فاکتور رسمی کد اقتصادی و SLA حقوقی اختصاصی.

## Switching Dynamics
`[فرضیه — نیازمند ۱۰ مصاحبه واقعی قبل از پر کردن]`

## Customer Language
**How they describe the problem:** `[تکمیل شود — هنوز هیچ نقل‌قول واقعی از مشتری جمع نشده]`
**How they describe us:** `[تکمیل شود]`
**Words to use:** پرداخت ریالی، سقف خرج روزانه، خطا = ۰ تومان، بدون ذخیره پرامپت LLM توسط پرپیکس
**Words to avoid:** «ZDR سرتاسری»، «تنها API ریالی»، «بی‌رقیب»، «حذف نویز از طریق API»، «Whisper در Studio API» (مدل Gemini است)، «پرامپت اصلاً جایی ذخیره نمی‌شود» (باید سیاست پروایدر بالادست ذکر شود)، **«توکن کیف پول» در بخش API (`/api` و `/developers`)**
**Glossary:**
| Term | Meaning |
|------|---------|
| `$/1M` توکن | **تصمیم قطعی بخش API:** واحد اصلی نمایش قیمت مدل‌ها در `/api` و `/developers` (دلار به ازای ۱ میلیون توکن متن)؛ تومان فقط جاهایی که لازم است (شارژ/پرداخت، نرخ تبدیل، معادل تقریبی) نمایش داده می‌شود |
| توکن کیف پول | فقط واحد اعتباری داخلی اپ (`1,000 usdmicro`) — **در بخش API استفاده نشود** تا با توکن متن LLM قاطی نشود |
| `RELEASED` | درخواست ناموفق که رزرو آن آزاد شده و هزینه نهایی ۰ است |
| `SETTLED` | درخواست موفق که هزینه آن از کیف پول کسر شده |

## Brand Values (پیشنهادی — نیازمند تأیید بنیان‌گذار)
**1. «اگر کار نکرد، پولی کم نمی‌شود.»**
*Costs us:* `[تکمیل شود توسط بنیان‌گذار]`
**2. «صداقت درباره حریم خصوصی و ذخیره‌سازی.»**
*Costs us:* `[تکمیل شود توسط بنیان‌گذار]`
**3. «بدون اجبار به اشتراک برای مصرف API.»**
*Costs us:* از دست دادن درآمد ثابت اشتراک روی کاربران API.

## Brand Voice
| Attribute | Means | Doesn't mean | Example line (`fa.json`) |
|-----------|-------|--------------|--------------------------|
| خودمونی (`تو`) | مستقیم و ساده حرف می‌زند | لوس یا پر از ادعا | «پاسخ کوتاه و بی‌تعارف به سوال‌هایی که قبل از وصل کردن کلید می‌پرسی.» |
| شفاف | محدودیت و سیاست واقعی را می‌گوید | شعار بدون مدرک | `[بازنویسی شود: حذف ادعاهای بی‌سند]` |

## Proof Points
**Metrics:** `[تکمیل شود — ۵ عدد واقعی قیف هنوز از دیتابیس استخراج نشده است]`
**Customers:** `[تکمیل شود]`
**Testimonials:** `[تکمیل شود]`

## Goals
**Business goal:** پیش از هر کمپین و فیچر جدید: (۱) روشن‌کردن ریسک تأمین/حقوقی API، (۲) استخراج ۴ عدد موجود قیف از دیتابیس + افزودن رویداد برای باز کردن قیمت/شارژ، (۳) رفع **دکمه ارتقا در پنل «ویدیوی جدید»** و تست لینک پشتیبانی روی سایت واقعی، و (۴) مصاحبه با ۱۰ کاربر ثبت‌نام‌کرده. *(مورد موجودی صفر از فهرست باگ‌ها حذف شد.)*

## Learnings
*تنها درس‌های تأییدشده و مستند. فرضیه‌ها اینجا ثبت نمی‌شوند.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| 2026-12-22 | اشتراک اجباری (`426`) روی API مانع فروش بود چون رقبا بدون اشتراک شروع می‌کنند | حذف `426` روی `PAYG_API_SCOPES` | API / Pricing | active |
| 2026-12-26 | کل اپ فقط ۳ رویداد آنالیتیکس ثبت می‌کند (`checkout_view`, `checkout_pay`, `purchase_paid`) و بدون استخراج ۵ عدد قیف از دیتابیس، ریشه‌یابی دقیق ممکن نیست | بررسی مستقیم `apps/app/src/` | Analytics / Growth | active |
| 2026-12-26 | در استودیو، `AutoCaptionPanel` دکمه ارتقا دارد و فقط پنل «ویدیوی جدید» (`CreateDesignPanel` / `CreateCaptionOptions`) در `REACHED` آن را ندارد (نسخه‌های استور عمداً نمی‌فروشند) | `auto-caption-button.tsx`, `quota-status.tsx`, `create-caption-options.tsx` | Studio | active |
| 2026-12-26 | پنهان کردن دکمه ساخت در موجودی صفر **درست است** (بک‌اند رزرو مثبت می‌گیرد و رد می‌کند: `repository.py:232, 259`)؛ کامنت `wallet-balance.ts` قدیمی است | `perpix-core-api` wallet repository | Checkout / Generation | active |
| 2026-12-26 | باز شدن همه مدل‌ها روی هر اشتراک پولی (حتی `caption`) **تصمیم عمدی قیمت‌گذاری در بک‌اند است**، نه باگ | `subscription/application/query_service.py:181` | Pricing / Packaging | active |
| 2026-12-26 | `SubscriptionRequiredStep` («اول اشتراک بخر») عملاً هیچ‌وقت دیده نمی‌شود چون تنها فراخوان `WalletChargeFlow` همیشه `requiresSubscription={false}` می‌فرستد | `sidebar/index.tsx:79` | Wallet | active |
| 2026-12-26 | **تصمیم قطعی بنیان‌گذار برای بخش API:** قیمت‌ها، سقف‌ها، موجودی و مصرف در `/api` و `/developers` به **دلار (`$`)** و نرخ مدل‌ها به **`$/1M` توکن متن** نمایش داده شوند؛ هیچ اشاره‌ای به «توکن کیف پول» نشود و تومان فقط جاهایی که لازم است (شارژ/پرداخت، نرخ تبدیل، معادل تقریبی) نمایش داده شود | تصمیم مستقیم بنیان‌گذار (کد فعلی `money.ts` هنوز دلار را مخفی می‌کند و باید بعداً اصلاح شود) | API / Developers / Pricing / Copywriting | active |
| 2026-12-26 | بازخوانی کد به نقطه بازده نزولی رسیده؛ اولویت بعدی خارج از کد است: (۱) مشاور حقوقی روی ریسک تأمین API، (۲) اعداد قیف دیتابیس، (۳) تست سایت واقعی، (۴) مصاحبه با کاربران ثبت‌نام‌کرده | جمع‌بندی بازبینی‌های پی‌درپی | Strategy / Process | active |
| 2026-12-26 | در شارژ کیف پول، مالیات پیش از ارسال فرم در `TopupDiscountHint` نمایش داده می‌شود (اگر استعلام برسد) و روی دکمه‌های آماده فقط پیش از انتخاب قیمت تومانی نیست؛ متن `scopes.planHint` درست است؛ بنر ارتقای استودیو فقط برای کاربر رایگان است (فقط دکمه‌های ارتقای کنار سهمیه پلن را چک نمی‌کنند) | بازبینی نهایی کد | Wallet / Developers / Studio | active |
| 2026-12-26 | از ۵ عدد قیف، باز کردن صفحه قیمت یا پنجره شارژ در دیتابیس ثبت نمی‌شود و نیاز به افزودن رویداد کلاینت دارد | بررسی آنالیتیکس (`checkout_view` تنها رویداد است) | Analytics | active |
| 2026-12-26 | زیرنویس فارسی رقبای واقعی دارد (فارس‌آوا، ساب‌ساز، کپ‌سینک، کپزی) و هدیه AvalAI تا ۵۰۰ هزار تومان است (نه ۲۰۰ هزار) | بررسی صفحات رسمی رقبا | Strategy / Competitive | active |
| 2026-12-26 | خطاهای ممیزی قبلی اصلاح شدند: `codex.ts` با `perpix.config.toml` درست است، `claude-haiku-5-5` واقعی است، شارژ کیف پول پنجره تأیید دارد و `SubscriptionRequiredStep` در `WalletChargeFlow` استفاده می‌شود | راستی‌آزمایی مستندات رسمی Codex و کدبیس | Docs / Engineering | active |
| 2026-12-26 | پیشنهاد «تأیید خودکار فیش واریزی با Vision» خطرناک است و حذف شد (جعل فیش بانکی و هشدار پلیس فتا) | هشدار رسمی پلیس فتا | Product / Safety | active |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v8 (2026-12-26) — Locked founder pricing-display decision for API (`/api` & `/developers`): USD per 1M LLM tokens, never mention internal wallet tokens, show Toman only where needed.
- v7 (2026-12-26) — Final code-audit pass: corrected wallet-charge tax disclosure, preset Toman wording, `scopes.planHint` accuracy, and free-only Studio upgrade banner; shifted next focus to DB/prod/legal/users.
- v6 (2026-12-26) — Verified backend rules in `perpix-core-api`: retracted zero-balance bug (stale frontend comment in `wallet-balance.ts`), reclassified `allowed_models` as intentional pricing policy, noted `SubscriptionRequiredStep` is practically unreachable (`sidebar/index.tsx:79` passes `false`), and noted funnel step 3 (opening pricing/charge) is not logged in DB.
- v5 (2026-12-26) — Second-pass review: scoped `REACHED` missing-CTA to New Video panel only, added official OpenAI policy, retracted Anthropic reseller-tracking sentence, noted `trackEvent` drop and missing `llm-gateway` flow prefix.
- v4 (2026-12-26) — Corrected false audit claims (`codex.ts`, `claude-haiku-5-5`, wallet confirmation dialog, `SubscriptionRequiredStep`, local-only `.env` support note), added critical Anthropic/region supply-chain risk, added Persian subtitle competitors (`فارس‌آوا`, `ساب‌ساز`, `کپ‌سینک`, `کپزی`), updated AvalAI gift to 500k Toman, removed unbacked slogans and Vision receipt idea, and labeled verified vs hypothesis items.
- v3 (2026-12-26) — Completed full forensic audit across Auth/SEO, Studio, Generation/Pricing/Checkout/Wallet, Developers/API, Analytics/Support, and Admin; logged in `docs/FULL_FUNNEL_FORENSIC_AUDIT.md`.
- v2 (2026-12-26) — Added real sales diagnosis (silent post-signup drop-off, paid traction only in Caption & API) and verified paywall/wallet/pricing blockers found in code.
- v1 (2026-12-26) — Initial context auto-drafted from codebase and `docs/api/*`.
