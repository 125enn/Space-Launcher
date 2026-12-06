'use strict';
function normalizeWebsite(input) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('Enter a website address.');
  let value = input.trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) throw new Error('Only HTTP and HTTPS websites are supported.');
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  let parsed; try { parsed = new URL(value); } catch { throw new Error('Enter a valid website address.'); }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Only HTTP and HTTPS websites are supported.');
  if (parsed.username || parsed.password) throw new Error('Credentials are not allowed in website addresses.');
  if (!parsed.hostname || !parsed.hostname.includes('.') || /\s/.test(parsed.hostname)) throw new Error('Enter a valid website address.');
  if (parsed.port && (Number(parsed.port) < 1 || Number(parsed.port) > 65535)) throw new Error('Enter a valid website address.');
  return parsed.href;
}
function createWebsiteEntry(name, url, id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName) throw new Error('Enter an app name.');
  if (cleanName.length > 40) throw new Error('App names must be 40 characters or fewer.');
  return { id, name: cleanName, url: normalizeWebsite(url), createdAt: new Date().toISOString() };
}
module.exports = { normalizeWebsite, createWebsiteEntry };
