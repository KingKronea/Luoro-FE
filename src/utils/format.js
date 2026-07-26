export function relativeDate(dateStr) {
  if (!dateStr) return '';
  const t = new Date(dateStr).getTime();
  if (isNaN(t)) return '';
  const days = Math.floor((Date.now() - t) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function formatEur(amount) {
  if (window.CURRENCY) return window.CURRENCY.format(amount);
  return `€${Math.round(amount).toLocaleString('ro-RO')}`;
}

export function clsx(...args) {
  return args.filter(Boolean).join(' ');
}
