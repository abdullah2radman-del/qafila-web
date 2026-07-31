'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register({ name, phone, password });
      router.push('/account');
    } catch (e: any) {
      setError(e.message || 'تعذّر إنشاء الحساب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-6 pt-10">
      <h1 className="font-display text-xl font-extrabold text-center mb-1">إنشاء حساب جديد</h1>
      <p className="text-xs text-gray-500 text-center mb-6">انضم إلى قافلة وابدأ رحلة التسوق</p>
      <form onSubmit={submit}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم الكامل"
          className="w-full rounded-xl px-4 py-3 text-sm mb-3 outline-none border border-sandDark bg-white" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="رقم الهاتف"
          className="w-full rounded-xl px-4 py-3 text-sm mb-3 outline-none border border-sandDark bg-white" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور (٨ أحرف على الأقل)"
          className="w-full rounded-xl px-4 py-3 text-sm mb-4 outline-none border border-sandDark bg-white" />
        {error && <p className="text-xs text-seal mb-3">{error}</p>}
        <button disabled={loading} className="w-full rounded-full py-3 font-bold text-sm bg-amber text-white disabled:opacity-60">
          {loading ? 'جارِ الإنشاء...' : 'إنشاء الحساب'}
        </button>
      </form>
      <p className="text-center text-xs mt-4">
        لديك حساب بالفعل؟ <Link href="/login" className="font-bold text-amberDark">تسجيل الدخول</Link>
      </p>
    </div>
  );
}
