import { getCategories, getBanners, getProducts } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import BannerCarousel from '@/components/BannerCarousel';
import Link from 'next/link';

// صفحة تُعاد كتابتها كل 60 ثانية (ISR) — سرعة عالية + محتوى شبه محدّث لمحركات البحث
export const revalidate = 60;

export default async function HomePage() {
  const [categories, banners, featured] = await Promise.all([
    getCategories().catch(() => []),
    getBanners().catch(() => []),
    getProducts({ sort: 'best_selling', pageSize: 8 }).catch(() => ({ items: [] })),
  ]);

  return (
    <div className="max-w-6xl mx-auto">
      {banners.length > 0 && <div className="px-4 pt-4"><BannerCarousel banners={banners} /></div>}

      <div className="flex gap-3 overflow-x-auto px-4 pt-5 pb-1">
        {categories.map((c: any) => (
          <Link key={c.id} href={`/products?category=${c.slug}`} className="flex-shrink-0 flex flex-col items-center gap-1.5 w-20">
            <div className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center text-2xl">
              {c.iconUrl ? <img src={c.iconUrl} className="w-7 h-7" alt="" /> : '🛍️'}
            </div>
            <span className="text-xs text-center">{c.nameAr}</span>
          </Link>
        ))}
      </div>

      <section className="px-4 mt-6">
        <h2 className="font-display text-xl font-extrabold text-night mb-3">الأكثر مبيعًا</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.items.map((p: any) => <ProductCard key={p.id} p={p} />)}
        </div>
        {featured.items.length === 0 && (
          <p className="text-sm text-gray-500 py-8 text-center">
            لا توجد منتجات بعد — تأكد أن الـ Backend يعمل وقاعدة البيانات مُعبّأة (npm run prisma:seed).
          </p>
        )}
      </section>
    </div>
  );
}
