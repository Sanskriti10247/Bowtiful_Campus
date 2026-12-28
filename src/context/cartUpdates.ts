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

// Drops the whole row for one product, whatever its count. Other rows are untouched.
export function removeItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

// Should the bag be emptied after an auth event? previousUserId = who was last signed in here
// (null for a guest), userId = who the event says is signed in now.
//   sign out, or the session ended on its own  → yes
//   a different account than last time         → yes
//   guest signs in (keeps what they picked), token refresh, same user → no
export function shouldClearBag(event: string, previousUserId: string | null, userId: string | null) {
  if (event === 'SIGNED_OUT') return true;
  return previousUserId !== null && userId !== null && previousUserId !== userId;
}

// Totals are always worked out from the bag itself, never stored separately.
// 2 × ₹50 notebooks + 1 × ₹30 pen → { totalItems: 3, totalAmount: 130 }
export function getTotals(items: CartItem[]) {
  return {
    totalItems: items.reduce((sum, item) => sum + item.count, 0),
    totalAmount: items.reduce((sum, item) => sum + item.product.price * item.count, 0),
  };
}
