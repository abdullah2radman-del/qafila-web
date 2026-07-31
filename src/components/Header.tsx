'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Heart, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const [q, setQ] = useState('');
  const router = useRouter();
  const { user } = useAuth();
  const { items } = useCart();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 px-4 py-3 bg-night">
      <div className="flex items-center justify-between gap-3 max-w-6xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold text-sand">قافلة</span>
          <span className="text-lg">🐫</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/cart" className="relative">
            <ShoppingCart size={22} className="text-sand" />
            {count > 0 && (
              <span className="absolute -top-2 -left-2 text-[10px] bg-amber text-white rounded-full w-4 h-4 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <Link href={user ? '/account' : '/login'}>
            <User size={22} className="text-sand" />
          </Link>
        </div>
      </div>
      <form onSubmit={onSearch} className="mt-3 flex items-center rounded-xl px-3 py-2 gap-2 bg-white/10 max-w-6xl mx-auto">
        <Search size={18} className="text-sand" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث عن منتج، ماركة، أو فئة..."
          className="bg-transparent outline-none w-full text-sm text-sand placeholder:text-sand/60"
        />
      </form>
    </header>
  );
}
