import Decimal from 'decimal.js';

export function formatCurrency(amount: number, currency: string = 'UZS'): string {
  const d = new Decimal(amount || 0);
  if (currency === 'UZS') {
    return `${d.toNumber().toLocaleString('uz-UZ')} so'm`;
  }
  return `${d.toFixed(2)} ${currency}`;
}

export function formatNumber(n: number): string {
  return new Decimal(n || 0).toNumber().toLocaleString('uz-UZ');
}

export function formatPercent(value: number, decimals = 1): string {
  if (!isFinite(value)) return '—';
  return `${value.toFixed(decimals)}%`;
}

export function formatDate(ts: number): string {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleDateString('uz-UZ', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatRelative(ts: number): string {
  if (!ts) return '—';
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'hozir';
  if (mins < 60) return `${mins} daqiqa oldin`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} soat oldin`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} kun oldin`;
  return formatDate(ts);
}
