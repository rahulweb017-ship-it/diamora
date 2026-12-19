import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStoreInfo } from '../storeInfo.js';
import { printInvoice } from '../invoice.js';
import { gstOf, metalLine } from '../rules.js';
import { useMe } from './Admin.jsx';
import { api, aud, aud2, fmtTime, Badge, STATUS, METHOD } from './api.jsx';

const FLOW = ['paid', 'processing', 'shipped', 'delivered'];

function OrderPanel({ o, onSave, onClose }) {
  const [tracking, setTracking] = useState(o.tracking || '');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const info = useStoreInfo();
  const { can } = useMe();
  const run = async (fn) => { setBusy(true); setErr(''); try { await fn(); } catch (e) { setErr(e.message); } setBusy(false); };
  const update = (body) => run(() => onSave(o.id, body));
  const at = FLOW.indexOf(o.status);
  const next = at >= 0 ? FLOW[at + 1] : null;
  const prev = at > 0 ? FLOW[at - 1] : null;
  const buyback = o.founding ? o.items.reduce((n, l) => n + Math.round((l.buyback || 0) * 100), 0) / 100 : 0;
  const mail = `mailto:${o.customer.email}?subject=${encodeURIComponent(`Your DIAMORA order ${o.id}`)}&body=${encodeURIComponent(`Hi ${o.customer.name.split(' ')[0]},\n\n`)}`;

  return (
    <aside className="ad-panel">
      <div className="panel-head"><div><h2>{o.id}</h2><span className="ad-muted">{fmtTime(o.createdAt)}</span></div><button className="ad-x" onClick={onClose} aria-label="Close">✕</button></div>
      <div className="panel-body">
        <div className="row-between"><Badge status={o.status} />{o.demo && <span className="ad-muted small">sample order</span>}</div>

        <div className="steps-ad">
          {FLOW.map((s, i) => <span key={s} className={FLOW.indexOf(o.status) >= i ? 'done' : ''}>{STATUS[s][0].replace(' — to fulfil', '')}</span>)}
        </div>
        <div className="btn-row-ad">
          {next && <button className="ad-btn primary" disabled={busy} onClick={() => update({ status: next, tracking })}>Mark as {STATUS[next][0].toLowerCase()}</button>}
          {prev && <button className="ad-btn" disabled={busy} onClick={() => { if (confirm(`Move ${o.id} back to “${STATUS[prev][0]}”?`)) update({ status: prev }); }}>Move back to {STATUS[prev][0].replace(' — to fulfil', '').toLowerCase()}</button>}
          {['shipped', 'delivered'].includes(o.status) && <button className="ad-btn danger" disabled={busy} onClick={() => { if (confirm(`Refund ${aud(o.total)} to ${o.customer.name}? The order is marked as refunded.`)) run(() => onSave(o.id, null, {})); }}>Refund</button>}
          {['paid', 'processing'].includes(o.status) && <button className="ad-btn danger" disabled={busy} onClick={() => { if (confirm(`Cancel ${o.id} and refund ${aud(o.total)} to ${o.customer.name}? Stock is put back.`)) run(() => onSave(o.id, null, { cancel: true })); }}>Cancel and refund</button>}
          {o.status === 'pending_payment' && <button className="ad-btn danger" disabled={busy} onClick={() => { if (confirm(`Cancel ${o.id}? It has not been paid.`)) update({ status: 'cancelled' }); }}>Cancel order</button>}
        </div>
        {err && <p className="ad-err">{err}</p>}
        <div className="btn-row-ad">
          <button className="ad-btn" disabled={!info.storeName} onClick={() => printInvoice(o, info)}>Print invoice</button>
          <a className="ad-btn" href={mail}>Email customer</a>
        </div>

        <h4>Items</h4>
        {o.items.map((l, i) => (
          <div className="line" key={i}>
            <img src={`${l.image}?w=90&h=90&fit=crop`} alt="" />
            <span><b>{l.name}</b><small>{[{ lab: 'Lab Grown', natural: 'Natural' }[l.stone], metalLine(l.metal, l.purity), l.size && `Size ${l.size}`, `Qty ${l.qty}`].filter(Boolean).join(' · ')}</small></span>
            <b>{aud(l.price * l.qty)}</b>
          </div>
        ))}
        <div className="sum"><span>Subtotal</span><span>{aud(o.subtotal)}</span></div>
        {o.discount > 0 && <div className="sum"><span>Discount {o.discountCode}</span><span>−{aud(o.discount)}</span></div>}
        <div className="sum"><span>Shipping</span><span>Free</span></div>
        <div className="sum total"><span>Total (incl. {aud2(gstOf(o.total))} GST)</span><span>{aud(o.total)}</span></div>
        {o.founding && <p className="ad-muted small">Founding Customer · Lifetime Buyback amount {aud2(buyback)} · policy {o.founding.policyVersion}</p>}

        <div className="two">
          <div><h4>Customer</h4><p>{can('customers') ? <Link className="ad-link" to={`/admin/customers/${encodeURIComponent(o.customer.email)}`}>{o.customer.name}</Link> : o.customer.name}<br /><a href={`mailto:${o.customer.email}`}>{o.customer.email}</a><br />{o.customer.phone}</p></div>
          <div><h4>Ship to</h4><p>{o.shipping.address}<br />{o.shipping.city} {o.shipping.state} {o.shipping.postcode}</p></div>
        </div>
        <h4>Payment</h4>
        <p>{METHOD[o.paymentMethod] || o.paymentMethod} · <code>{o.paymentRef || '—'}</code></p>

        <h4>Shipping & tracking</h4>
        <div className="inline">
          <input placeholder="Australia Post / courier tracking no." value={tracking} onChange={(e) => setTracking(e.target.value)} />
          <button className="ad-btn" onClick={() => update({ tracking })}>Save</button>
        </div>

        <h4>Timeline</h4>
        <ul className="timeline">
          <li><b>Order placed</b><span>{fmtTime(o.createdAt)}</span></li>
          {o.notes.map((n, i) => <li key={i}><b>{n.text}</b><span>{fmtTime(n.at)}</span></li>)}
        </ul>
        <div className="inline">
          <input placeholder="Add an internal note…" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="ad-btn" disabled={!note} onClick={() => { update({ note }); setNote(''); }}>Add</button>
        </div>
      </div>
    </aside>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const status = params.get('status') || '';
  const openId = params.get('id');

  useEffect(() => { api('/orders').then(setOrders); }, []);

  const list = useMemo(() => orders.filter((o) => (!status || o.status === status) && (!q || `${o.id} ${o.customer.name} ${o.customer.email}`.toLowerCase().includes(q.toLowerCase()))), [orders, status, q]);
  const counts = useMemo(() => orders.reduce((m, o) => ({ ...m, [o.status]: (m[o.status] || 0) + 1 }), {}), [orders]);
  const open = orders.find((o) => o.id === openId);

  const save = async (id, body, refund) => {
    const o = refund ? await api(`/orders/${id}/refund`, { method: 'POST', body: refund }) : await api(`/orders/${id}`, { method: 'PUT', body });
    setOrders((os) => os.map((x) => (x.id === id ? o : x)));
  };
  const setParam = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n); };

  const exportCsv = () => {
    const rows = [['Order', 'Date', 'Customer', 'Email', 'State', 'Status', 'Payment', 'Total AUD'], ...list.map((o) => [o.id, o.createdAt.slice(0, 10), o.customer.name, o.customer.email, o.shipping.state, o.status, o.paymentMethod, o.total])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'diamora-orders.csv'; a.click();
  };

  return (
    <>
      <div className="ad-head"><div><h1>Orders</h1><p className="ad-muted">{orders.length} orders · click a row to fulfil, print an invoice, email the customer, cancel or refund.</p></div><button className="ad-btn" onClick={exportCsv}>Export CSV</button></div>
      <div className="tabs">
        <button className={!status ? 'on' : ''} onClick={() => setParam('status', '')}>All <i>{orders.length}</i></button>
        {Object.keys(STATUS).filter((s) => counts[s]).map((s) => <button key={s} className={status === s ? 'on' : ''} onClick={() => setParam('status', s)}>{STATUS[s][0]} <i>{counts[s]}</i></button>)}
      </div>
      <div className="card-ad flush">
        <div className="tbl-tools"><input placeholder="Search order, name or email…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <table className="tbl cards hover">
          <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Status</th><th className="num">Total</th></tr></thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id} onClick={() => setParam('id', o.id)} className={openId === o.id ? 'sel' : ''}>
                <td data-l="Order"><b>{o.id}</b></td>
                <td data-l="Date" className="ad-muted">{fmtTime(o.createdAt)}</td>
                <td data-l="Customer">{o.customer.name}<small className="block ad-muted">{o.shipping.city} {o.shipping.state}</small></td>
                <td data-l="Items">{o.items.map((l) => l.name).join(', ')}</td>
                <td data-l="Payment">{METHOD[o.paymentMethod] || o.paymentMethod}</td>
                <td data-l="Status"><Badge status={o.status} /></td>
                <td data-l="Total" className="num">{aud(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="ad-muted pad">No orders match.</p>}
      </div>
      {open && <><div className="ad-scrim" onClick={() => setParam('id', '')} /><OrderPanel key={open.id} o={open} onSave={save} onClose={() => setParam('id', '')} /></>}
    </>
  );
}
