// Whole dollars stay short ($2,499); anything else shows exact cents ($624.75).
export const aud = (n) => { const c = Math.round((n || 0) * 100) / 100, d = Number.isInteger(c) ? 0 : 2; return c.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: d, maximumFractionDigits: d }); };
export const aud2 = (n) => (n || 0).toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });
export const fmtDate = (s) => new Date(s).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtTime = (s) => new Date(s).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const token = () => sessionStorage.getItem('dia-admin') || '';

export async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(`/api/admin${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 401) { sessionStorage.removeItem('dia-admin'); window.location.reload(); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
}

export const STATUS = {
  pending_payment: ['Awaiting payment', 'grey'],
  paid: ['Paid — to fulfil', 'gold'],
  processing: ['In workshop', 'blue'],
  shipped: ['Shipped', 'purple'],
  delivered: ['Delivered', 'green'],
  cancelled: ['Cancelled', 'grey'],
  refunded: ['Refunded', 'red'],
};
export const METHOD = { stripe: 'Card', card: 'Card', afterpay: 'Afterpay', apple_pay: 'Apple Pay', google_pay: 'Google Pay', paypal: 'PayPal', zip: 'Zip' };

export function Badge({ status }) {
  const [label, tone] = STATUS[status] || [status, 'grey'];
  return <span className={`badge ${tone}`}>{label}</span>;
}

export const MEETINGS = { video: 'Video call', phone: 'Phone call' };
export const dayText = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
