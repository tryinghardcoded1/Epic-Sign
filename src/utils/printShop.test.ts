import assert from 'node:assert/strict';
import test from 'node:test';
import { PRINT_SHOP_PRODUCTS } from '../data/printShopData';
import { validatePrintLineInput } from './printShop';

test('printShop catalog has 6 exact products with exact defaults and options', () => {
  assert.equal(PRINT_SHOP_PRODUCTS.length, 6);
  const mesh = PRINT_SHOP_PRODUCTS.find((p) => p.id === 'mesh-banners')!;
  const vinyl = PRINT_SHOP_PRODUCTS.find((p) => p.id === 'vinyl-banners')!;
  const retractable = PRINT_SHOP_PRODUCTS.find((p) => p.id === 'retractable-banners')!;
  assert.ok(vinyl.selectFields[0].options.includes('Pole pockets — details in notes'));
  assert.ok(!mesh.selectFields[0].options.includes('Pole pockets — details in notes'));
  assert.equal(retractable.allowsCustomSize, false);
  assert.deepEqual(retractable.sizeOptions, ['33 in wide', '36 in wide']);
});

test('validatePrintLineInput rejects zero, negative, fractional quantities and invalid custom sizes', () => {
  const vinyl = PRINT_SHOP_PRODUCTS.find((p) => p.id === 'vinyl-banners')!;
  assert.equal(
    validatePrintLineInput(vinyl, { sizeMode: 'preset', width: '', height: '', quantity: '0' }).valid,
    false,
  );
  assert.equal(
    validatePrintLineInput(vinyl, { sizeMode: 'preset', width: '', height: '', quantity: '-2' }).valid,
    false,
  );
  assert.equal(
    validatePrintLineInput(vinyl, { sizeMode: 'preset', width: '', height: '', quantity: '1.5' }).valid,
    false,
  );
  assert.equal(
    validatePrintLineInput(vinyl, { sizeMode: 'custom', width: '-4', height: '3', quantity: '1' }).valid,
    false,
  );
  assert.equal(
    validatePrintLineInput(vinyl, { sizeMode: 'custom', width: '10', height: '4', quantity: '2' }).valid,
    true,
  );
});

test('validatePrintLineInput rejects custom sizes for retractable banners', () => {
  const retractable = PRINT_SHOP_PRODUCTS.find((p) => p.id === 'retractable-banners')!;
  const result = validatePrintLineInput(retractable, {
    sizeMode: 'custom',
    width: '40',
    height: '80',
    quantity: '1',
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.size);
});
