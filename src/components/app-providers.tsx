'use client';

import { FirebaseClientProvider } from '@/firebase/client-provider';
import { CartProvider } from '@/components/cart/cart-context';
import { AgencyProvider } from '@/components/agency/agency-context';
import { ChristmasSnow } from '@/components/atoms/christmas-snow';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AgencyProvider>
      <FirebaseClientProvider>
        <CartProvider>
          {children}
          <ChristmasSnow />
        </CartProvider>
      </FirebaseClientProvider>
    </AgencyProvider>
  );
}
