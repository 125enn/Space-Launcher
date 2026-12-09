const test = require('node:test');
const assert = require('node:assert/strict');
const { formatClock, calculate, getNextScreen } = require('../src/core');

test('formats a 24-hour time as an iPhone-style 12-hour clock', () => {
  assert.equal(formatClock(new Date('2026-12-09T16:05:00')), '4:05');
  assert.equal(formatClock(new Date('2026-12-09T00:09:00')), '12:09');
});

test('calculator evaluates basic arithmetic safely', () => {
  assert.equal(calculate('12 + 8 × 2'), '28');
  assert.equal(calculate('9 ÷ 3'), '3');
});

test('calculator rejects malformed and unsafe expressions', () => {
  assert.equal(calculate('2 +'), 'Error');
  assert.equal(calculate('alert(1)'), 'Error');
});

test('screen navigation returns a home screen for the home action', () => {
  assert.equal(getNextScreen('settings', 'home'), 'home');
  assert.equal(getNextScreen('home', 'lock'), 'lock');
});
