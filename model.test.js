import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from './model.js';

test('underwriting applies vacancy before expenses and computes cap rate', () => {
  assert.deepEqual(evaluate({ rent:100000, vacancy:10, expenses:20000, price:1000000 }),
    { collected:90000, noi:70000, capRate:7 });
  assert.equal(evaluate({ rent:100, vacancy:100, expenses:20, price:10 }).capRate,-200);
  assert.equal(evaluate({ rent:100, vacancy:0, expenses:0, price:0 }).capRate,null);
});
