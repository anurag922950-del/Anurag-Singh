import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultSettings,
  createInitialProgress,
  decodeSettingsFromHash,
  DEFAULT_FLOWERS,
  encodeSettingsToHash,
  formatPossessiveTitle,
  getBloomStats,
  getNextScreen,
  getPrevScreen,
  sanitizeName,
  toggleFlowerBloomed,
  validateGiftSettings,
} from './giftState';

test('formatPossessiveTitle handles regular and s-ending names', () => {
  assert.equal(formatPossessiveTitle('Maya'), "Maya's Little World");
  assert.equal(formatPossessiveTitle('Iris'), "Iris' Little World");
  assert.equal(formatPossessiveTitle('   '), "Habiba's Little World");
  assert.equal(sanitizeName('  Elena   Rose  '), 'Elena Rose');
});

test('flower blooming tracks unique bloomed flowers and calculates stats', () => {
  let progress = createInitialProgress();
  assert.equal(getBloomStats(progress).bloomedCount, 0);
  assert.equal(getBloomStats(progress).allBloomed, false);

  progress = toggleFlowerBloomed(progress, DEFAULT_FLOWERS[0].id);
  progress = toggleFlowerBloomed(progress, DEFAULT_FLOWERS[0].id); // idempotent
  assert.equal(getBloomStats(progress).bloomedCount, 1);

  for (const flower of DEFAULT_FLOWERS) {
    progress = toggleFlowerBloomed(progress, flower.id);
  }
  const finalStats = getBloomStats(progress);
  assert.equal(finalStats.bloomedCount, DEFAULT_FLOWERS.length);
  assert.equal(finalStats.allBloomed, true);
  assert.equal(finalStats.percent, 100);
});

test('validateGiftSettings rejects empty required fields and preserves valid overrides', () => {
  const invalid = validateGiftSettings({
    herName: '   ',
    letterMessage: '',
    surpriseMessage: 'Hi',
  });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errors.length, 2);

  const valid = validateGiftSettings({
    herName: 'Chloe',
    senderName: 'Sam',
    letterMessage: 'Always cheering for you!',
    surpriseMessage: 'Happy Friendship Day!',
    flowerMessages: {
      [DEFAULT_FLOWERS[0].id]: 'Custom rose note',
    },
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.normalized.herName, 'Chloe');
  assert.equal(valid.normalized.flowerMessages[DEFAULT_FLOWERS[0].id], 'Custom rose note');
});

test('encodeSettingsToHash and decodeSettingsFromHash roundtrip Unicode safely', () => {
  const settings = createDefaultSettings();
  settings.herName = 'Sana 🌸';
  settings.letterMessage = 'You make every day brighter 🌷💗';
  const hash = encodeSettingsToHash(settings);
  const decoded = decodeSettingsFromHash(hash);
  assert.ok(decoded);
  assert.equal(decoded.herName, 'Sana 🌸');
  assert.equal(decoded.letterMessage, 'You make every day brighter 🌷💗');
  assert.equal(decodeSettingsFromHash('#invalid=123'), null);
});

test('screen navigation helpers traverse screens in order', () => {
  assert.equal(getNextScreen('welcome'), 'garden');
  assert.equal(getNextScreen('surprise'), null);
  assert.equal(getPrevScreen('welcome'), null);
  assert.equal(getPrevScreen('memories'), 'letter');
});
