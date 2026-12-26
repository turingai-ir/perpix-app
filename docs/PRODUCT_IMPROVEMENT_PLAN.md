# برنامه اجرایی بهبود محصول پرپیکس (بسته‌های کاری)

> **تاریخ:** دی ۱۴۰۵ (2026-12-26)  
> **هدف:** رفع مشکلات تأییدشده محصول در **۵ بسته مستقل و قابل‌تست** — بدون نیاز به منتظرماندن برای کوئری دیتابیس و بدون ساخت فیچرهای بزرگ بی‌پشتوانه.  
> **قواعد ثابت (مطابق `AGENTS.md` و `EDITIONS.md`):** ظاهر واحد وب و اندروید، رعایت `edition-boundary.test.ts`، استفاده از `@perpix/ui` و بودجه `glass`، بدون تغییر بک‌اند مگر صریحاً لازم شود.  
> **اسناد مکمل:** [ROADMAP.md](./ROADMAP.md) · [FULL_FUNNEL_FORENSIC_AUDIT.md](./FULL_FUNNEL_FORENSIC_AUDIT.md)

---

## بسته ۱ — پرداخت، قیمت‌گذاری و اعتماد *(انجام شد — در انتظار تأیید/کامیت)*
- [x] **صفحه نتیجه پرداخت (`payment-result-page.tsx` + `payment-receipt.tsx`):**
  - افزودن دکمه کپی کد پیگیری (روی `PaymentReceipt` با بازخورد ۲ ثانیه‌ای «کپی شد»)
  - افزودن لینک مستقیم به `/profile/payments` در وضعیت `failed`/`review`/`processing`
  - افزودن لینک پشتیبانی (با fallback ایمیل `mailto:support@perpixai.ir` در `support-link.ts` و لینک ایمیل با کد پیگیری روی صفحه نتیجه)
- [x] **حفظ پنجره قیمت/شارژ تا تأیید درگاه:** `use-pricing.ts` و `wallet-charge-flow.tsx` پنجره را قبل از باز شدن دیالوگ تأیید مالیات نبندند (اگر کاربر منصرف شد به همان جا برگردد).
- [x] **شفافیت مالیات در خرید اشتراک:** اشاره صریح به «+ مالیات در مرحله تأیید» پیش از ساخت تراکنش در `pricing-plan-price.tsx` (مشترک بین شیت قیمت و `checkout-page.tsx`).
- [x] **اصلاح دیالوگ شارژ کیف پول (`token-amount-step.tsx`):**
  - تغییر برچسب گمراه‌کننده «دیدن مبلغ نهایی» به «ادامه و تأیید مبلغ»
  - اصلاح دکمه retry تا `type="button"` باشد و هم‌زمان `onClick` و `type="submit"` اجرا نکند
  - نمایش معادل تومانی تقریبی روی دکمه‌های آماده از طریق `/api/v1/currency-exchange-rate`
- [x] **لینک قوانین و پشتیبانی** کنار دکمه خرید در شیت قیمت (`pricing.tsx`)، چک‌اوت (`checkout-page.tsx`) و دیالوگ شارژ (`token-amount-step.tsx`) از طریق `LegalLink` و `supportMailto` (مدیریت `isStoreBuild()` و `isNativeCapacitor()` درون `LegalLink`).

**اعتبارسنجی بسته ۱:** typecheck (`perpix-i18n compile && tsrs -b`) پاس · `edition-boundary.test.ts` (1/1) پاس · `vp lint` (0 error) · Playwright `payment-checkout.spec.ts` (5/5) پاس. *(بررسی چشمی/تست اختصاصی `PaymentResultPage` و `pricing.tsx` در عرض ۳۶۰/۳۹۰px انجام نشده است.)*

---

## بسته ۲ — استودیو زیرنویس فارسی *(انجام شد — در انتظار تأیید/کامیت)*
- [x] **وضعیت `tooLong` (`quota-status.tsx`):** افزودن دکمه ارتقا وقتی ویدیو از سقف پلن بلندتر است و `onUpgrade` فعال است.
- [x] **هشدار سقف خروجی پیش از ساخت زیرنویس (`create-design-panel.tsx`):** استفاده مجدد از `useExportLimits` و نمایش هشدار شفاف وقتی مدت ویدیو از `maxSeconds` پلن فعلی بیشتر است.
- [x] **اطلاع‌رسانی ویدیوی گالری (`create-design-panel.tsx`):** توضیح روشن برای ویدیوی گالری که وجود صدا (و در صورت نبود متادیتا، مدت ویدیو) پس از باز شدن بررسی می‌شود.
- [x] **تمیزتر کردن شیت خروجی (`export-panel.tsx`):** بستن پیش‌فرض آکاردئون `advanced` (`defaultValue={[]}`).
- [x] **دکمه ارتقای کنار سهمیه (`create-caption-options.tsx` / `auto-caption-button.tsx`):** پنهان کردن `onUpgrade` وقتی کاربر روی بالاترین پلن (`tiers.status === "top"`) یا بیلد استور است.
- [x] **پاک‌کردن `sentSound` در HTTP `404` (`use-video-words.ts`):** جلوگیری از تکرار خطای UUID منقضی‌شده و اصلاح متن `features.studio.caption.expired` تا به فایل صوتی استخراج‌شده یا ویدیو اشاره کند.

**اعتبارسنجی بسته ۲:** typecheck پاس · `edition-boundary.test.ts` (1/1) · `transcript-quota.test.ts` (7/7) · `export-limits.test.ts` (2/2) · `vp lint` روی ۶ فایل: `0 warnings, 0 errors`. *(بررسی چشمی/Playwright شیت استودیو انجام نشده است.)*

---

## بسته ۳ — ساخت عکس و ویدیو *(انجام شد — در انتظار تأیید/کامیت)*
- [x] **فهرست انتخاب مدل عکس (`model-discovery.tsx`):** نمایش قیمت/بازه قیمت هر مدل از `min_cost`/`max_cost` کنار نامش.
- [x] **جایگزینی آیکون پنهان `$` در Image Studio (`model-token-price-tooltip.tsx`):** نمایش inline هزینه (`CoinsIcon` + توکن) همراه با `Popover` جزئیات، و اصلاح `image-prompt-actions.tsx` تا عرض دکمه قیمت روی موبایل فشرده نشود.
- [x] **پاس‌دادن `suggestedAmountTokens`** از `use-generation-prompt-box.ts` به `use-generation-form-submit.ts` هنگام باز کردن دیالوگ شارژ از کمبود موجودی (اختلاف `estimatedCostUsdmicro - balance`).

**اعتبارسنجی بسته ۳:** typecheck پاس · `vp lint` روی ۵ فایل: `0 errors` (۳ هشدار از قبل موجود). *(بررسی چشمی فرم ساخت تصویر و ویدیو انجام نشده است.)*

---

## بسته ۴ — بخش API و توسعه‌دهندگان (`/api` و `/developers`) *(انجام شد — در انتظار تأیید/کامیت)*
- [x] **قیمت دلاری `$/1M` توکن متن و حذف «توکن کیف پول»** — انجام و کامیت شد (`ddf10d39` + `24/24` Playwright پاس).
- [x] **نرمال‌سازی `gateway.ts`:** افزودن `normalizeGatewayBaseUrl` و حذف `/v1` انتهایی از `VITE_LLM_GATEWAY_URL` همراه با تست واحد.
- [x] **فوتر حداقلی روی `/api`:** افزودن لینک قوانین، حریم خصوصی و ایمیل پشتیبانی به `public-api-landing-page.tsx` + اصلاح `primaryCta` به «ساخت کلید API» تا صادقانه باشد.
- [~] **تفکیک `Sonnet` و `Opus` در `claude-code.ts`:** فعلاً عمداً نگه داشته شد؛ چون انتخابگر مدل مجزای Opus وجود ندارد و حدس خودکار مدل گران‌تر بدون انتخاب کاربر می‌تواند هزینهٔ ناخواسته ایجاد کند (تست `tools.test.ts` هم صریحاً رفتار فعلی را قفل کرده است).
- [x] **راهنمای مسیرهای غیر-LLM (`custom-key-dialog.tsx`):** نمایش مسیرهای واقعی تأییدشدهٔ `api.ts` (`studio`، `ai-task`، `file-manager`، `ai-registry`) هنگام انتخاب هر کدام از اسکوپ‌ها.

**اعتبارسنجی بسته ۴:** typecheck پاس · `developers/model/` (`5/5` فایل، `23/23` تست) پاس · `vp lint` روی ۴ فایل: `0 errors` (۲ هشدار از قبل موجود). *(اجرای مجدد Playwright `src/features/developers/_tests/` پس از تغییرات انجام نشده است.)*

---

## بسته ۵ — ورود، صفحه اصلی و سئو *(بخش‌های کوچک انجام شد — تصمیم لندینگ `/` منتظر تأیید)*
- [~] **تأخیر `600ms` پس از ورود (`login-page.tsx`):** عمداً حفظ شد؛ چون نمایش موقت `[data-auth-celebration]` («ورود تأیید شد») در `auth-login.spec.ts` صریحاً تست و قفل شده است.
- [x] **لینک قوانین، حریم خصوصی و ایمیل پشتیبانی روی `/auth/login` (`login-shell.tsx`):** نمایش در موبایل و دسکتاپ (مخفی فقط هنگام باز بودن کیبورد/صفحه کوتاه).
- [x] **متاتگ‌های فارسی + OG/Twitter در `apps/app/index.html`** (با اشاره به `/android-chrome-512x512.png` و ذکر زیرنویس فارسی و API).
- [x] **بهبود صفحه ورود/ورودی `/` (`login-shell.tsx`):** به‌جای شکستن مسیر `/` و تست‌های ریدایرکت، معرفی محصول روی `/auth/login` به‌روز شد تا **زیرنویس فارسی** و لینک عمومی **API و تعرفه‌ها (`/api`)** (مشروط به `#edition` تا نسخه اندروید لینک ناموجود نداشته باشد) در کنار ساخت عکس و ویدیو دیده شود.

**اعتبارسنجی بسته ۵:** typecheck پاس · `vp lint` روی `login-shell.tsx`: `0 warnings, 0 errors` · `edition-boundary.test.ts` (`1/1`) پاس · Playwright `auth-login.spec.ts` و `auth-responsive.spec.ts` (`8/8` در عرض‌های ۳۷۵/۷۶۸/۱۴۴۰px) پاس. *(تست `studio-export-limits.spec.ts` هم با `--timeout=90000` در ۱۲٫۴ ثانیه پاس شد.)*

---

## کارهایی که عمداً انجام **نمی‌دهیم** (موارد باطل‌شده / غیرباگ)
- ❌ دست‌کاری `codex.ts` (`perpix.config.toml` طبق مستندات رسمی درست است).
- ❌ تغییر مخفی‌کردن دکمه شروع ساخت در موجودی صفر (`payment/result/page.tsx` مطابق رزرو مثبت بک‌اند درست است؛ فقط کامنت `wallet-balance.ts` اصلاح شد).
- ❌ حذف `SubscriptionRequiredStep` (import شده، هرچند الان با `requiresSubscription={false}` نمایش داده نمی‌شود).
- ❌ تغییر `allowed_models` بدون تصمیم تجاری (تصمیم عمدی قیمت‌گذاری در بک‌اند است).
- ❌ تأیید فیش واریزی با Vision (فیش جعلی و هشدار پلیس فتا).
- ❌ استفاده از شعارهای بی‌سند («تنها API ریالی»، «بی‌رقیب»، «ZDR سرتاسری»، «ارزان‌تر از رسمی» بدون مدرک).

---

## ریسک‌های خارج از کد (همچنان در نظر باشد)
- **تأمین/حقوقی API:** سیاست منطقه‌ای Anthropic و OpenAI برای کاربران ایران (قبل از کمپین عمومی روی خط API با مشاور حقوقی چک شود).
- **لینک پشتیبانی روی production:** مقدار `VITE_APP_TELEGRAM_SUPPORT` در سرور واقعی بررسی شود.
- **مدل `claude-haiku-5-5`:** روی KIE دوباره تست شود (در یادداشت قدیمی دو بار خطای ۵۰۰ داده بود).
