'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Check, X, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getOrder } from '@/lib/api';

export default function CheckoutCompletePage() {
  const params = useSearchParams();
  const orderId = params.get('orderId');
  const { token } = useAuth();
  const [status, setStatus] = useState<'checking' | 'paid' | 'failed' | 'pending'>('checking');

  useEffect(() => {
    if (!token || !orderId) return;
    let attempts = 0;
    // نتحقق من السيرفر (مصدر الحقيقة الفعلي هو الـ Webhook) مع محاولات متكررة قصيرة
    // لأن Webhook Moyasar قد يصل بعد لحظات من رجوع المستخدم لصفحتنا
    const poll = async () => {
      attempts++;
      try {
        const order = await getOrder(token, orderId);
        if (order.paymentStatus === 'paid') { setStatus('paid'); return; }
        if (order.paymentStatus === 'failed') { setStatus('failed'); return; }
      } catch {}
      if (attempts < 8) setTimeout(poll, 1500);
      else setStatus('pending');
    };
    poll();
  }, [token, orderId]);

  return (
    <div className="max-w-sm mx-auto px-6 pt-16 text-center">
      {status === 'checking' && (
        <>
          <Loader2 size={40} className="animate-spin mx-auto text-amberDark mb-4" />
          <p className="text-sm text-gray-500">جارِ التحقق من حالة الدفع...</p>
        </>
      )}
      {status === 'paid' && (
        <>
          <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4 mx-auto bg-amber">
            <Check size={40} color="#fff" />
          </div>
          <h1 className="font-display text-xl font-extrabold mb-2">تم الدفع بنجاح! 🐫</h1>
          <p className="text-sm text-gray-500 mb-6">طلبك الآن قيد التجهيز، تابع حالته من صفحة حسابي.</p>
        </>
      )}
      {status === 'failed' && (
        <>
          <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4 mx-auto bg-seal">
            <X size={40} color="#fff" />
          </div>
          <h1 className="font-display text-xl font-extrabold mb-2">فشلت عملية الدفع</h1>
          <p className="text-sm text-gray-500 mb-6">لم يتم خصم أي مبلغ. يمكنك المحاولة مرة أخرى من سلتك.</p>
        </>
      )}
      {status === 'pending' && (
        <>
          <h1 className="font-display text-xl font-extrabold mb-2">جارِ تأكيد الدفع</h1>
          <p className="text-sm text-gray-500 mb-6">يستغرق التأكيد أحيانًا بضع دقائق. تحقق من حالة طلبك لاحقًا من صفحة حسابي.</p>
        </>
      )}
      <Link href="/account" className="inline-block px-6 py-2 rounded-full font-bold text-sm bg-night text-sand">الذهاب لحسابي</Link>
    </div>
  );
}
