import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { buildParentSubcategoryCards } from '@/lib/parent-subcategories';
import { getCategoryDisplayName, getCategoryOrderLabel, getSubcategoryFields } from '@/lib/subcategory-routing';
import { buildWhatsAppMessage } from '@/lib/whatsapp-order';

const tortillaParent = 'tortillas-de-harina';
const specialty = 'Tortillas De Harina De Especialidad';
const legacyCategory = {
  name: `Tortillas de Harina - ${specialty}`,
  parentCategory: 'Tortillas de Harina',
  subcategory: specialty,
};

test('new subcategories keep the entered label and short names remain distinct between parents', () => {
  const fields = getSubcategoryFields(tortillaParent, ` ${specialty} `);
  assert.equal(fields.name, specialty);
  assert.equal(fields.subcategory, specialty);
  assert.equal(fields.parentCategory, 'Tortillas de Harina');
  const tortilla = getSubcategoryFields(tortillaParent, '1 Ingrediente');
  const pizza = getSubcategoryFields('pizzas-grandes', '1 Ingrediente');
  assert.equal(tortilla.subcategory, '1 Ingrediente');
  assert.notEqual(tortilla.name, pizza.name);
  assert.equal(getCategoryDisplayName(tortilla), '1 Ingrediente');
  assert.equal(getCategoryOrderLabel(tortilla), 'Tortillas de Harina 1 Ingrediente');
});

test('existing subcategories show just their saved label without changing the route or products', () => {
  const cards = buildParentSubcategoryCards([{
    ...legacyCategory,
    id: 'existing-id',
    routeName: legacyCategory.name,
    order: 1,
    itemCount: 3,
    source: legacyCategory,
  }], tortillaParent);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].label, specialty);
  assert.equal(cards[0].routeName, legacyCategory.name);
  assert.equal(cards[0].itemCount, 3);
  assert.equal(getCategoryDisplayName(legacyCategory), specialty);
  assert.equal(getCategoryOrderLabel(legacyCategory), specialty);
});

test('WhatsApp removes repeated category prefixes from new and previously saved carts', () => {
  const cartItem = { id: `${legacyCategory.name}::Gringo`, name: 'Gringo', quantity: 2, price: 45 };
  for (const categoryLabel of [
    getCategoryOrderLabel(legacyCategory),
    `Tortillas de Harina ${specialty}`,
    legacyCategory.name,
    undefined,
  ]) {
    const message = buildWhatsAppMessage([{ ...cartItem, categoryLabel }], 90);
    assert.match(message, /2x - Gringo\nProducto: Tortillas De Harina De Especialidad\nPrecio: Q 45\.00\nSubtotal: Q 90\.00/);
    assert.match(message, /Total: Q 90\.00 Gracias/);
  }
});

test('ordinary categories and legacy pizza subcategories retain their product context', () => {
  assert.equal(getCategoryDisplayName({ name: 'Hamburguesas' }), 'Hamburguesas');
  assert.equal(getCategoryOrderLabel({ name: 'Hamburguesas' }), 'Hamburguesas');
  assert.equal(getCategoryOrderLabel({ name: 'Pizzas Grandes de Especialidad' }), 'Pizzas Grandes Especialidades');
});
