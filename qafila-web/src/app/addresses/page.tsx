'use client';
import { useEffect, useState } from 'react';
import { MapPin, Trash2, Plus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getAddresses, createAddress, deleteAddress } from '@/lib/api';

export default function AddressesPage() {
  const { token, user } = useAuth();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [form, setForm] = useState({ label: '', city: '', district: '', street: '', building: '' });
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    if (!token) return;
    getAddresses(token).then(setAddresses).catch(() => {});
  };
  useEffect(load, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError('');
    try {
      await createAddress(token, form);
      setForm({ label: '', city: '', district: '', street: '', building: '' });
      setShowForm(false);
      load();
    } catch (e: any) {
      setError(e.message || 'تعذّر إضافة العنوان');
    }
  };

  const remove = async (id: string) => {
    if (!token) return;
    await deleteAddress(token, id);
    load();
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 pt-10 text-center">
        <p className="text-sm text-gray-500 mb-4">يرجى تسجيل الدخول لإدارة عناوينك.</p>
        <a href="/login" className="px-6 py-2 rounded-full font-bold text-sm bg-night text-sand">تسجيل الدخول</a>
      </div>
    );
  }

  return (
    <main className="max-w-md mx-auto px-4 pt-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-lg font-extrabold">عناويني</h1>
        <button onClick={() => setShowForm((s) => !s)} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-amber text-white">
          <Plus size={14} /> إضافة عنوان
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="rounded-xl p-4 mb-4 space-y-2 bg-white">
          <input placeholder="اسم العنوان (مثال: المنزل)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="w-full rounded-lg px-3 py-2 text-sm border border-sandDark" />
          <input required placeholder="المدينة" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded-lg px-3 py-2 text-sm border border-sandDark" />
          <input required placeholder="الحي" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}
            className="w-full rounded-lg px-3 py-2 text-sm border border-sandDark" />
          <input required placeholder="الشارع" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })}
            className="w-full rounded-lg px-3 py-2 text-sm border border-sandDark" />
          <input placeholder="رقم المبنى (اختياري)" value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })}
            className="w-full rounded-lg px-3 py-2 text-sm border border-sandDark" />
          {error && <p className="text-xs text-seal">{error}</p>}
          <button className="w-full rounded-full py-2.5 text-sm font-bold bg-night text-sand">حفظ العنوان</button>
        </form>
      )}

      <div className="space-y-2">
        {addresses.map((a) => (
          <div key={a.id} className="rounded-xl p-3 bg-white flex items-start gap-3">
            <MapPin size={18} className="text-amberDark mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-bold">{a.label || 'عنوان'} {a.isDefault && <span className="text-[10px] text-amberDark">(افتراضي)</span>}</p>
              <p className="text-xs text-gray-500">{a.city} · {a.district} · {a.street} {a.building}</p>
            </div>
            <button onClick={() => remove(a.id)}><Trash2 size={16} className="text-gray-400" /></button>
          </div>
        ))}
        {addresses.length === 0 && !showForm && <p className="text-sm text-gray-500 text-center py-8">لا توجد عناوين مضافة بعد.</p>}
      </div>
    </main>
  );
}
