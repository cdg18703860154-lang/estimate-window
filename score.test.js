'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { score, interval, parseField } = require('./score.js');

test('worked examples and absolute gaps', () => {
  for (const [target, guess, points] of [
    [13, 15, 84], [580, 600, 96], [133, 120, 90], [93, 90, 96],
    [50, 45, 90], [50, 55, 90], [144, 144, 100], [1, 0, 0], [1, 2e9, 0]
  ]) assert.equal(score(target, guess), points);
});

test('zero admits every nonnegative integer, 100 requires an exact guess', () => {
  assert.deepEqual(interval(13, 0), { low: 0, high: Infinity, radius: Infinity });
  assert.deepEqual(interval(13, 100), { low: 13, high: 13, radius: 0 });
  assert.deepEqual(interval(13, 90), { low: 12, high: 14, radius: 1 });
});

test('multiply before dividing to avoid rounding an exact 7 percent up to 8', () => {
  assert.equal(score(100, 107), 93);
  assert.equal(score(100, 93), 93);
  assert.equal(score(1000, 1071), 92);
});

test('both ends are tight for every positive threshold, including large targets', () => {
  for (const target of [1, 2, 3, 13, 93, 100, 133, 580, 999999937, 1e9]) {
    for (let goal = 1; goal <= 100; goal++) {
      const { low, high } = interval(target, goal);
      assert.ok(score(target, low) >= goal && score(target, high) >= goal);
      assert.ok(score(target, low - 1) < goal && score(target, high + 1) < goal);
      assert.equal(BigInt(high - target), BigInt(target) * BigInt(100 - goal) / 100n);
    }
  }
});

test('validation rejects unsupported input and distinguishes blank from zero', () => {
  assert.equal(parseField('guess', ' '), null);
  assert.equal(parseField('guess', '0'), 0);
  for (const s of ['', '-7', '0', '1e6', '1.2', '1,000', '1000000001']) {
    assert.throws(() => parseField('target', s), RangeError);
  }
  for (const g of [-1, 101, 99.5, NaN]) assert.throws(() => interval(8, g), RangeError);
  assert.throws(() => score(0, 0), RangeError);
  assert.throws(() => score(13, 2000000001), RangeError);
});
