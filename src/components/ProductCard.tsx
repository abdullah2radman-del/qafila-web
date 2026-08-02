'use client';
import Link from 'next/link';
import { Heart, Star, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} fill={i < Math.round(rating) ? '#B98B34' : 'none'} color="#B98B34" strokeWidth={1.5} />
      ))}
    </div>
  );
}

export default function ProductCard({ p }: { p: any }) {
  const { add } = useCart();
  const image = p.images?.[0]?.url || 'https://picsum.photos/seed/placeholder/400/400';

  return (
    <div className="relative rounded-2xl overflow-hidden bg-white shadow-sm">
      <Link href={`/products/${p.slug}`}>
        <div className="relative h-48 overflow-hidden">
          <img src={image} alt={p.nameAr} className="w-full h-full object-cover" />
        </div>
        <div className="p-3">
          <p className="text-sm font-medium truncate">{p.nameAr}</p>
          <div className="mt-1"><Stars rating={Number(p.ratingAvg) || 0} /></div>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="font-display font-extrabold text-amberDark text-base">{p.price} ر.س</span>
            {p.compareAtPrice && <span className="text-xs line-through text-gray-400">{p.compareAtPrice}</span>}
          </div>
        </div>
      </Link>
      <button
        onClick={() => add(p.id, 1, undefined, p)}
        className="mx-3 mb-3 w-[calc(100%-1.5rem)] rounded-lg py-1.5 text-xs font-bold flex items-center justify-center gap-1 bg-night text-sand"
      >
        <Plus size={14} /> أضف للسلة
      </button>
    </div>
  );
}
