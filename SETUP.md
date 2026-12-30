# دليل إعداد لوحة الإدارة (`/admin`) — أسماك النيل الحوامدية

هذا المشروع يعمل **بدون Firebase وبدون أي قاعدة بيانات خارجية**.
مصدر الحقيقة الوحيد للمنيو هو ملف **`public/menu.json`** داخل الريبو.
عند الضغط على **«حفظ ونشر»** في صفحة `/admin`، يتم تعديل `public/menu.json` وعمل `commit` مباشر على GitHub عبر **GitHub Contents API**، ثم يقوم **Vercel** بإعادة بناء ونشر الموقع تلقائياً خلال دقيقة تقريباً.

---

## تنبيه أمني مهم وشفاف

أي تحقق من اسم المستخدم وكلمة المرور على المتصفح فقط (حتى مع SHA-256) **ليس أماناً حقيقياً** — أي شخص متمكن يمكنه فتح DevTools وتجاوز شاشة الدخول.

**الحماية الفعلية الوحيدة** هي:
- **GitHub Fine-grained Personal Access Token** محدود على هذا الريبو فقط (`bassam1officiall-dev/asmakelnile`) بصلاحية `Contents: Read and write` ومدة صلاحية قصيرة (مثلاً 90 يوم).
- التوكن يُحفظ داخل `localStorage` على جهاز المدير فقط، **وممنوع وضعه داخل الكود أو رفعه على GitHub**.
- الضغط على **«تسجيل خروج»** يمسح التوكن من الجهاز فوراً.

---

## 1. توليد SHA-256 Hash لكلمة المرور

الكلمة الافتراضية المؤقتة في `admin.config.json` و `public/admin.config.json` هي `change-me-now`. **غيّرها فوراً** باستخدام أحد الأوامر التالية:

### عبر Node.js (Windows / macOS / Linux)
```bash
node -e "console.log(require('crypto').createHash('sha256').update('كلمة_المرور_الخاصة_بك', 'utf8').digest('hex'))"
```

### عبر PowerShell (Windows)
```powershell
$pw = "كلمة_المرور_الخاصة_بك"
$bytes = [System.Text.Encoding]::UTF8.GetBytes($pw)
([System.BitConverter]::ToString([System.Security.Cryptography.SHA256]::Create().ComputeHash($bytes))).Replace("-", "").ToLower()
```

### عبر macOS / Linux
```bash
printf '%s' 'كلمة_المرور_الخاصة_بك' | shasum -a 256
```

بعد ذلك ضع الناتج في حقل `passwordHash` داخل **كلا الملفين**:
- `admin.config.json`
- `public/admin.config.json`

ثم اعمل `commit` و `push`.

---

## 2. إنشاء Fine-grained Personal Access Token من GitHub

1. افتح GitHub ← **Settings** ← **Developer settings** ← **Personal access tokens** ← **Fine-grained tokens**.
2. اضغط **Generate new token**.
3. **Token name:** مثلاً `asmakelnile-menu-admin`.
4. **Expiration:** اختر مدة قصيرة مثل **90 days**.
5. **Repository access:** اختر **Only select repositories** ← حدد `bassam1officiall-dev/asmakelnile` فقط.
6. **Repository permissions:** افتح **Contents** واختر **Read and write** (اترك كل الصلاحيات الأخرى `No access`).
7. اضغط **Generate token** وانسخ التوكن (يبدأ بـ `github_pat_...`).

---

## 3. الدخول أول مرة على `/admin`

1. افتح رابط الموقع وأضف `/admin` في النهاية (أو اضغط رابط **«الإدارة»** أسفل الصفحة).
2. أدخل اسم المستخدم (`admin`) وكلمة المرور التي ولّدت لها الـ hash.
3. سيُطلب منك أول مرة لصق **GitHub Fine-grained Token** — بعد التحقق منه سيُحفظ على هذا الجهاز فقط.
4. يمكنك الآن:
   - تعديل الأسعار والأحجام والأوزان وطرق التسوية (إضافة / حذف / ترتيب).
   - تفعيل / إيقاف الأصناف (`متاح / خلص النهاردة`) وتمييز `الأكثر طلباً`.
   - إعادة ترتيب الأصناف بالسحب والإفلات أو بأزرار أعلى / أسفل.
   - إضافة / تعديل / إخفاء / ترتيب / حذف الأقسام.
   - تعديل الإعدادات (فتح/غلق المطعم، إشعار الإغلاق، المواعيد، البانرات، الأرقام، الواتساب، العنوان).
5. استخدم زر **«معاينة»** لفتح المنيو ببياناتك المعدّلة قبل النشر (`/?preview=1`).
6. اضغط **«حفظ ونشر»** لعمل commit جديد برسالة `menu: update prices — YYYY-MM-DD`.
   - في حالة تعديل المنيو من جهاز آخر في نفس الوقت، يرفض النظام الكتابة الفوقية الصامتة ويعرض أحدث نسخة من GitHub لتراجعها أولاً.
