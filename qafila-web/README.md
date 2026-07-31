# Qafila Web — 🐫 Frontend (Next.js)

الواجهة الحقيقية لمتجر "قافلة"، متصلة بالكامل بـ `qafila-api` (وليست بيانات وهمية كالنموذج التجريبي `qafila-store.jsx`).

## التشغيل

```bash
npm install
cp .env.example .env.local
# تأكد أن NEXT_PUBLIC_API_URL يشير إلى الـ Backend الشغّال (افتراضيًا http://localhost:3000/api)
npm run dev
```

يجب تشغيل `qafila-api` أولًا (راجع الـ README الخاص به) وتعبئته ببيانات تجريبية عبر `npm run prisma:seed` حتى تظهر منتجات وتصنيفات وبنرات فعلية.

## كيف تتصل الواجهة بالـ Backend

- `src/lib/api.ts`: طبقة موحّدة لكل نداءات الـ API (fetch مع ISR كل 60 ثانية للصفحات العامة).
- `src/context/AuthContext.tsx`: يحفظ JWT في `localStorage`، ويزامن بيانات المستخدم عند تحميل الصفحة.
- `src/context/CartContext.tsx`: سلة حقيقية على السيرفر للمستخدم المسجّل، وسلة "ضيف" محلية لغير المسجّلين تُدمج تلقائيًا مع سلة السيرفر عند تسجيل الدخول.
- الصفحة الرئيسية وصفحة المنتج وصفحة الكتالوج كلها **Server Components** تجلب البيانات مباشرة من الـ API وقت الطلب (SSR/ISR) — لتحسين SEO والسرعة، تمامًا كما ورد في وثيقة المعمارية.

## ملاحظات مهمّة قبل الإنتاج

1. **الدفع الإلكتروني**: مربوط الآن فعليًا بـ Moyasar (`src/components/MoyasarForm.tsx` + صفحة `/checkout/complete`). اضبط `NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY` في `.env.local`، وراجع قسم "إعداد بوابة الدفع" في README الباك إند لضبط الـ Webhook — بدونه لن تتحدّث حالة الدفع فعليًا.
2. **رفع الصور**: يتم من لوحة التحكم `qafila-admin` (مكوّن `ImageUploader`) وليس من هذه الواجهة — منطقي لأن رفع منتجات جديدة عمل إداري.

## الخطوة التالية المنطقية

المشروع الآن مكتمل الحلقة: `qafila-api` (Backend) + `qafila-web` (هذه الواجهة) + `qafila-admin` (لوحة تحكم) + `qafila_mobile` (تطبيق Flutter) — كلها متصلة ببعض. الخطوات المتبقية هي تفاصيل تجهيز الإنتاج: نشر فعلي (Vercel/Railway)، اختبار حمل، ومراجعة أمنية نهائية قبل الإطلاق.
