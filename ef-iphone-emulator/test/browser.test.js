const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeBrowserUrl } = require('../src/core');

test('normalizes a bare domain to HTTPS', () => {
  assert.equal(normalizeBrowserUrl('example.com'), 'https://example.com/');
});

test('turns plain search text into an in-app search URL', () => {
  assert.equal(normalizeBrowserUrl('cats and dogs'), 'https://www.google.com/search?q=cats%20and%20dogs');
});

test('allows only HTTP and HTTPS destinations', () => {
  assert.equal(normalizeBrowserUrl('javascript:alert(1)'), null);
  assert.equal(normalizeBrowserUrl('file:///C:/secret.txt'), null);
});

test('rejects empty and malformed addresses', () => {
  assert.equal(normalizeBrowserUrl('   '), null);
  assert.equal(normalizeBrowserUrl('https://'), null);
});
