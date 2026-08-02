'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as api from '@/lib/api';
import { useAuth } from './AuthContext';

interface CartState {
  items: any[];
  subtotal: number;
  loading: boolean;
  add: (productId: string, quantity: number, variantId?: string, productSnapshot?: any) => Promise<void>;
  updateQty: (itemId: string, quantity: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartState | null>(null);
const GUEST_KEY = 'qafila_guest_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadGuestCart = () => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
    } catch {
      return [];
    }
  };
  const saveGuestCart = (list: any[]) => localStorage.setItem(GUEST_KEY, JSON.stringify(list));

  const refresh = async () => {
    if (!token) {
      setItems(loadGuestCart());
      return;
    }
    setLoading(true);
    try {
      const res = await api.getCart(token);
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  };

  // عند تسجيل الدخول: ادمج سلة الضيف مع سلة السيرفر ثم فرّغ التخزين المحلي
  useEffect(() => {
    (async () => {
      if (token) {
        const guest = loadGuestCart();
        for (const g of guest) {
          await api.addToCart(token, g.productId, g.quantity, g.variantId).catch(() => {});
        }
        if (guest.length) localStorage.removeItem(GUEST_KEY);
      }
      await refresh();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const add = async (productId: string, quantity: number, variantId?: string, productSnapshot?: any) => {
    if (token) {
      await api.addToCart(token, productId, quantity, variantId);
      await refresh();
    } else {
      const list = loadGuestCart();
      const existing = list.find((i: any) => i.productId === productId && i.variantId === variantId);
      if (existing) existing.quantity += quantity;
      else list.push({ id: `${productId}-${variantId || 'default'}`, productId, variantId, quantity, product: productSnapshot });
      saveGuestCart(list);
      setItems(list);
    }
  };

  const updateQty = async (itemId: string, quantity: number) => {
    if (token) {
      await api.updateCartItem(token, itemId, quantity);
      await refresh();
    } else {
      const list = loadGuestCart().map((i: any) => (i.id === itemId ? { ...i, quantity } : i));
      saveGuestCart(list);
      setItems(list);
    }
  };

  const remove = async (itemId: string) => {
    if (token) {
      await api.removeCartItem(token, itemId);
      await refresh();
    } else {
      const list = loadGuestCart().filter((i: any) => i.id !== itemId);
      saveGuestCart(list);
      setItems(list);
    }
  };

  useEffect(() => {
    if (!token) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subtotal = items.reduce((sum, i) => {
    const price = Number(i.variant?.priceOverride ?? i.product?.price ?? 0);
    return sum + price * i.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ items, subtotal, loading, add, updateQty, remove, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart يجب أن يُستخدم داخل CartProvider');
  return ctx;
}
