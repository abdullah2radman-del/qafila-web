'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { createOrder, getAddresses } from '@/lib/api';
import MoyasarForm from '@/components/MoyasarForm';

export default function CheckoutPage() {
  const { user, token } = useAuth();
  const { subtotal, refresh } = useCart();
  const router = useRouter();
  const params = useSearchParams();
  const discount = Number(params.get('discount') || 0);
  const coupon = params.get('coupon') || undefined;

  const [pay, setPay] = useState<'cod' | 'card'>('cod');
  const [addresses, setAddresses] = useState<any[]>([]);
  const [addressId, setAddressId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // لو الطلب اتنشأ بالفعل بدفع إلكتروني، نعرض نموذج الدفع بدل زر التأكيد
  const [pendingOrder, setPendingOrder] = useState<{ id: string; total: number } | null>(null);

  useEffect(() => {
    if (!token) return;
    getAddresses(token).then((list) => {
      setAddresses(list);
      const def = list.find((a: any) => a.isDefault) || list[0];
      if (def) setAddressId(def.id);
    }).catch(() => {});
  }, [token]);

  if (!user || !token) {
    return (
      <div className="max-w-md mx-auto px-4 pt-10 text-center">
        <p className="text-sm text-gray-500 mb-4">يجب تسجيل الدخول أولًا لإتمام الطلب.</p>
        <a href="/login" className="px-6 py-2 rounded-full font-bold text-sm bg-night text-sand">تسجيل الدخول</a>
      </div>
    );
  }

  const submit = async () => {
    if (!addressId) { setError('يرجى اختيار عنوان التوصيل'); return; }
    setLoading(true);
    setError('');
    try {
      const order = await createOrder(token, addressId, pay, coupon);
      await refresh();
      if (pay === 'cod') {
        router.push('/account?orderSuccess=1');
      } else {
        // الطلب اتسجّل بحالة دفع "معلّق"؛ نعرض نموذج Moyasar الآن لإتمام الدفع الفعلي بنفس مبلغ الطلب
        setPendingOrder({ id: order.id, total: Number(order.total) });
      }
    } catch (e: any) {
      setError(e.message || 'تعذّر إنشاء الطلب');
    } finally {
      setLoading(false);
    }
  };

  if (pendingOrder) {
    return (
      <div className="max-w-md mx-auto px-4 pt-4">
        <h1 className="font-display text-lg font-extrabold mb-1">إتمام الدفع</h1>
        <p className="text-xs text-gray-500 mb-4">طلبك #{pendingOrder.id.slice(0, 8)} — المبلغ المستحق {pendingOrder.total} ر.س</p>
        <MoyasarForm orderId={pendingOrder.id} amountSar={pendingOrder.total} description={`طلب قافلة #${pendingOrder.id.slice(0, 8)}`} />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <h1 className="font-display text-lg font-extrabold mb-4">إتمام الطلب</h1>

      <div className="rounded-xl p-4 mb-3 bg-white">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-bold">عنوان التوصيل</p>
          <Link href="/addresses" className="text-xs text-amberDark font-bold">إدارة العناوين</Link>
        </div>
        {addresses.length === 0 ? (
          <p className="text-xs text-gray-500">
            لا يوجد عنوان محفوظ. <Link href="/addresses" className="text-amberDark font-bold">أضف عنوانًا الآن</Link>
          </p>
        ) : (
          <select value={addressId} onChange={(e) => setAddressId(e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm border border-sandDark bg-white">
            {addresses.map((a) => (
              <option key={a.id} value={a.id}>{a.label || 'عنوان'} — {a.city}، {a.district}، {a.street}</option>
            ))}
          </select>
        )}
      </div>

      <div className="rounded-xl p-4 bg-white">
        <p className="text-sm font-bold mb-3">طريقة الدفع</p>
        {[{ id: 'cod', label: 'الدفع عند الاستلام' }, { id: 'card', label: 'بطاقة ائتمان / دفع إلكتروني' }].map((o) => (
          <button
            key={o.id}
            onClick={() => setPay(o.id as 'cod' | 'card')}
            className="w-full flex items-center justify-between py-2.5 border-b last:border-0 border-sandDark"
          >
            <span className="text-sm">{o.label}</span>
            <span className={`w-4 h-4 rounded-full border-2 border-amber ${pay === o.id ? 'bg-amber' : ''}`} />
          </button>
        ))}
      </div>

      <div className="rounded-xl p-4 mt-3 flex justify-between font-extrabold font-display bg-white">
        <span>الإجمالي المستحق</span><span>{subtotal - discount} ر.س</span>
      </div>

      {error && <p className="text-xs mt-2 text-seal">{error}</p>}

      <button onClick={submit} disabled={loading} className="w-full mt-4 rounded-full py-3 font-bold text-sm bg-night text-sand disabled:opacity-60">
        {loading ? 'جارِ إرسال الطلب...' : pay === 'cod' ? 'تأكيد الطلب' : 'المتابعة للدفع'}
      </button>
    </div>
  );
}

