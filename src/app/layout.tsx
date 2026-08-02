import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: 'قافلة | متجر إلكتروني',
  description: 'قافلة — تسوّق أزياء، إلكترونيات، عطور، ومستلزمات المنزل بأفضل الأسعار وشحن سريع.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AuthProvider>
          <CartProvider>
            <Header />
            <main className="pb-16">{children}</main>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
