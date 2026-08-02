import { getProducts, getCategories } from '@/lib/api';
import ProductCard from '@/components/ProductCard';

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string; sort?: string; minPrice?: string; maxPrice?: string };
}) {
  const [result, categories] = await Promise.all([
    getProducts(searchParams).catch(() => ({ items: [], total: 0 })),
    getCategories().catch(() => []),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 pt-4">
      <h1 className="font-display text-lg font-extrabold mb-3">
        {searchParams.q ? `نتائج البحث عن "${searchParams.q}"` : 'كل المنتجات'} ({result.total})
      </h1>

      <div className="flex gap-2 overflow-x-auto pb-4">
        {categories.map((c: any) => (
          <a
            key={c.id}
            href={`/products?category=${c.slug}`}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${searchParams.category === c.slug ? 'bg-night text-sand' : 'bg-white text-ink'}`}
          >
            {c.nameAr}
          </a>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {result.items.map((p: any) => <ProductCard key={p.id} p={p} />)}
      </div>
      {result.items.length === 0 && <p className="text-center text-sm text-gray-500 py-10">لا توجد نتائج مطابقة.</p>}
    </div>
  );
}
