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


test('normalizes saved settings and falls back safely for corrupt values', () => {
  const { normalizeSettings } = require('../src/core');
  assert.deepEqual(normalizeSettings({ wifi: false, brightness: 45, unknown: true }), {
    airplaneMode: false, wifi: false, bluetooth: true, mobileData: false,
    brightness: 45, volume: 55, darkMode: false
  });
  assert.deepEqual(normalizeSettings(null), {
    airplaneMode: false, wifi: true, bluetooth: true, mobileData: false,
    brightness: 75, volume: 55, darkMode: false
  });
});

test('clamps persisted slider settings to valid percentages', () => {
  const { normalizeSettings } = require('../src/core');
  const settings = normalizeSettings({ brightness: 140, volume: -10 });
  assert.equal(settings.brightness, 100);
  assert.equal(settings.volume, 0);
});


test('parses Android Debug Bridge device output without treating offline devices as ready', () => {
  const { parseAdbDevices } = require('../src/core');
  assert.deepEqual(parseAdbDevices('List of devices attached\\nemulator-5554\\tdevice\\nZX1G22B offline\\n'), [
    { id: 'emulator-5554', state: 'device', ready: true },
    { id: 'ZX1G22B', state: 'offline', ready: false }
  ]);
});

test('parses installed Android package names and ignores adb headers', () => {
  const { parseInstalledPackages } = require('../src/core');
  assert.deepEqual(parseInstalledPackages('package:com.android.settings\\npackage:com.example.demo\\n'), [
    'com.android.settings', 'com.example.demo'
  ]);
});

test('builds safe Android launch arguments from a validated package id', () => {
  const { buildLaunchArgs } = require('../src/core');
  assert.deepEqual(buildLaunchArgs('com.example.demo'), ['shell', 'monkey', '-p', 'com.example.demo', '1']);
  assert.throws(() => buildLaunchArgs('com.example;rm -rf /'), /Invalid package/);
});
