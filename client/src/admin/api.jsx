export const aud = (n) => (n || 0).toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });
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
