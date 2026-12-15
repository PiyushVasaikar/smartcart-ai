export function formatMoney(amount, currency = 'INR') {
  if (amount === null || amount === undefined) return '—';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function formatRelative(ts) {
  if (!ts) return '—';
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function verdictBadgeClass(v) {
  return v === 'BUY' ? 'badge badge-buy' : v === 'WAIT' ? 'badge badge-wait' : 'badge badge-skip';
}

export function authBadgeClass(label) {
  if (!label) return 'badge badge-fair';
  if (label.includes('Genuine')) return 'badge badge-genuine';
  if (label.includes('Spike') || label.includes('Suspicious')) return 'badge badge-spike';
  if (label.includes('Higher') || label.includes('Overpriced')) return 'badge badge-overpriced';
  return 'badge badge-fair';
}

export function meterFillClass(score) {
  if (score >= 75) return 'meter-fill fill-emerald';
  if (score >= 50) return 'meter-fill fill-amber';
  return 'meter-fill fill-rose';
}
