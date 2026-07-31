const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    // الصفحات العامة (منتجات/تصنيفات) تُعاد كتابتها كل 60 ثانية لتحسين SEO والسرعة معًا
    next: options.method && options.method !== 'GET' ? undefined : { revalidate: 60 },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: 'حدث خطأ غير متوقع' }));
    throw new ApiError(body.message || 'حدث خطأ غير متوقع', res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---------- كتالوج (عام) ----------
export const getCategories = () => request<any[]>('/categories');
export const getBanners = () => request<any[]>('/banners');
export const getProducts = (params: Record<string, string | number | undefined> = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][],
  ).toString();
  return request<{ items: any[]; total: number; page: number; totalPages: number }>(`/products${qs ? `?${qs}` : ''}`);
};
export const getProductBySlug = (slug: string) => request<any>(`/products/${slug}`);
export const getSimilarProducts = (id: string) => request<any[]>(`/products/${id}/similar`);
export const getProductReviews = (id: string) => request<any[]>(`/products/${id}/reviews`);

// ---------- مصادقة ----------
export const login = (identifier: string, password: string) =>
  request<{ user: any; accessToken: string; refreshToken: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });

export const register = (data: { name: string; phone?: string; email?: string; password: string }) =>
  request<{ user: any; accessToken: string; refreshToken: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const getMe = (token: string) => request<any>('/auth/me', {}, token);

// ---------- السلة (تتطلب توكن) ----------
export const getCart = (token: string) => request<{ items: any[]; subtotal: number }>('/cart', {}, token);
export const addToCart = (token: string, productId: string, quantity: number, variantId?: string) =>
  request('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity, variantId }) }, token);
export const updateCartItem = (token: string, itemId: string, quantity: number) =>
  request(`/cart/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }, token);
export const removeCartItem = (token: string, itemId: string) =>
  request(`/cart/${itemId}`, { method: 'DELETE' }, token);

// ---------- عناوين ----------
export const getAddresses = (token: string) => request<any[]>('/addresses', {}, token);
export const createAddress = (
  token: string,
  data: { label?: string; city: string; district: string; street: string; building?: string; isDefault?: boolean },
) => request<any>('/addresses', { method: 'POST', body: JSON.stringify(data) }, token);
export const deleteAddress = (token: string, id: string) => request(`/addresses/${id}`, { method: 'DELETE' }, token);

// ---------- كوبونات وطلبات ----------
export const validateCoupon = (code: string, subtotal: number) =>
  request<{ valid: boolean; discount: number }>('/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal }),
  });

export const createOrder = (token: string, addressId: string, paymentMethod: 'cod' | 'card', couponCode?: string) =>
  request('/orders', { method: 'POST', body: JSON.stringify({ addressId, paymentMethod, couponCode }) }, token);

export const getMyOrders = (token: string) => request<any[]>('/orders', {}, token);
export const getOrder = (token: string, id: string) => request<any>(`/orders/${id}`, {}, token);
