'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { LogOut, Package, Check, MapPin } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getMyOrders } from '@/lib/api';

export default function AccountPage() {
  const { user, token, logout, loading } = useAuth();
  const params = useSearchParams();
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (token) getMyOrders(token).then(setOrders).catch(() => {});
  }, [token]);

  if (loading) return null;
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 pt-10 text-center">
        <p className="text-sm text-gray-500 mb-4">يرجى تسجيل الدخول لعرض حسابك.</p>
        <a href="/login" className="px-6 py-2 rounded-full font-bold text-sm bg-night text-sand">تسجيل الدخول</a>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 pt-6">
      {params.get('orderSuccess') && (
        <div className="mb-4 rounded-xl p-3 bg-amber/10 text-amberDark text-sm flex items-center gap-2">
          <Check size={16} /> تم إرسال طلبك بنجاح!
        </div>
      )}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-14 h-14 rounded-full bg-night flex items-center justify-center text-sand font-bold">
          {user.name?.[0]}
        </div>
        <div>
          <p className="font-display font-extrabold">{user.name}</p>
          <p className="text-xs text-gray-500">{user.phone || user.email}</p>
        </div>
      </div>

      <Link href="/addresses" className="flex items-center justify-between rounded-xl p-3 bg-white mb-4">
        <span className="text-sm font-bold flex items-center gap-2"><MapPin size={16} className="text-amberDark" /> عناويني</span>
        <span className="text-xs text-gray-400">إدارة</span>
      </Link>

      <h2 className="text-sm font-bold mb-2 flex items-center gap-1"><Package size={16} /> طلباتي</h2>
      <div className="space-y-2">
        {orders.length === 0 && <p className="text-xs text-gray-500">لا توجد طلبات سابقة.</p>}
        {orders.map((o) => (
          <div key={o.id} className="rounded-xl p-3 bg-white flex items-center justify-between">
            <div>
              <p className="text-sm font-bold">#{o.orderNumber}</p>
              <p className="text-xs text-gray-500">{o.items.length} منتج · {o.total} ر.س</p>
            </div>
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-sand text-night">{statusLabel(o.status)}</span>
          </div>
        ))}
      </div>

      <button onClick={logout} className="w-full mt-6 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold bg-red-50 text-seal">
        <LogOut size={16} /> تسجيل الخروج
      </button>
    </div>
  );
}

function statusLabel(status: string) {
  const map: Record<string, string> = { new: 'جديد', processing: 'قيد التجهيز', shipped: 'تم الشحن', completed: 'مكتمل', cancelled: 'ملغي' };
  return map[status] || status;
}
