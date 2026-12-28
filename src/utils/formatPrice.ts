// One place for how money looks in the app.

// Shelf price on a product card: whole rupees stay short (₹129), anything else
// always gets two decimals (₹59.50, never ₹59.5).
export function formatPrice(amount: number): string {
  return Number.isInteger(amount) ? `₹${amount}` : `₹${amount.toFixed(2)}`;
}

// Money in the bag (unit price, line totals, totals): always two decimals (₹129.00).
export function formatAmount(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}
