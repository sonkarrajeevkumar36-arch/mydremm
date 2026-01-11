import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { Toaster } from '@/components/ui/toaster';
import { BottomNav } from '@/components/layout/BottomNav';
import { TopAppBar } from '@/components/layout/TopAppBar';

export const metadata: Metadata = {
  title: 'ZYPSO mart - Freshness Delivered',
  description: 'Advanced Grocery Web App by Firebase Studio',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <div className="app-container">
          <AuthProvider>
            <CartProvider>
              <TopAppBar />
              <main className="flex-1 pb-[72px]">{children}</main>
              <BottomNav />
              <Toaster />
            </CartProvider>
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
