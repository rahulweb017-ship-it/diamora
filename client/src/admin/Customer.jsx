import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, aud, aud2, fmtDate, fmtTime, Badge, MEETINGS, dayText } from './api.jsx';
import { useMe } from './Admin.jsx';
import { metalLine } from '../rules.js';

// One customer: contact details, orders, bookings and buyback requests.
export default function Customer() {
  const { email } = useParams();
  const { can } = useMe();
  const [c, setC] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { setC(null); setErr(''); api(`/customers/${encodeURIComponent(email)}`).then(setC).catch((e) => setErr(e.message)); }, [email]);
  const back = <Link to="/admin/customers" className="ad-link">← All customers</Link>;
  if (err) return <><p className="ad-err">{err}</p>{back}</>;
  if (!c) return <p className="ad-muted">Loading…</p>;
  const paid = c.orders.filter((o) => !['pending_payment', 'cancelled', 'refunded'].includes(o.status));
  const spent = paid.reduce((n, o) => n + o.total, 0);
  const buyback = paid.filter((o) => o.founding).reduce((n, o) => n + o.items.reduce((m, l) => m + (l.buyback || 0), 0), 0);
  return (
    <>
      <div className="ad-head">
        <div>{back}<h1>{c.name}</h1><p className="ad-muted">{c.registered ? `Account since ${fmtDate(c.joined)}` : 'Guest customer'}{c.marketing ? ' · subscribed to emails' : ''}</p></div>
        <div className="row-gap">{c.phone && <a className="ad-btn" href={`tel:${c.phone}`}>Call</a>}<a className="ad-btn primary" href={`mailto:${c.email}`}>Email customer</a></div>
      </div>
      <div className="kpis">
        <div className="kpi"><span>Total spent</span><b>{aud(spent)}</b><small>paid orders, incl. GST</small></div>
        <div className="kpi"><span>Paid orders</span><b>{paid.length}</b><small>{c.orders.length} in total</small></div>
        <div className="kpi"><span>Average order</span><b>{aud(paid.length ? Math.round(spent / paid.length) : 0)}</b><small>per paid order</small></div>
        <div className="kpi"><span>Buyback amount</span><b>{aud(buyback)}</b><small>Founding Customer pieces</small></div>
      </div>
      <div className="ad-grid2">
        <section className="card-ad flush">
          <h3 className="pad-h">Orders</h3>
          <table className="tbl cards"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th className="num">Total</th></tr></thead><tbody>
            {c.orders.map((o) => (
              <tr key={o.id}>
                <td data-l="Order">{can('orders') ? <Link className="ad-link" to={`/admin/orders?id=${o.id}`}>{o.id}</Link> : o.id}</td>
                <td data-l="Date" className="ad-muted">{fmtDate(o.createdAt)}</td>
                <td data-l="Items">{o.items.map((l, i) => <span key={i} className="block">{l.name}<small className="block ad-muted">{[{ lab: 'Lab Grown', natural: 'Natural' }[l.stone], metalLine(l.metal, l.purity), l.size && `Size ${l.size}`].filter(Boolean).join(' · ')}</small></span>)}</td>
                <td data-l="Status"><Badge status={o.status} /></td>
                <td data-l="Total" className="num">{aud(o.total)}</td>
              </tr>
            ))}
          </tbody></table>
          {!c.orders.length && <p className="ad-muted pad">No orders yet.</p>}
        </section>
        <div>
          <section className="card-ad"><h3>Contact</h3><p>{c.email}<br />{c.phone || 'No phone number'}</p>{c.address && <p>{c.address.address}<br />{[c.address.city, c.address.state, c.address.postcode].filter(Boolean).join(' ')}</p>}</section>
          <section className="card-ad"><h3>Enquiries and bookings</h3>{c.enquiries.length ? <ul className="feed">{c.enquiries.map((e) => <li key={e.id}><b>{e.booking ? `${MEETINGS[e.booking.method]}, ${dayText(e.booking.date)} at ${e.booking.time}` : e.type}</b> {e.message}<small>{fmtTime(e.at)}</small></li>)}</ul> : <p className="ad-muted">None.</p>}</section>
          {c.requests.length > 0 && <section className="card-ad"><h3>Buyback requests</h3><ul className="feed">{c.requests.map((r) => <li key={r.id}><b>{r.id}</b> {r.type} of {r.name}, {aud2(r.amount)}<small>{fmtTime(r.at)}</small></li>)}</ul></section>}
        </div>
      </div>
    </>
  );
}
