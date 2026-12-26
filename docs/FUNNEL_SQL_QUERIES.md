# کوئری‌های SQL فقط‌خواندنی برای عددهای قیف (فاز ۰)

> **منبع نام جدول‌ها و ستون‌ها:** مستقیم از مدل‌های SQLAlchemy در `perpix-core-api` (`users`, `payment_v2_intents`, `payment_v2_executions`, `studio_transcripts`, `studio_designs`, `ai_tasks`, `api_tokens`, `llm_gateway_requests`).  
> **ایمنی:** همه‌ی کوئری‌ها فقط `SELECT` هستند و هیچ داده‌ای را تغییر نمی‌دهند.  
> **نکته:** مرحله ۳ قیف (باز کردن صفحه قیمت یا پنجره شارژ) برای ۳۰ روز گذشته در دیتابیس ذخیره نشده است؛ از کامیت `bca3ad83` به بعد در Clarity با رویدادهای `pricing_open:*` و `wallet_charge_open` ثبت می‌شود.

---

## ۱. نمای کلی قیف ۳۰ روز اخیر (به ازای کاربران جدید)

```sql
WITH cohort AS (
  SELECT id, uuid, created_at
  FROM users
  WHERE deleted_at IS NULL
    AND created_at >= NOW() - INTERVAL '30 days'
),
first_caption AS (
  SELECT DISTINCT user_id
  FROM studio_transcripts
  WHERE status = 'COMPLETED'
),
any_caption_attempt AS (
  SELECT DISTINCT user_id
  FROM studio_transcripts
),
any_design AS (
  SELECT DISTINCT user_id
  FROM studio_designs
  WHERE deleted_at IS NULL
),
any_ai_task AS (
  SELECT DISTINCT user_id
  FROM ai_tasks
  WHERE deleted_at IS NULL
),
any_api_key AS (
  SELECT DISTINCT user_uuid
  FROM api_tokens
),
any_llm_call AS (
  SELECT DISTINCT user_id
  FROM llm_gateway_requests
  WHERE status = 'SETTLED'
),
any_payment_intent AS (
  SELECT DISTINCT user_uuid
  FROM payment_v2_intents
  WHERE deleted_at IS NULL
),
any_paid_intent AS (
  SELECT DISTINCT user_uuid
  FROM payment_v2_intents
  WHERE deleted_at IS NULL
    AND financial_status = 'SUCCEEDED'
)
SELECT
  COUNT(*) AS signups_30d,
  COUNT(*) FILTER (
    WHERE c.id IN (SELECT user_id FROM any_caption_attempt)
       OR c.id IN (SELECT user_id FROM any_design)
       OR c.id IN (SELECT user_id FROM any_ai_task)
       OR c.uuid IN (SELECT user_uuid FROM any_api_key)
  ) AS activated_any_action,
  COUNT(*) FILTER (WHERE c.id IN (SELECT user_id FROM first_caption)) AS completed_caption,
  COUNT(*) FILTER (WHERE c.id IN (SELECT user_id FROM any_ai_task)) AS tried_image_or_video,
  COUNT(*) FILTER (WHERE c.uuid IN (SELECT user_uuid FROM any_api_key)) AS created_api_key,
  COUNT(*) FILTER (WHERE c.id IN (SELECT user_id FROM any_llm_call)) AS settled_llm_call,
  COUNT(*) FILTER (WHERE c.uuid IN (SELECT user_uuid FROM any_payment_intent)) AS created_payment_intent,
  COUNT(*) FILTER (WHERE c.uuid IN (SELECT user_uuid FROM any_paid_intent)) AS paid_succeeded
FROM cohort c;
```

---

## ۲. تفکیک پرداخت‌های ۳۰ روز اخیر بر اساس نوع خرید و وضعیت

```sql
SELECT
  target_type,
  financial_status,
  fulfillment_status,
  COUNT(*) AS intents,
  COUNT(DISTINCT user_uuid) AS unique_users,
  ROUND(SUM(total_currency) / 10.0) AS total_toman
FROM payment_v2_intents
WHERE deleted_at IS NULL
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY target_type, financial_status, fulfillment_status
ORDER BY target_type, intents DESC;
```

---

## ۳. وضعیت اجرای پرداخت‌ها در درگاه بانکی (خطا یا رهاشدن در بانک)

```sql
SELECT
  status,
  COUNT(*) AS executions,
  COUNT(DISTINCT intent_uuid) AS unique_intents
FROM payment_v2_executions
WHERE deleted_at IS NULL
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY status
ORDER BY executions DESC;
```

---

## ۴. سلامت ساخت زیرنویس در ۳۰ روز اخیر (چقدر ناموفق می‌شود؟)

```sql
SELECT
  status,
  failure_message_key,
  COUNT(*) AS runs,
  COUNT(DISTINCT user_id) AS unique_users
FROM studio_transcripts
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY status, failure_message_key
ORDER BY runs DESC;
```

---

## ۵. کلیدهای API ساخته‌شده در ۳۰ روز اخیر (چند تا واقعاً استفاده شده‌اند؟)

```sql
SELECT
  COUNT(*) AS total_keys_created,
  COUNT(DISTINCT user_uuid) AS unique_users,
  COUNT(*) FILTER (WHERE last_used_at IS NOT NULL) AS used_at_least_once,
  COUNT(*) FILTER (WHERE revoked_at IS NOT NULL) AS revoked_keys
FROM api_tokens
WHERE created_at >= NOW() - INTERVAL '30 days';
```

---

## ۶. کاربران خاموش اخیر برای مصاحبه کوتاه فاز ۰ (بدون چاپ شماره در خروجی عمومی!)

```sql
SELECT
  u.uuid,
  u.created_at,
  EXISTS (SELECT 1 FROM studio_designs d WHERE d.user_id = u.id AND d.deleted_at IS NULL) AS has_design,
  EXISTS (SELECT 1 FROM studio_transcripts s WHERE s.user_id = u.id) AS has_transcript,
  EXISTS (SELECT 1 FROM ai_tasks t WHERE t.user_id = u.id AND t.deleted_at IS NULL) AS has_ai_task,
  EXISTS (SELECT 1 FROM api_tokens k WHERE k.user_uuid = u.uuid) AS has_api_key,
  EXISTS (SELECT 1 FROM payment_v2_intents p WHERE p.user_uuid = u.uuid AND p.deleted_at IS NULL) AS has_payment_intent
FROM users u
WHERE u.deleted_at IS NULL
  AND u.created_at >= NOW() - INTERVAL '30 days'
  AND NOT EXISTS (
    SELECT 1
    FROM payment_v2_intents p
    WHERE p.user_uuid = u.uuid
      AND p.deleted_at IS NULL
      AND p.financial_status = 'SUCCEEDED'
  )
ORDER BY u.created_at DESC
LIMIT 30;
```
