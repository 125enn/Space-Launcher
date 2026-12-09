function formatClock(date = new Date()) {
  const hours = date.getHours() % 12 || 12;
  return hours + ':' + String(date.getMinutes()).padStart(2, '0');
}
function calculate(input) {
  const source = String(input).replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−]/g, '-').replace(/\s+/g, '');
  const tokens = source.match(/(?:\d+\.?\d*|\.\d+|[()+\-*/%])/g) || [];
  if (!source || tokens.join('') !== source) return 'Error';
  let position = 0;
  function expression() {
    let value = term();
    while (tokens[position] === '+' || tokens[position] === '-') {
      const operator = tokens[position++];
      const right = term();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  }
  function term() {
    let value = factor();
    while (['*', '/', '%'].includes(tokens[position])) {
      const operator = tokens[position++];
      const right = factor();
      if ((operator === '/' || operator === '%') && right === 0) throw new Error('Division by zero');
      value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
    }
    return value;
  }
  function factor() {
    if (tokens[position] === '+' || tokens[position] === '-') {
      const sign = tokens[position++] === '-' ? -1 : 1;
      return sign * factor();
    }
    if (tokens[position] === '(') {
      position++;
      const value = expression();
      if (tokens[position++] !== ')') throw new Error('Missing parenthesis');
      return value;
    }
    const token = tokens[position++];
    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) throw new Error('Expected number');
    return Number(token);
  }
  try {
    const result = expression();
    if (position !== tokens.length || !Number.isFinite(result)) return 'Error';
    return String(Number(result.toFixed(8)));
  } catch { return 'Error'; }
}
function getNextScreen(current, action) {
  if (action === 'home') return 'home';
  if (action === 'lock') return 'lock';
  if (action === 'control-center') return current === 'control-center' ? 'home' : 'control-center';
  return action || current || 'home';
}
function normalizeBrowserUrl(input) {
  const value = String(input || '').trim();
  if (!value) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) return null;
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) return null;
      return url.href;
    } catch { return null; }
  }
  if (/^(localhost|(?:[\w-]+\.)+[a-z]{2,})(?::\d+)?(?:[/?#].*)?$/i.test(value)) {
    try { return new URL('https://' + value).href; } catch { return null; }
  }
  return 'https://www.google.com/search?q=' + encodeURIComponent(value);
}
const DEFAULT_SETTINGS = Object.freeze({
  airplaneMode: false, wifi: true, bluetooth: true, mobileData: false,
  brightness: 75, volume: 55, darkMode: false
});
function normalizeSettings(value) {
  const input = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const result = { ...DEFAULT_SETTINGS };
  for (const key of ['airplaneMode', 'wifi', 'bluetooth', 'mobileData', 'darkMode']) {
    if (typeof input[key] === 'boolean') result[key] = input[key];
  }
  for (const key of ['brightness', 'volume']) {
    if (Number.isFinite(input[key])) result[key] = Math.max(0, Math.min(100, Math.round(input[key])));
  }
  return result;
}
function safeParseSettings(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return { ...DEFAULT_SETTINGS };
  try { return normalizeSettings(JSON.parse(raw)); }
  catch { return { ...DEFAULT_SETTINGS }; }
}
function parseAdbDevices(output) {
  return String(output || '').split(/\\r?\\n/).slice(1).map(line => line.trim()).filter(Boolean).map(line => {
    const [id, state = 'unknown'] = line.split(/\\s+/);
    return { id, state, ready: state === 'device' };
  });
}
function parseInstalledPackages(output) {
  return [...new Set(String(output || '').split(/\\r?\\n/).map(line => line.trim()).filter(line => line.startsWith('package:')).map(line => line.slice(8)).filter(name => /^[A-Za-z0-9_]+(?:\\.[A-Za-z0-9_]+)+$/.test(name)))].sort();
}
function buildLaunchArgs(packageName) {
  if (!/^[A-Za-z0-9_]+(?:\\.[A-Za-z0-9_]+)+$/.test(String(packageName || ''))) throw new Error('Invalid package name');
  return ['shell', 'monkey', '-p', packageName, '1'];
}
const api = { formatClock, calculate, getNextScreen, normalizeBrowserUrl, DEFAULT_SETTINGS, normalizeSettings, safeParseSettings, parseAdbDevices, parseInstalledPackages, buildLaunchArgs };
if (typeof module !== 'undefined') module.exports = api;
if (typeof globalThis !== 'undefined') globalThis.EFCore = api;
