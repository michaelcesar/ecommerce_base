'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';

/** Chave de persistência da sacola no `localStorage` (versionada). */
const STORAGE_KEY = 'app-cart-v1';

/** Item presente na sacola de compras. */
export interface CartItem {
  productId: string;
  productName: string;
  slug: string;
  sizeLabel: string;
  /** Cor escolhida (quando o produto tem variações de cor). */
  colorLabel?: string | null;
  price: number;
  quantity: number;
  imageUrl?: string | null;
}

/** Referência de uma linha da sacola (produto + tamanho + cor). */
type LineRef = Pick<CartItem, 'productId' | 'sizeLabel' | 'colorLabel'>;

/**
 * Determina se dois itens ocupam a mesma linha da sacola.
 *
 * A linha é única por produto + tamanho + cor — assim a mesma peça em cores
 * diferentes (ou tamanhos diferentes) ocupa linhas separadas.
 */
function sameLine(a: LineRef, b: LineRef): boolean {
  return (
    a.productId === b.productId &&
    a.sizeLabel === b.sizeLabel &&
    (a.colorLabel ?? '') === (b.colorLabel ?? '')
  );
}

/**
 * Lê a sacola persistida do `localStorage` (tolerante a ambiente sem `window`,
 * JSON inválido ou storage indisponível).
 */
function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

/** Persiste a sacola no `localStorage`, ignorando falhas (quota/modo privado). */
function saveCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage indisponível — segue sem persistir */
  }
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

type CartAction =
  | { type: 'ADD_ITEM'; item: CartItem }
  | { type: 'REMOVE_ITEM'; ref: LineRef }
  | { type: 'UPDATE_QTY'; ref: LineRef; quantity: number }
  | { type: 'HYDRATE'; items: CartItem[] }
  | { type: 'CLEAR' }
  | { type: 'OPEN' }
  | { type: 'CLOSE' };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, items: action.items };
    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex((i) =>
        sameLine(i, action.item),
      );
      if (existingIndex >= 0) {
        const items = [...state.items];
        items[existingIndex] = {
          ...items[existingIndex],
          quantity: items[existingIndex].quantity + 1,
        };
        return { ...state, items, isOpen: true };
      }
      return {
        ...state,
        items: [...state.items, { ...action.item, quantity: 1 }],
        isOpen: true,
      };
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((i) => !sameLine(i, action.ref)),
      };
    case 'UPDATE_QTY': {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => !sameLine(i, action.ref)),
        };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          sameLine(i, action.ref) ? { ...i, quantity: action.quantity } : i,
        ),
      };
    }
    case 'CLEAR':
      return { ...state, items: [] };
    case 'OPEN':
      return { ...state, isOpen: true };
    case 'CLOSE':
      return { ...state, isOpen: false };
    default:
      return state;
  }
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  totalPrice: number;
  addItem: (item: CartItem) => void;
  removeItem: (ref: LineRef) => void;
  updateQty: (ref: LineRef, quantity: number) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/**
 * Provedor global da sacola de compras.
 *
 * Gerencia items, quantidades e o estado de abertura do drawer via `useReducer`.
 * Cada linha é única por produto + tamanho + cor. Deve envolver a árvore da
 * vitrine para que CartButton, CartDrawer e PurchasePanel acessem o contexto.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    isOpen: false,
  });

  /**
   * Hidrata a sacola do localStorage após a montagem (no cliente), evitando
   * mismatch de hidratação — o servidor e o 1º render do cliente são vazios.
   */
  useEffect(() => {
    const stored = loadCart();
    if (stored.length) dispatch({ type: 'HYDRATE', items: stored });
  }, []);

  /**
   * Persiste a cada mudança nos itens, pulando a 1ª execução (montagem/
   * hidratação) para não sobrescrever o que foi carregado com o estado inicial
   * vazio.
   */
  const persistReady = useRef(false);
  useEffect(() => {
    if (!persistReady.current) {
      persistReady.current = true;
      return;
    }
    saveCart(state.items);
  }, [state.items]);

  const addItem = useCallback(
    (item: CartItem) => dispatch({ type: 'ADD_ITEM', item }),
    [],
  );
  const removeItem = useCallback(
    (ref: LineRef) => dispatch({ type: 'REMOVE_ITEM', ref }),
    [],
  );
  const updateQty = useCallback(
    (ref: LineRef, quantity: number) =>
      dispatch({ type: 'UPDATE_QTY', ref, quantity }),
    [],
  );
  const clear = useCallback(() => dispatch({ type: 'CLEAR' }), []);
  const openDrawer = useCallback(() => dispatch({ type: 'OPEN' }), []);
  const closeDrawer = useCallback(() => dispatch({ type: 'CLOSE' }), []);

  const totalItems = useMemo(
    () => state.items.reduce((sum, i) => sum + i.quantity, 0),
    [state.items],
  );
  const totalPrice = useMemo(
    () => state.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [state.items],
  );

  const value = useMemo(
    () => ({
      items: state.items,
      isOpen: state.isOpen,
      totalItems,
      totalPrice,
      addItem,
      removeItem,
      updateQty,
      clear,
      openDrawer,
      closeDrawer,
    }),
    [
      state.items,
      state.isOpen,
      totalItems,
      totalPrice,
      addItem,
      removeItem,
      updateQty,
      clear,
      openDrawer,
      closeDrawer,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Hook para acessar a sacola de compras em qualquer Client Component.
 *
 * @throws Erro se usado fora do `CartProvider`.
 */
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro do CartProvider.');
  return ctx;
}
