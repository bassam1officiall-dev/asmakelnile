# دليل إعداد لوحة الإدارة (`/admin`) — أسماك النيل الحوامدية

هذا الموقع يعمل **بدون Firebase وبدون أي قاعدة بيانات**.
كل المنيو محفوظ في ملف واحد داخل الريبو: **`public/menu.json`**.
عند الضغط على **«حفظ ونشر»** من صفحة `/admin`، يتم عمل `commit` مباشر على GitHub عبر **GitHub Contents API**، ثم يعيد **Vercel** بناء الموقع ونشره تلقائياً خلال دقيقة تقريباً.

---

## ملاحظة أمنية بسيطة وصريحة

> ده قفل بسيط على الصفحة، مش أمان حقيقي — أي حد يفتح DevTools يقدر يتخطاه.
> الحماية الفعلية هي إن **التوكن بتاع GitHub** محدود على الريبو ده بس، ومحفوظ في `localStorage` على جهازك بس (وممنوع يتحط في الكود أو في أي ملف في الريبو).

---

## 1. تعديل اسم المستخدم وكلمة المرور

المصدر الوحيد للبيانات هو ملف **`public/admin.config.json`** (يُقرأ وقت التشغيل بدون rebuild):

```json
{
  "username": "asmak_admin",
  "password": "AsmakNile2027",
  "repoOwner": "bassam1officiall-dev",
  "repoName": "asmakelnile",
  "branch": "main",
  "menuPath": "public/menu.json"
}
```

---

## 2. إنشاء Fine-grained Personal Access Token من GitHub

1. افتح GitHub ← **Settings** ← **Developer settings** ← **Personal access tokens** ← **Fine-grained tokens**.
2. اضغط **Generate new token**.
3. **Token name:** مثلاً `asmakelnile-menu`.
4. **Repository access:** اختر **Only select repositories** ← حدد `bassam1officiall-dev/asmakelnile` فقط.
5. **Repository permissions:** افتح **Contents** ← اختر **Read and write**.
6. اضغط **Generate token** وانسخ التوكن (يبدأ بـ `github_pat_...`).

---

## 3. الدخول على `/admin` أول مرة

1. افتح `/admin` (أو اضغط رابط **«الإدارة»** في أسفل الموقع).
2. أدخل `username` و `password` من `admin.config.json`.
3. أول مرة فقط، الصق **GitHub Fine-grained Token** — بعد التحقق منه يُحفظ على جهازك في `localStorage`.
4. عدّل الأسعار أو التوفر أو الأقسام أو الإعدادات:
   - **معاينة:** يفتح `/?preview=1` لرؤية التعديلات قبل النشر.
   - **حفظ ونشر:** يقرأ `SHA` الحالي من GitHub أولاً؛ ولو حد تاني عدّل الملف قبلك بيرفض الكتابة الفوقية الصامتة ويعرضلك أحدث نسخة.
   - **تسجيل خروج:** يمسح التوكن من الجهاز فوراً.
