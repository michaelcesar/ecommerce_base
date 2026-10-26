'use client';

import { CartProvider } from '@/contexts/cart-context';
import { CustomerAuthProvider } from '@/contexts/customer-auth-context';
import { CartDrawer } from '@/components/organisms/CartDrawer';
import { CustomerAuthModal } from '@/components/organisms/CustomerAuthModal';

/**
 * Providers de estado cliente da vitrine.
 *
 * Agrupa {@link CustomerAuthProvider}, {@link CartProvider} e os modais
 * globais num único componente para que `(store)/layout.tsx` e a página de
 * prévia de template compartilhem exatamente o mesmo conjunto de providers
 * sem duplicação. Adicionar um novo provider global aqui é suficiente.
 *
 * @param props.children - Subárvore da vitrine (AnnouncementBar, Header, main, Footer).
 */
export function StoreClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerAuthProvider>
      <CartProvider>
        {children}
        <CartDrawer />
        <CustomerAuthModal />
      </CartProvider>
    </CustomerAuthProvider>
  );
}
