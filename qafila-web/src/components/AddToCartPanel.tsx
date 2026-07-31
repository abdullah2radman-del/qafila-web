'use client';
import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function AddToCartPanel({ product }: { product: any }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [variantId, setVariantId] = useState<string | undefined>(product.variants?.[0]?.id);
  const [added, setAdded] = useState(false);

  const variantOptions: Record<string, Set<string>> = {};
  (product.variants || []).forEach((v: any) => {
    Object.entries(v.options || {}).forEach(([k, val]: [string, any]) => {
      variantOptions[k] = variantOptions[k] || new Set();
      variantOptions[k].add(val);
    });
  });

  const handleAdd = async () => {
    await add(product.id, qty, variantId, product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div>
      {Object.entries(variantOptions).map(([key, values]) => (
        <div key={key} className="mt-4">
          <p className="text-sm font-bold mb-2">{key}</p>
          <div className="flex gap-2">
            {Array.from(values).map((val) => {
              const variant = product.variants.find((v: any) => v.options[key] === val);
              const selected = variant?.id === variantId;
              return (
                <button
                  key={val}
                  onClick={() => setVariantId(variant?.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border ${selected ? 'bg-night text-sand' : 'bg-white text-ink border-sandDark'}`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex items-center gap-3 mt-4">
        <p className="text-sm font-bold">الكمية</p>
        <div className="flex items-center gap-3 rounded-full px-3 py-1 border border-sandDark">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={14} /></button>
          <span className="text-sm w-4 text-center">{qty}</span>
          <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))}><Plus size={14} /></button>
        </div>
      </div>

      <button onClick={handleAdd} className="w-full mt-5 rounded-full py-3 font-bold text-sm bg-amber text-white">
        {added ? 'تمت الإضافة ✓' : `أضف إلى السلة — ${product.price * qty} ر.س`}
      </button>
    </div>
  );
}
