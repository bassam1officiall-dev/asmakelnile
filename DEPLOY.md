# دليل النشر على Vercel — أسماك النيل الحوامدية

المشروع **يعمل بالكامل على Vercel** مع **Vercel Serverless Functions (`runtime: 'nodejs'`)** و**Vercel Blob (`@vercel/blob`)** — بدون أي قاعدة بيانات خارجية، وبدون أي باسورد أو مفاتيح مكتوبة في الكود.

---

## 1. ربط التخزين (Vercel Blob)

1. افتح المشروع على لوحة **Vercel**.
2. ادخل على **Storage → Create Database → Blob**.
3. اربط الـ Blob store بالمشروع — سيقوم Vercel بتوليد متغير **`BLOB_READ_WRITE_TOKEN`** تلقائياً.

عند أول زيارة لـ `GET /api/menu` إذا كان `live_menu.json` غير موجود، يقوم السيرفر تلقائياً بعمل **seed** من `public/menu.json` (12 قسماً / 94 صنفاً بالحرف).

---

## 2. متغيرات البيئة المطلوبة (Environment Variables)

من **Settings → Environment Variables** في Vercel أضف المتغيرات التالية (بدونها يرفض الـ API العمل برسالة واضحة):

| المتغير | الوصف |
|---|---|
| `ADMIN_USERNAME` | اسم مستخدم لوحة الإدارة (مثال: `asmak_admin`) |
| `ADMIN_PASSWORD` | كلمة مرور لوحة الإدارة |
| `AUTH_SECRET` | مفتاح عشوائي طويل لتوقيع الكوكي (`HttpOnly`, `Secure`, `SameSite=Strict`, صالح 7 أيام) |
| `BLOB_READ_WRITE_TOKEN` | يتولد تلقائياً عند ربط Vercel Blob |

لتوليد `AUTH_SECRET` عشوائي قوي:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 3. التطوير المحلي

```bash
npm install
npx vercel dev
```
*(أو `vercel env pull` لسحب متغيرات البيئة المحلية).*
