import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure bag updates: each takes the current bag and returns a NEW array (never mutates).
// CartContext passes them to setCartItems(prev => ...), and scripts/cart-dev-test.mjs tests them directly.

// Same product again → count + 1 on its row; new product → new row with count 1.
export function addItem(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    return items.map((item) =>
      item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
    );
  }
  return [...items, { product, count: 1 }];
}

// Count − 1; a row that reaches 0 is removed. Unknown ID → bag returned unchanged.
export function decrementItem(items: CartItem[], productId: string): CartItem[] {
  if (!items.some((item) => item.product.id === productId)) return items;
  return items
    .map((item) => (item.product.id === productId ? { ...item, count: item.count - 1 } : item))
    .filter((item) => item.count > 0);
}
