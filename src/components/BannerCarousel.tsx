'use client';
import { useEffect, useState } from 'react';

export default function BannerCarousel({ banners }: { banners: any[] }) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % banners.length), 4500);
    return () => clearInterval(t);
  }, [banners.length]);

  return (
    <div className="relative rounded-2xl overflow-hidden h-48 md:h-64">
      {banners.map((b, i) => (
        <div key={b.id} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: i === slide ? 1 : 0 }}>
          <img src={b.imageUrl} className="w-full h-full object-cover" alt={b.title || ''} />
          <div className="absolute inset-0 flex flex-col justify-center px-6" style={{ background: 'linear-gradient(90deg, rgba(20,51,58,0.85), rgba(20,51,58,0.15))' }}>
            {b.title && <h3 className="font-display text-xl font-extrabold text-sand">{b.title}</h3>}
            {b.subtitle && <p className="text-sm mt-1 text-sand/90">{b.subtitle}</p>}
          </div>
        </div>
      ))}
      <div className="absolute bottom-2 right-1/2 translate-x-1/2 flex gap-1.5">
        {banners.map((_, i) => (
          <span
            key={i}
            onClick={() => setSlide(i)}
            className="cursor-pointer rounded-full transition-all"
            style={{ width: i === slide ? 16 : 6, height: 6, background: i === slide ? '#C97A2B' : 'rgba(255,255,255,0.6)' }}
          />
        ))}
      </div>
    </div>
  );
}
