const test = require('node:test'), assert = require('node:assert');
const { cards, rules } = require('../bunker-cards.json');

test('card file is complete and usable', () => {
  assert.equal(Object.keys(cards).length, 12);
  assert.equal(Object.values(cards).flat().length, 511);
  assert.equal(rules.length, 19);
  for (const [k, list] of Object.entries(cards)) {
    assert.equal(new Set(list.map((c) => c.id)).size, list.length, k);
    assert.ok(list.every((c) => c.title && (c.sub === undefined || /\D/.test(c.sub))), k);
  }
  assert.ok(cards['Fəlakət'].every((c) => Number.isInteger(c.years) && c.outside && c.alive));
  const clean = (k) => cards[k].filter((c) => !c.adult).length;
  assert.ok(clean('Xüsusi') >= 32);
  for (const k of ['Peşə', 'Biologiya', 'Sağlamlıq', 'Hobbi', 'Fobiya', 'Baqaj', 'Xarakter', 'Fakt']) assert.ok(clean(k) >= 16, k);
});
