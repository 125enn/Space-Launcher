function formatClock(date = new Date()) {
  const hours = date.getHours() % 12 || 12;
  return hours + ':' + String(date.getMinutes()).padStart(2, '0');
}
function calculate(input) {
  const expression = String(input).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!/^[0-9+*/().%\s-]+$/.test(expression) || !expression.trim()) return 'Error';
  try {
    const value = Function('"use strict"; return (' + expression + ')')();
    return Number.isFinite(value) ? String(Number(value.toFixed(8))) : 'Error';
  } catch { return 'Error'; }
}
function getNextScreen(current, action) {
  if (action === 'home') return 'home';
  if (action === 'lock') return 'lock';
  if (action === 'control-center') return current === 'control-center' ? 'home' : 'control-center';
  return action || current || 'home';
}
const api = { formatClock, calculate, getNextScreen };
if (typeof module !== 'undefined') module.exports = api;
if (typeof globalThis !== 'undefined') globalThis.EFCore = api;
