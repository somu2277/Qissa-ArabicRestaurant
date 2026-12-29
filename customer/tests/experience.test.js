import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryIdOf, indexMenu, ingredients, features, recommendations, matchesDiet } from '../src/experience/menu.js';
import { smooth } from '../src/experience/motion.js';

const categories = [{ _id: 'active' }];
const items = [
  { _id: 'a', name: 'A', isVeg: true, isAvailable: true, price: 90, categoryId: { _id: 'active' } },
  { _id: 'b', name: 'B', isVeg: false, isAvailable: true, price: 200, categoryId: 'active' },
  { _id: 'c', isAvailable: false, categoryId: 'active' },
  { _id: 'd', isAvailable: true, categoryId: 'hidden' },
];
const offers = [{ menuItemId: { _id: 'b', price: 500 }, badgeText: 'Special', customPrice: 180 }];
const index = indexMenu(items, offers, categories);
const available = new Map([...index].filter(([, d]) => d.isAvailable));

test('joins both category shapes, excludes hidden categories and retains unavailable cards', () => {
  assert.deepEqual([...index.keys()], ['a','b','c']);
  assert.equal(categoryIdOf(items[0]), categoryIdOf(items[1]));
  assert.equal(index.get('b').price, 180);
  assert.equal(items[1].price, 200);
});

test('dietary filters accept only matching classifications', () => {
  assert.deepEqual(items.filter(d => matchesDiet(d,'veg')), [items[0]]);
  assert.deepEqual(items.filter(d => matchesDiet(d,'non-veg')), [items[1]]);
  assert.deepEqual(items.filter(d => matchesDiet(d,'all')), items);
});

test('recommendations join current records, preserving API order and reasons', () => {
  const results = recommendations([{ _id:'b', price:1000, matchReason:'Similar' }, ...items.slice(2)], available);
  assert.deepEqual(results, [{ ...index.get('b'), matchReason:'Similar' }]);
});

test('one, zero and filtered promotional records are safe', () => {
  assert.equal(features(available, offers, items).offers[0].price, 180);
  assert.equal(features(new Map(), offers, items).hero, undefined);
  const veg = features(new Map([['a',items[0]]]), offers, items);
  assert.deepEqual(veg.popular, [items[0]]);
  assert.deepEqual(veg.offers, []);
});

test('ingredients require explicit metadata and easing never overshoots', () => {
  assert.deepEqual(ingredients({ name:'Garlic & lemon' }), []);
  assert.deepEqual(ingredients({ ingredients:[' Garlic ','unknown'] }), [{label:' Garlic ',sprite:1}]);
  assert.deepEqual([-3,0,.5,1,5].map(smooth), [0,0,.5,1,1]);
});
