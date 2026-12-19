import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, aud, fmtDate, fmtTime, MEETINGS, dayText } from './api.jsx';

/* ---------- Customers ---------- */
export function Customers() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const page = (c) => `/admin/customers/${encodeURIComponent(c.email)}`;
  useEffect(() => { api('/customers').then(setList); }, []);
  const rows = list.filter((c) => !q || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="ad-head"><div><h1>Customers</h1><p className="ad-muted">{list.length} customers · {list.filter((c) => c.registered).length} with accounts · click a customer to see their orders.</p></div></div>
      <div className="card-ad flush">
        <div className="tbl-tools"><input placeholder="Search customers…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <table className="tbl cards hover">
          <thead><tr><th>Name</th><th>Email</th><th>Account</th><th>Location</th><th>Orders</th><th>Last order</th><th className="num">Total spent</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.email} className="clickable" onClick={() => nav(page(c))}>
                <td data-l="Name"><span className="avatar">{c.name.split(' ').map((x) => x[0]).join('')}</span><Link className="ad-link" onClick={(e) => e.stopPropagation()} to={page(c)}><b>{c.name}</b></Link>{c.spent >= 5000 && <span className="badge gold sm">VIP</span>}</td>
                <td data-l="Email"><a className="ad-link" onClick={(e) => e.stopPropagation()} href={`mailto:${c.email}`}>{c.email}</a></td>
                <td data-l="Account">{c.registered ? <span className="badge green sm" title={`Joined ${fmtDate(c.joined)}`}>Registered</span> : <span className="badge grey sm">Guest</span>}{c.marketing && <span className="badge purple sm" title="Opted in to marketing emails">Subscribed</span>}</td>
                <td data-l="Location">{c.city} {c.state}</td>
                <td data-l="Orders">{c.orders}</td>
                <td data-l="Last order" className="ad-muted">{c.last ? fmtDate(c.last) : '—'}</td>
                <td data-l="Total spent" className="num">{aud(c.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- Enquiries ---------- */
const ESTAT = { new: ['New', 'gold'], contacted: ['Contacted', 'blue'], booked: ['Consultation booked', 'purple'], won: ['Converted', 'green'], closed: ['Closed', 'grey'] };
export function Enquiries() {
  const [list, setList] = useState([]);
  const [only, setOnly] = useState(false);
  useEffect(() => { api('/enquiries').then(setList); }, []);
  const set = async (id, status) => { const e = await api(`/enquiries/${id}`, { method: 'PUT', body: { status } }); setList((l) => l.map((x) => (x.id === id ? e : x))); };
  const bookings = list.filter((e) => e.booking);
  // Bookings are listed by meeting time, so the next call is at the top.
  const rows = only ? [...bookings].sort((a, b) => `${a.booking.date}${a.booking.time}`.localeCompare(`${b.booking.date}${b.booking.time}`)) : list;
  return (
    <>
      <div className="ad-head"><div><h1>Enquiries & bookings</h1><p className="ad-muted">Consultation bookings, contact messages and custom design requests.</p></div></div>
      <div className="tabs"><button className={only ? '' : 'on'} onClick={() => setOnly(false)}>All <i>{list.length}</i></button><button className={only ? 'on' : ''} onClick={() => setOnly(true)}>Bookings <i>{bookings.length}</i></button></div>
      <div className="enq-list">
        {rows.map((e) => (
          <div className="card-ad enq" key={e.id}>
            <div className="row-between"><div><b>{e.name}</b> <span className="ad-muted">· {e.type} · {fmtTime(e.at)}</span></div><span className={`badge ${ESTAT[e.status]?.[1]}`}>{ESTAT[e.status]?.[0]}</span></div>
            {e.booking && <p className="enq-when"><b>{MEETINGS[e.booking.method]}</b> {dayText(e.booking.date)} at {e.booking.time} (Sydney time){e.booking.topic && ` · ${e.booking.topic}`}</p>}
            {(e.message || !e.booking) && <p>{e.message || <i className="ad-muted">No message.</i>}</p>}
            <div className="row-between">
              <span className="row-gap"><a className="ad-link" href={`mailto:${e.email}?subject=Your DIAMORA consultation`}>{e.email}</a>{e.phone && <a className="ad-link" href={`tel:${e.phone}`}>{e.phone}</a>}</span>
              <select aria-label={`Status of ${e.name}`} value={e.status} onChange={(x) => set(e.id, x.target.value)}>{Object.entries(ESTAT).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
            </div>
          </div>
        ))}
        {!rows.length && <p className="ad-muted">Nothing here yet.</p>}
      </div>
    </>
  );
}

/* ---------- Payments & settings ---------- */
const GW = [
  ['stripe', 'Stripe — cards', 'Visa, Mastercard, Amex. Australian-based support, AUD settlement to your bank in 2 business days.', '1.7% + 30c (domestic cards)'],
  ['apple_pay', 'Apple Pay', 'Via Stripe — no extra setup once your domain is verified.', 'Card rates'],
  ['google_pay', 'Google Pay', 'Via Stripe — enabled automatically.', 'Card rates'],
  ['afterpay', 'Afterpay', 'Via Stripe — 4 interest-free payments. Popular for jewellery.', '~6% + 30c'],
  ['paypal', 'PayPal', 'Separate PayPal Business account required.', '2.6% + 30c'],
  ['zip', 'Zip Pay', 'Separate Zip merchant account required.', 'Per Zip agreement'],
];
export function Settings() {
  const [s, setS] = useState(null);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { api('/settings').then(setS); }, []);
  if (!s) return null;
  const save = async (next) => {
    setErr('');
    try { const n = await api('/settings', { method: 'PUT', body: next }); setS(n); setSaved(true); setTimeout(() => setSaved(false), 1800); } catch (e) { setErr(e.message); }
  };
  const setFounding = (k, v) => setS({ ...s, founding: { ...s.founding, [k]: v } });
  const toggle = (id) => save({ ...s, payments: { ...s.payments, [id]: { ...s.payments[id], enabled: !s.payments[id].enabled } } });
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  return (
    <>
      <div className="ad-head"><div><h1>Payments & settings</h1><p className="ad-muted">Payments, store details, policies and the Founding Customer program.</p></div>{saved && <span className="badge green">Saved</span>}</div>

      <section className="card-ad">
        <div className="row-between">
          <h3>Payment gateway</h3>
          <span className={`badge ${s.stripeConnected ? (s.payments.mode === 'live' ? 'green' : 'gold') : 'grey'}`}>{s.stripeConnected ? `Stripe connected · ${s.payments.mode} mode` : 'Stripe not connected · demo mode'}</span>
        </div>
        {!s.stripeConnected && (
          <div className="connect">
            <b>Connect Stripe to take real payments</b>
            <ol>
              <li>Create a Stripe account for DIAMORA PTY LTD at stripe.com/au (ABN + bank account).</li>
              <li>Turn on Afterpay/Clearpay, Apple Pay and Google Pay under Settings → Payment methods.</li>
              <li>Add the secret key to the server <code>.env</code> file as <code>STRIPE_SECRET_KEY</code> and restart.</li>
            </ol>
          </div>
        )}
        <div className="mode">
          <span>Mode</span>
          <div className="seg">{['test', 'live'].map((m) => <button key={m} className={s.payments.mode === m ? 'on' : ''} onClick={() => save({ ...s, payments: { ...s.payments, mode: m } })}>{m === 'test' ? 'Test' : 'Live'}</button>)}</div>
        </div>
        <div className="gw-list">
          {GW.map(([id, name, desc, fee]) => (
            <div key={id} className="gw">
              <div><b>{name}</b><p className="ad-muted small">{desc}</p></div>
              <span className="ad-muted small">{fee}</span>
              <button className={`switch ${s.payments[id]?.enabled ? 'on' : ''}`} onClick={() => toggle(id)} aria-pressed={!!s.payments[id]?.enabled} aria-label={`Enable ${name}`}><i /></button>
            </div>
          ))}
        </div>
        <p className="ad-muted small">Fees are indicative public rates — confirm with each provider.</p>
      </section>

      <form className="card-ad" onSubmit={(e) => { e.preventDefault(); save(s); }}>
        <h3>Store details</h3>
        <p className="ad-muted small">Used in the website header, footer, contact page, policies and invoices.</p>
        <div className="ed-grid">
          <label className="fld"><span>Legal business name</span><input value={s.storeName} onChange={set('storeName')} /></label>
          <label className="fld"><span>ABN</span><input value={s.abn} onChange={set('abn')} inputMode="numeric" />{!s.abn && <small>Needed before invoices can be tax invoices.</small>}</label>
          <label className="fld"><span>Support email</span><input value={s.email} onChange={set('email')} /></label>
          <label className="fld"><span>Phone</span><input value={s.phone} onChange={set('phone')} /></label>
          <label className="fld"><span>Opening hours</span><input value={s.hours} onChange={set('hours')} /></label>
          <label className="fld"><span>Currency</span><input value="AUD" disabled /></label>
        </div>
        <p className="ad-muted small">All prices include 10% GST. Emails to customers are {s.mailOn ? <b>on</b> : <><b>off</b>. Add your email account (SMTP) to the server to send booking and order confirmations</>}.</p>

        <h3 className="mt">Founding Customers: Lifetime Buyback</h3>
        <label className="check-ad"><input type="checkbox" checked={s.founding.enabled} onChange={(e) => setFounding('enabled', e.target.checked)} /> Show the program on the website and enrol eligible buyers</label>
        <div className="ed-grid">
          <label className="fld"><span>Launch date</span><input type="date" value={s.founding.launchDate} onChange={(e) => setFounding('launchDate', e.target.value)} /><small>{s.founding.launchDate ? `Customers who buy in the ${s.founding.months} months from this date join for life.` : 'Not set yet, so every order is enrolled. Set the official date before launch.'}</small></label>
          <label className="fld"><span>Founding period (months)</span><input type="number" min="1" value={s.founding.months} onChange={(e) => setFounding('months', e.target.value)} /></label>
          <label className="fld"><span>Buyback % (excluding GST)</span><input type="number" min="1" max="100" value={s.founding.percent} onChange={(e) => setFounding('percent', e.target.value)} /><small>Orders already placed keep the percentage they were sold with.</small></label>
          <label className="fld"><span>Policy version</span><input value={s.founding.policyVersion} onChange={(e) => setFounding('policyVersion', e.target.value)} /><small>Saved on each order and printed on the invoice.</small></label>
        </div>

        <h3 className="mt">Policy pages</h3>
        <p className="ad-muted small">Tick a page once DIAMORA and its legal adviser have approved the wording. This removes the “Draft” note from that page.</p>
        <div className="tick-row">{[['returns', 'Returns'], ['warranty', 'Warranty'], ['buyback', 'Buyback'], ['shipping', 'Shipping'], ['terms', 'Terms'], ['privacy', 'Privacy']].map(([k, l]) => <label key={k} className="perm"><input type="checkbox" checked={!!s.policiesApproved[k]} onChange={(e) => setS({ ...s, policiesApproved: { ...s.policiesApproved, [k]: e.target.checked } })} /><span>{l} approved</span></label>)}</div>
        {err && <p className="ad-err">{err}</p>}
        <div className="panel-foot flat"><button className="ad-btn primary">Save settings</button></div>
      </form>
    </>
  );
}
