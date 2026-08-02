'use client';
import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    Moyasar?: any;
  }
}

export default function MoyasarForm({
  orderId,
  amountSar,
  description,
}: {
  orderId: string;
  amountSar: number;
  description: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return; // نمنع تركيب النموذج مرتين لو أعاد React تشغيل التأثير
    mounted.current = true;

    const cssId = 'moyasar-css';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://cdn.moyasar.com/mpf/1.15.0/moyasar.css';
      document.head.appendChild(link);
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.moyasar.com/mpf/1.15.0/moyasar.js';
    script.onload = () => {
      const publishableKey = process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY;
      if (!publishableKey || !window.Moyasar) return;

      window.Moyasar.init({
        element: '.moyasar-form',
        amount: Math.round(amountSar * 100), // Moyasar يستقبل المبلغ بالهللة (1 ريال = 100 هللة)
        currency: 'SAR',
        description,
        publishable_api_key: publishableKey,
        // المصدر الرسمي لتحديث حالة الطلب هو الـ Webhook في الباك إند، هذا فقط لتوجيه المستخدم بعد الدفع
        callback_url: `${window.location.origin}/checkout/complete?orderId=${orderId}`,
        methods: ['creditcard'],
        metadata: { order_id: orderId },
      });
    };
    document.body.appendChild(script);
  }, [orderId, amountSar, description]);

  return (
    <div className="mt-4">
      <p className="text-xs text-gray-500 mb-2">أدخل بيانات بطاقتك — الاتصال مباشر ومشفّر مع Moyasar، بياناتك لا تمر عبر سيرفرنا.</p>
      <div className="moyasar-form" ref={containerRef} />
    </div>
  );
}
