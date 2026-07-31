'use client';
import Link from 'next/link';
import { useState } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { validateCoupon } from '@/lib/api';

export default function CartPage() {
  const { items, subtotal, updateQty, remove } = useCart();
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');

  const applyCoupon = async () => {
    setCouponError('');
    try {
      const res = await validateCoupon(coupon, subtotal);
      setDiscount(res.discount);
    } catch (e: any) {
      setDiscount(0);
      setCouponError(e.message || 'كود الخصم غير صالح');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 pt-10 text-center">
        <p className="text-sm text-gray-500 mb-4">سلتك فارغة، ابدأ رحلة القافلة الآن!</p>
        <Link href="/" className="px-6 py-2 rounded-full font-bold text-sm bg-night text-sand">تصفح المنتجات</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 pt-4">
      <h1 className="font-display text-lg font-extrabold mb-3">سلة المشتريات ({items.length})</h1>

      <div className="space-y-3">
        {items.map((item) => {
          const image = item.product?.images?.[0]?.url;
          const price = Number(item.variant?.priceOverride ?? item.product?.price ?? 0);
          return (
            <div key={item.id} className="flex gap-3 rounded-xl p-2 bg-white">
              {image && <img src={image} className="w-16 h-16 rounded-lg object-cover" alt="" />}
              <div className="flex-1">
                <p className="text-sm font-bold">{item.product?.nameAr}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-display font-extrabold text-sm text-amberDark">{price * item.quantity} ر.س</span>
                  <div className="flex items-center gap-2 rounded-full px-2 py-0.5 border border-sandDark">
                    <button onClick={() => updateQty(item.id, item.quantity - 1)}><Minus size={12} /></button>
                    <span className="text-xs w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)}><Plus size={12} /></button>
                  </div>
                </div>
              </div>
              <button onClick={() => remove(item.id)}><X size={16} className="text-gray-400" /></button>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex gap-2">
        <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="أدخل كود الخصم"
          className="flex-1 rounded-lg px-3 py-2 text-sm outline-none border border-sandDark bg-white" />
        <button onClick={applyCoupon} className="px-4 rounded-lg text-sm font-bold bg-night text-sand">تطبيق</button>
      </div>
      {couponError && <p className="text-xs mt-1 text-seal">{couponError}</p>}
      {discount > 0 && <p className="text-xs mt-1 text-amberDark">تم تطبيق الخصم: -{discount} ر.س</p>}

      <div className="mt-5 rounded-xl p-4 space-y-1.5 bg-white">
        <div className="flex justify-between text-sm"><span>المجموع الفرعي</span><span>{subtotal} ر.س</span></div>
        {discount > 0 && <div className="flex justify-between text-sm text-seal"><span>الخصم</span><span>-{discount} ر.س</span></div>}
        <div className="flex justify-between text-sm"><span>الشحن</span><span>مجاني</span></div>
        <div className="flex justify-between font-extrabold pt-2 border-t border-sandDark font-display">
          <span>الإجمالي</span><span>{subtotal - discount} ر.س</span>
        </div>
      </div>

      <Link href={`/checkout?coupon=${coupon}&discount=${discount}`} className="block text-center w-full mt-4 rounded-full py-3 font-bold text-sm bg-amber text-white">
        المتابعة إلى الدفع
      </Link>
    </div>
  );
}
