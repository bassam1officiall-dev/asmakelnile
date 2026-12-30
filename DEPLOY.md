# دليل النشر (DEPLOY.md) — أسماك النيل الحوامدية

المشروع **متكامل بالكامل (All-in-One)** — بدون Firebase وبدون Supabase وبدون GitHub Token وبدون أي قاعدة بيانات خارجية.

- الواجهة العامة `/` تقرأ المنيو من `GET /api/menu` مع كاش تلقائي في `localStorage` للعمل أوفلاين.
- لوحة الإدارة `/admin` محمية بجلسة سيرفر آمنة (`HttpOnly`, `SameSite=Strict`, لمدة 7 أيام) وتحفظ التعديلات فوراً عبر `POST /api/menu` مع حفظ آخر **20 نسخة** وإمكانية **الرجوع لآخر نسخة** (`POST /api/menu/rollback`).
- **التخزين:**
  - على **Netlify**: يستخدم **@netlify/blobs** تلقائياً بدون أي إعداد أو مفاتيح خارجية.
  - محلياً / على VPS: يقرأ ويكتب مباشرة في `./data/live_menu.json` و `./data/history.json`.

---

## النشر بضغطة واحدة على Netlify (الأسهل والموصى به)

1. ادخل على https://app.netlify.com واضغط **Add new site** ← **Import an existing project**.
2. اختر ريبو `bassam1officiall-dev/asmakelnile`.
3. الإعدادات ستُقرأ تلقائياً من `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. من **Site configuration → Environment variables** أضف (اختياري لتغيير القيم الافتراضية):
   - `ADMIN_USERNAME` = اسم المستخدم المطلوب (الافتراضي: `asmak_admin`)
   - `ADMIN_PASSWORD` = كلمة المرور المطلوبة (الافتراضي: `AsmakNile2027`)
   - `SESSION_SECRET` = أي نص عشوائي طويل لتوقيع الجلسة
5. اضغط **Deploy**.

عند أول زيارة للـ `/api/menu` يقوم السيرفر تلقائياً بتهيئة التخزين (Auto-Seed) من `public/menu.json` (12 قسماً / 94 صنفاً) بدون أي تدخل يدوي.

---

## التشغيل المحلي

```bash
npm install
npm run dev
```

سيعمل الموقع العام ولوحة `/admin` وكل مسارات `/api/*` داخل نفس السيرفر المحلي (`http://localhost:5173`).
