import { getProductBySlug, getSimilarProducts } from '@/lib/api';
import { notFound } from 'next/navigation';
import ProductCard, { Stars } from '@/components/ProductCard';
import AddToCartPanel from '@/components/AddToCartPanel';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug).catch(() => null);
  if (!product) return {};
  return {
    title: `${product.nameAr} | قافلة`,
    description: product.descriptionAr,
    openGraph: { images: product.images?.[0]?.url ? [product.images[0].url] : [] },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug).catch(() => null);
  if (!product) notFound();
  const similar = await getSimilarProducts(product.id).catch(() => []);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.nameAr,
    description: product.descriptionAr,
    image: product.images?.map((i: any) => i.url) || [],
    offers: { '@type': 'Offer', price: product.price, priceCurrency: 'SAR', availability: product.stock > 0 ? 'InStock' : 'OutOfStock' },
    aggregateRating: product.reviewsCount > 0 ? { '@type': 'AggregateRating', ratingValue: product.ratingAvg, reviewCount: product.reviewsCount } : undefined,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="rounded-2xl overflow-hidden h-80 md:h-96">
            <img src={product.images?.[0]?.url} className="w-full h-full object-cover" alt={product.nameAr} />
          </div>
          <div className="flex gap-2 mt-2">
            {product.images?.map((im: any) => (
              <div key={im.id} className="w-14 h-14 rounded-lg overflow-hidden">
                <img src={im.url} className="w-full h-full object-cover" alt="" />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h1 className="font-display text-2xl font-extrabold text-night">{product.nameAr}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Stars rating={Number(product.ratingAvg) || 0} />
            <span className="text-xs text-gray-500">{product.ratingAvg} ({product.reviewsCount} تقييم) · بيع {product.soldCount}+</span>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="font-display text-2xl font-extrabold text-amberDark">{product.price} ر.س</span>
            {product.compareAtPrice && <span className="text-sm line-through text-gray-400">{product.compareAtPrice} ر.س</span>}
          </div>
          <p className="text-sm text-gray-500 mt-1">المخزون المتاح: {product.stock} قطعة</p>
          <p className="text-sm mt-4 leading-relaxed">{product.descriptionAr}</p>

          <AddToCartPanel product={product} />
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-extrabold text-night mb-3">منتجات مشابهة</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {similar.map((p: any) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
