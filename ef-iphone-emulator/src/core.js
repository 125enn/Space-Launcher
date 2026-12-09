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
const api = { formatClock, calculate, getNextScreen, normalizeBrowserUrl };
if (typeof module !== 'undefined') module.exports = api;
if (typeof globalThis !== 'undefined') globalThis.EFCore = api;
