'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(identifier, password);
      router.push('/account');
    } catch (e: any) {
      setError(e.message || 'بيانات الدخول غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-6 pt-10">
      <h1 className="font-display text-xl font-extrabold text-center mb-1">تسجيل الدخول</h1>
      <p className="text-xs text-gray-500 text-center mb-6">أهلًا بعودتك إلى قافلة</p>
      <form onSubmit={submit}>
        <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="رقم الهاتف أو البريد الإلكتروني"
          className="w-full rounded-xl px-4 py-3 text-sm mb-3 outline-none border border-sandDark bg-white" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور"
          className="w-full rounded-xl px-4 py-3 text-sm mb-4 outline-none border border-sandDark bg-white" />
        {error && <p className="text-xs text-seal mb-3">{error}</p>}
        <button disabled={loading} className="w-full rounded-full py-3 font-bold text-sm bg-amber text-white disabled:opacity-60">
          {loading ? 'جارِ الدخول...' : 'دخول'}
        </button>
      </form>
      <p className="text-center text-xs mt-4">
        ليس لديك حساب؟ <Link href="/register" className="font-bold text-amberDark">إنشاء حساب</Link>
      </p>
    </div>
  );
}
