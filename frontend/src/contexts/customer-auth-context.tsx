'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { customerStorage } from '@/lib/customer-storage';
import { accountService } from '@/services/account.service';
import { customerAuthService } from '@/services/customer.service';
import type { AuthResponse } from '@/types/auth';

interface CustomerUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

interface CustomerAuthContextValue {
  user: CustomerUser | null;
  isLoggedIn: boolean;
  authModalOpen: boolean;
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  initialTab: 'login' | 'register';
  login: (data: { email: string; password: string }) => Promise<AuthResponse>;
  register: (data: {
    name: string;
    email: string;
    password: string;
  }) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(
  null,
);

/**
 * Provedor de autenticação do cliente da vitrine.
 *
 * Mantém o estado da sessão do cliente (separado do admin), controla o modal
 * de login/cadastro e expõe helpers de autenticação.
 */
export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [initialTab, setInitialTab] = useState<'login' | 'register'>('login');

  useEffect(() => {
    setUser(customerStorage.getUser());
  }, []);

  const openAuthModal = useCallback((tab: 'login' | 'register' = 'login') => {
    setInitialTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const login = useCallback(
    async (data: { email: string; password: string }) => {
      const response = await customerAuthService.login(data);
      setUser(response.user);
      return response;
    },
    [],
  );

  const register = useCallback(
    async (data: { name: string; email: string; password: string }) => {
      const response = await customerAuthService.register(data);
      setUser(response.user);
      return response;
    },
    [],
  );

  const logout = useCallback(async () => {
    await customerAuthService.logout();
    setUser(null);
  }, []);

  const updateAvatar = useCallback(async (file: File) => {
    const updated = await accountService.uploadAvatar(file);
    setUser((prev) => {
      const next: CustomerUser = prev
        ? { ...prev, avatarUrl: updated.avatarUrl }
        : {
            id: updated.id,
            name: updated.name,
            email: updated.email,
            avatarUrl: updated.avatarUrl,
          };
      customerStorage.setUser(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: user !== null,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      initialTab,
      login,
      register,
      logout,
      updateAvatar,
    }),
    [
      user,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      initialTab,
      login,
      register,
      logout,
      updateAvatar,
    ],
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth(): CustomerAuthContextValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx)
    throw new Error(
      'useCustomerAuth deve ser usado dentro do CustomerAuthProvider.',
    );
  return ctx;
}
