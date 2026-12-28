import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import { addItem, decrementItem, getTotals, removeItem } from './cartUpdates';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  totalItems: number; // sum of counts
  totalAmount: number; // sum of price × count
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

// Wraps the whole app once (in src/app/_layout.tsx) so every screen shares one bag.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional updates: each one starts from the latest bag (prev), so fast repeated
  // taps are never lost, and the helpers in cartUpdates.ts never mutate it.
  const addToCart = (product: Product) => {
    setCartItems((prev) => addItem(prev, product));
  };

  const decrementQuantity = (productId: string) => {
    setCartItems((prev) => decrementItem(prev, productId));
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => removeItem(prev, productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Derived on every render from cartItems, so they can never disagree with the bag.
  const { totalItems, totalAmount } = getTotals(cartItems);

  const getProductCount = (productId: string) =>
    cartItems.find((item) => item.product.id === productId)?.count ?? 0;

  return (
    <CartContext.Provider value={{
        cartItems,
        totalItems,
        totalAmount,
        addToCart,
        decrementQuantity,
        removeFromCart,
        clearCart,
        getProductCount,
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside <CartProvider>');
  }
  return context;
}
