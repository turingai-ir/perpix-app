# Handoff: API و پنل توسعه‌دهندگان پرپیکس

> **تاریخ:** ۱۴۰۵/۱۰/۰۱ (2026-12-22)
> **استراتژی و تصمیم‌ها:** [PRODUCT_PLAN.md](./PRODUCT_PLAN.md)
> **ریپوها:** `perpix-app` و `perpix-core-api` (هر دو روی `main`، همه کار کامیت شده)

## ۱. آنچه انجام شده

| بخش | توضیح |
|---|---|
| پنل `/developers` | کلیدها، مدل‌ها، مصرف، شروع سریع (اسنیپت‌های Claude Code/Codex/Cursor، شل bash/PowerShell، انتظار اولین درخواست) |
| صفحه عمومی `/api` | بدون لاگین، با FAQ و متاتگ SEO؛ `GET /llm-gateway/models` عمومی است |
| حذف `426` برای PAYG | همهٔ اسکوپ‌های توکن API (`PAYG_API_SCOPES`)؛ شارژ کیف پول هم بدون اشتراک ممکن است |
| شفافیت قیمت | `GET /currency-exchange-rate` عمومی، `payable_irr` در `topup-quote`، نمایش USD و تومان زنده |
| مصرف و رسید | `GET /llm-gateway/requests` (فیلتر `generation_uuid`) و `GET /llm-gateway/usage/daily` (SQL و روز تهران) و نمودارها |
| کلید API | ویرایش نام و سقف، `key_last4`، `last_used_at`، انتخابگر اسکوپ |
| `Idempotency-Key` | روی `POST /ai-task/generate`؛ قفل advisory، hash بدنه، پاسخ `422` با کد `1402` در بازاستفاده با بدنه متفاوت، انقضای ۲۴ ساعته |
| `api.ts` | بازتولید شده و شامل `Idempotency-Key` و کد `1402` |

ادعاهای محصولی «Failover خودکار» و «خطا = ۰ تومان» در `gateway-next` راستی‌آزمایی شده‌اند و درست‌اند.

## ۲. کارهای باقی‌مانده

### عملیاتی (روی سرور تو)
- [x] ست کردن `VITE_LLM_GATEWAY_URL` در production (`https://llm.perpixai.ir`). ساخت image بدون آن خطا می‌دهد، پس staging هم باید آن را داشته باشد.
- [ ] `alembic upgrade head` برای `g3b4c5d6e7f8`، `h4c5d6e7f8a9` و `i5d6e7f8a9b0` (اسکوپ‌های studio). اگر `h4c5d6e7f8a9` قبلاً روی دیتابیس لوکال اعمال شده بود، اول `alembic downgrade g3b4c5d6e7f8` (ستون `request_hash` بعداً به همان مایگریشن اضافه شد).
- [ ] فعال‌سازی و تست مدل‌های واقعی: Claude Sonnet/Opus، GPT/Codex با `wire_api = "responses"`، Gemini Flash، DeepSeek. خطای `/v1/v1` نباید باشد.
- [ ] تنظیم اعتبار هدیه لانچ در `default_core_plan.balance_gift_amount_usdmicro` (تصمیم مقدار با تو، در PRODUCT_PLAN).

### کد (بعد از تصمیم تو)
- [x] Studio API (بک‌اند و فرانت‌اند، کامیت شده). پیش‌نیاز استقرار: مدل `GOOGLE_GEMINI_TRANSCRIBE_1` در `allowed_models` پلن پیش‌فرض و قانون قیمت مدت‌محور در رجیستری. جزئیات در PRODUCT_PLAN ۴.۱.
- [x] `ai_task` / `file_manager` / `ai_registry` روی PAYG (کامیت نشده). پیش‌نیاز استقرار: مدل‌های تصویر/ویدیو در `allowed_models` پلن پیش‌فرض و قانون قیمت هر مدل. جزئیات در PRODUCT_PLAN ۴.۲.

## ۳. نکات که باید رعایت شود

1. ادعای حریم خصوصی فقط برای LLM است (متن کامل در PRODUCT_PLAN).
2. بودجه بصری `@perpix/ui`: حداکثر ۳ سطح `glass` همزمان روی موبایل؛ آیتم‌های لیست `glass-flat`. ممنوع: `backdrop-filter` دستی، `#hex`، `transition-all`، `text-[..px]`، `rounded-[..]`.
3. `apps/app/src/shared/api/api.ts` را دستی ویرایش نکن؛ با `pnpm --filter perpix-app scripts:generate-api` بازتولید کن.
4. IP-ban سخت روی OTP/API نگذار (CGNAT).
5. `/requests` و `/usage/daily` فقط با Session کار می‌کنند. اگر مشتری B2B بخواهد مصرف را با کلید بخواند، اسکوپ جدید لازم است.
6. در `perpix-core-api` فایل `tests/unit/modules/llm_gateway/application/test_llm_gateway_service.py` تغییر فرمتینگ نامرتبط دارد و عمداً کامیت نشده.
