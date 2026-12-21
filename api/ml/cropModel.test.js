const test = require('node:test');
const assert = require('node:assert/strict');
const { predictCrop, InputError } = require('./cropModel');

test('classifies a rice example from the dataset', () => {
  const result = predictCrop({
    N: 90, P: 42, K: 43, temperature: 20.87974371,
    humidity: 82.00274423, ph: 6.502985292, rainfall: 202.9355362,
  });
  assert.equal(result.crop, 'rice');
  assert.equal(result.alternatives.length, 2);
  assert.deepEqual(result.outsideTrainingRange, []);
});

test('rejects missing and implausible measurements', () => {
  assert.throws(() => predictCrop({ N: 90 }), InputError);
  assert.throws(() => predictCrop({
    N: 90, P: 42, K: 43, temperature: 20, humidity: 120, ph: 6.5, rainfall: 200,
  }), InputError);
});
