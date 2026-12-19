// Printable invoice, used by the admin orders page and by "My account".
import { exGst, gstOf, metalLine } from './rules.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Number(n || 0).toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });
const STONE = { lab: 'Lab Grown diamond', natural: 'Natural diamond' };

export function printInvoice(o, store) {
  const w = window.open('', '_blank', 'width=860,height=1000');
  if (!w) return alert('Please allow pop-ups to print the invoice.');
  const title = store.abn ? 'Tax invoice' : 'Invoice';
  const buyback = o.founding ? o.items.reduce((n, l) => n + Math.round((l.buyback || 0) * 100), 0) / 100 : 0;
  const rows = o.items.map((l) => `<tr><td><b>${esc(l.name)}</b>${l.sku ? ` <small>${esc(l.sku)}</small>` : ''}<br><small>${esc([STONE[l.stone], metalLine(l.metal, l.purity), l.size && `Size ${l.size}`].filter(Boolean).join(' · '))}</small>${o.founding ? `<br><small>Original price paid ${money(l.paid)} · Lifetime Buyback amount ${money(l.buyback)}</small>` : ''}</td><td>${l.qty}</td><td>${money(l.price)}</td><td>${money(l.price * l.qty)}</td></tr>`).join('');
  w.document.write(`<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>${title} ${esc(o.id)}</title><style>
body{font:14px/1.5 Inter,Arial,sans-serif;color:#252722;max-width:760px;margin:40px auto;padding:0 24px}h1{font:500 30px Georgia,serif;margin:0}small{color:#6b6a64}
header,.two{display:flex;justify-content:space-between;gap:30px}header{border-bottom:2px solid #C5A46D;padding-bottom:18px;margin-bottom:22px}header div:last-child{text-align:right}
table{width:100%;border-collapse:collapse;margin:24px 0}th{text-align:left;font-size:12px;color:#6b6a64;border-bottom:1px solid #ccc;padding:8px 0}td{padding:12px 0;border-bottom:1px solid #eee;vertical-align:top}th:nth-child(n+2),td:nth-child(n+2){text-align:right;white-space:nowrap;padding-left:16px}
.tot{margin-left:auto;width:300px}.tot div{display:flex;justify-content:space-between;padding:4px 0}.tot .b{font-weight:700;border-top:1px solid #252722;margin-top:6px;padding-top:8px;font-size:16px}
.bb{background:#FAF9F6;border:1px solid #C5A46D;padding:14px 18px;margin:26px 0}footer{margin-top:34px;color:#6b6a64;font-size:12px}@media print{body{margin:0 auto}}</style></head><body>
<header><div><img src="${location.origin}/brand/wordmark.png" alt="DIAMORA" height="26"><br><small>${esc(store.storeName)}${store.abn ? `<br>ABN ${esc(store.abn)}` : ''}<br>${esc(store.email)}${store.phone ? `<br>${esc(store.phone)}` : ''}</small></div><div><h1>${title}</h1><b>${esc(o.id)}</b><br><small>${new Date(o.createdAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}</small></div></header>
<div class="two"><div><small>Billed to</small><br>${esc(o.customer.name)}<br>${esc(o.customer.email)}<br>${esc(o.customer.phone)}</div><div><small>Delivered to</small><br>${esc(o.shipping.address)}<br>${esc([o.shipping.city, o.shipping.state, o.shipping.postcode].filter(Boolean).join(' '))}</div></div>
<table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
<div class="tot"><div><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount ? `<div><span>Discount ${esc(o.discountCode)}</span><span>−${money(o.discount)}</span></div>` : ''}<div><span>Insured delivery</span><span>Free</span></div><div class="b"><span>${o.status === 'pending_payment' ? 'Total due' : 'Total paid'}</span><span>${money(o.total)}</span></div><div><small>Includes GST of</small><small>${money(gstOf(o.total))}</small></div><div><small>Total excluding GST</small><small>${money(exGst(o.total))}</small></div></div>
${o.founding ? `<div class="bb"><b>Founding Customer: Lifetime Buyback and Exchange</b><br>Buyback amount for this order: <b>${money(buyback)}</b> (${o.founding.percent}% of the price paid, excluding GST), for the lifetime of the original buyer.<br><small>Policy version: ${esc(o.founding.policyVersion)}. Conditions apply. Separate from your rights under the Australian Consumer Law.</small></div>` : ''}
${['cancelled', 'refunded'].includes(o.status) ? `<p><b>This order was ${o.status}.</b></p>` : ''}
<footer>All amounts are in Australian dollars. Please keep this invoice as your proof of purchase.</footer></body></html>`);
  w.document.close();
  w.onload = () => { w.focus(); w.print(); };
}
