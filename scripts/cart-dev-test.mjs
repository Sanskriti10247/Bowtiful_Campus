// Development checks for the bag update functions in src/context/cartUpdates.ts.
// Run with: npm run test:cart   (Node 22.18+ runs the .ts file directly)
import assert from 'node:assert/strict';

import { addItem, decrementItem, getTotals, removeItem, shouldClearBag } from '../src/context/cartUpdates.ts';

const notebook = { id: '17', name: 'Blossom Notebook', image: '', category_id: '7', quantity: 'A5', price: 50 };
const pen = { id: '5', name: 'Bow Gel Pen Set', image: '', category_id: '5', quantity: 'Pack of 6', price: 30 };
const twinA = { ...notebook, id: '9001', name: 'Twin Notebook' };
const twinB = { ...notebook, id: '9002', name: 'Twin Notebook' };

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS  ${name}`);
}

check('adding the same product twice makes one row with count 2', () => {
  const bag = addItem(addItem([], notebook), notebook);
  assert.equal(bag.length, 1);
  assert.equal(bag[0].count, 2);
});

check('same name but different IDs stay as two rows', () => {
  const bag = addItem(addItem([], twinA), twinB);
  assert.equal(bag.length, 2);
});

check('add never mutates the old bag', () => {
  const before = addItem([], notebook);
  const snapshot = JSON.stringify(before);
  addItem(before, notebook);
  assert.equal(JSON.stringify(before), snapshot);
});

check('ADD → 1 → plus → 2 → minus → 1 → minus → removed', () => {
  let bag = addItem([], notebook);
  bag = addItem(bag, notebook);
  bag = decrementItem(bag, notebook.id);
  assert.equal(bag[0].count, 1);
  bag = decrementItem(bag, notebook.id);
  assert.equal(bag.length, 0);
});

check('decrementing an unknown ID changes nothing', () => {
  const bag = addItem(addItem([], notebook), pen);
  const after = decrementItem(bag, 'does-not-exist');
  assert.equal(after, bag); // same array returned
  assert.deepEqual(after.map((item) => [item.product.id, item.count]), [['17', 1], ['5', 1]]);
});

check('decrement only touches the chosen row', () => {
  let bag = addItem(addItem(addItem([], notebook), notebook), pen);
  bag = decrementItem(bag, notebook.id);
  assert.deepEqual(bag.map((item) => [item.product.id, item.count]), [['17', 1], ['5', 1]]);
});

check('2 × ₹50 notebooks + 1 × ₹30 pen = 3 items, ₹130.00', () => {
  const bag = addItem(addItem(addItem([], notebook), notebook), pen);
  const { totalItems, totalAmount } = getTotals(bag);
  assert.equal(totalItems, 3);
  assert.equal(totalAmount.toFixed(2), '130.00');
});

check('one notebook fewer = 2 items, ₹80.00', () => {
  const bag = decrementItem(addItem(addItem(addItem([], notebook), notebook), pen), notebook.id);
  const { totalItems, totalAmount } = getTotals(bag);
  assert.equal(totalItems, 2);
  assert.equal(totalAmount.toFixed(2), '80.00');
});

check('empty bag = 0 items, ₹0.00', () => {
  assert.deepEqual(getTotals([]), { totalItems: 0, totalAmount: 0 });
});

const pencil = { id: '6', name: 'Pastel Pencil Bundle', image: '', category_id: '5', quantity: 'Pack of 10', price: 80 };
const eraser = { id: '7', name: 'Bow Eraser', image: '', category_id: '5', quantity: '1 piece', price: 25 };
const sampleBag = () => {
  let bag = addItem(addItem([], pencil), pencil);
  for (let i = 0; i < 3; i += 1) bag = addItem(bag, eraser);
  return bag;
};

check('₹80 × 2 and ₹25 × 3 = 5 units, 2 rows, ₹235.00', () => {
  const bag = sampleBag();
  const { totalItems, totalAmount } = getTotals(bag);
  assert.equal(bag.length, 2);
  assert.equal(totalItems, 5);
  assert.equal(totalAmount.toFixed(2), '235.00');
});

check('remove the ₹80 row: ₹75.00 remains and the eraser row is untouched', () => {
  const bag = removeItem(sampleBag(), pencil.id);
  assert.deepEqual(bag.map((item) => [item.product.id, item.count]), [['7', 3]]);
  assert.equal(getTotals(bag).totalAmount.toFixed(2), '75.00');
});

check('bag is cleared on sign-out and on account change, kept otherwise', () => {
  assert.equal(shouldClearBag('SIGNED_OUT', 'a', null), true);
  assert.equal(shouldClearBag('SIGNED_IN', 'a', 'b'), true);
  assert.equal(shouldClearBag('SIGNED_IN', null, 'a'), false); // guest signs in: keep the bag
  assert.equal(shouldClearBag('TOKEN_REFRESHED', 'a', 'a'), false);
  assert.equal(shouldClearBag('INITIAL_SESSION', null, null), false);
});

console.log(`\n${passed} checks passed`);
