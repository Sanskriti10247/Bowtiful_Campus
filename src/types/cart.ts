import type { Product } from './product';

// One row in the bag.
// count = how many the shopper picked; product.quantity = the pack size ("500 ml").
export type CartItem = {
  product: Product;
  count: number;
};
