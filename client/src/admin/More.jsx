import { useEffect, useState } from 'react';
import { api, aud, fmtDate, fmtTime } from './api.jsx';

/* ---------- Customers ---------- */
export function Customers() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => { api('/customers').then(setList); }, []);
  const rows = list.filter((c) => !q || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="ad-head"><div><h1>Customers</h1><p className="ad-muted">{list.length} customers · {list.filter((c) => c.registered).length} with accounts · lifetime value from paid orders.</p></div></div>
      <div className="card-ad flush">
        <div className="tbl-tools"><input placeholder="Search customers…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <table className="tbl cards">
          <thead><tr><th>Name</th><th>Email</th><th>Account</th><th>Location</th><th>Orders</th><th>Last order</th><th className="num">Total spent</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.email}>
                <td data-l="Name"><span className="avatar">{c.name.split(' ').map((x) => x[0]).join('')}</span><b>{c.name}</b>{c.spent >= 5000 && <span className="badge gold sm">VIP</span>}</td>
                <td data-l="Email"><a className="ad-link" href={`mailto:${c.email}`}>{c.email}</a></td>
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
  useEffect(() => { api('/enquiries').then(setList); }, []);
  const set = async (id, status) => { const e = await api(`/enquiries/${id}`, { method: 'PUT', body: { status } }); setList((l) => l.map((x) => (x.id === id ? e : x))); };
  return (
    <>
      <div className="ad-head"><div><h1>Enquiries & consultations</h1><p className="ad-muted">Requests from the “Book a consultation” and custom design forms.</p></div></div>
      <div className="enq-list">
        {list.map((e) => (
          <div className="card-ad enq" key={e.id}>
            <div className="row-between"><div><b>{e.name}</b> <span className="ad-muted">· {e.type} · {fmtTime(e.at)}</span></div><span className={`badge ${ESTAT[e.status]?.[1]}`}>{ESTAT[e.status]?.[0]}</span></div>
            <p>{e.message || <i className="ad-muted">No message — requested a free consultation.</i>}</p>
            <div className="row-between">
              <a className="ad-link" href={`mailto:${e.email}?subject=Your DIAMORA consultation`}>{e.email} — reply</a>
              <select value={e.status} onChange={(x) => set(e.id, x.target.value)}>{Object.entries(ESTAT).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
            </div>
          </div>
        ))}
        {!list.length && <p className="ad-muted">No enquiries yet.</p>}
      </div>
    </>
  );
}

/* ---------- Discounts ---------- */
export function Discounts() {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ code: '', type: 'percent', value: '' });
  const [err, setErr] = useState('');
  useEffect(() => { api('/discounts').then(setList); }, []);
  const add = async (e) => {
    e.preventDefault(); setErr('');
    try { const d = await api('/discounts', { method: 'POST', body: f }); setList([...list, d]); setF({ code: '', type: 'percent', value: '' }); } catch (x) { setErr(x.message); }
  };
  const toggle = async (d) => { const n = await api(`/discounts/${d.code}`, { method: 'PUT', body: { active: !d.active } }); setList(list.map((x) => (x.code === d.code ? n : x))); };
  return (
    <>
      <div className="ad-head"><div><h1>Discount codes</h1><p className="ad-muted">Codes customers can enter at checkout.</p></div></div>
      <form className="card-ad inline-form" onSubmit={add}>
        <input placeholder="CODE" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} />
        <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="percent">% off</option><option value="fixed">$ off</option></select>
        <input type="number" min="1" placeholder="Value" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
        <button className="ad-btn primary">Create code</button>
        {err && <span className="ad-err">{err}</span>}
      </form>
      <div className="card-ad flush">
        <table className="tbl cards">
          <thead><tr><th>Code</th><th>Discount</th><th>Used</th><th>Status</th><th></th></tr></thead>
          <tbody>{list.map((d) => (
            <tr key={d.code}><td data-l="Code"><code>{d.code}</code></td><td data-l="Discount">{d.type === 'percent' ? `${d.value}% off` : `${aud(d.value)} off`}</td><td data-l="Used">{d.uses}</td><td data-l="Status"><span className={`badge ${d.active ? 'green' : 'grey'}`}>{d.active ? 'Active' : 'Paused'}</span></td><td data-l="" className="actions"><button className="ad-link" onClick={() => toggle(d)}>{d.active ? 'Pause' : 'Activate'}</button></td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- Buyback calculator ---------- */
export function Buyback() {
  const [s, setS] = useState(null);
  const [f, setF] = useState({ goldGrams: 3.2, purity: '14K', diamondPrice: 1800 });
  const [r, setR] = useState(null);
  useEffect(() => { api('/buyback/rates').then(setS); }, []);
  useEffect(() => { api('/buyback', { method: 'POST', body: f }).then(setR); }, [f]);
  if (!s) return null;
  const b = s;
  const saveRates = async (nb) => { const n = await api('/buyback/rates', { method: 'PUT', body: nb }); setS(n); setF({ ...f }); };
  return (
    <>
      <div className="ad-head"><div><h1>Lifetime buyback calculator</h1><p className="ad-muted">Itemised estimate for buyback & exchange requests. Estimates are always subject to inspection.</p></div></div>
      <div className="ad-grid2">
        <section className="card-ad">
          <h3>Estimate a piece</h3>
          <div className="ed-grid">
            <label className="fld"><span>Gold weight (grams)</span><input type="number" step="0.1" value={f.goldGrams} onChange={(e) => setF({ ...f, goldGrams: e.target.value })} /></label>
            <label className="fld"><span>Purity</span><select value={f.purity} onChange={(e) => setF({ ...f, purity: e.target.value })}>{['9K', '14K', '18K'].map((k) => <option key={k}>{k}</option>)}</select></label>
            <label className="fld"><span>Original diamond price (AUD, from invoice)</span><input type="number" value={f.diamondPrice} onChange={(e) => setF({ ...f, diamondPrice: e.target.value })} /></label>
          </div>
          {r && (
            <div className="estimate">
              <div className="sum"><span>Gold: {f.goldGrams}g × {aud(b.goldPricePerGram[f.purity])}/g × {b.goldPercent}%</span><b>{aud(r.gold)}</b></div>
              <div className="sum"><span>Diamond: {aud(f.diamondPrice)} × {b.diamondPercent}%</span><b>{aud(r.diamond)}</b></div>
              <div className="sum total"><span>Estimated buyback</span><b>{aud(r.total)}</b></div>
              <p className="ad-muted small">Estimate only · rates as at {fmtTime(b.updatedAt)} · final quote after inspection.</p>
            </div>
          )}
        </section>
        <section className="card-ad">
          <h3>Approved rates</h3>
          <p className="ad-muted small">Update when the gold benchmark moves. Rates must match the approved written buyback terms.</p>
          <div className="ed-grid">
            {['9K', '14K', '18K'].map((k) => (
              <label key={k} className="fld"><span>{k} gold — AUD per gram</span><input type="number" defaultValue={b.goldPricePerGram[k]} onBlur={(e) => saveRates({ ...b, goldPricePerGram: { ...b.goldPricePerGram, [k]: Number(e.target.value) } })} /></label>
            ))}
            <label className="fld"><span>Gold payout %</span><input type="number" defaultValue={b.goldPercent} onBlur={(e) => saveRates({ ...b, goldPercent: Number(e.target.value) })} /></label>
            <label className="fld"><span>Diamond payout % of original</span><input type="number" defaultValue={b.diamondPercent} onBlur={(e) => saveRates({ ...b, diamondPercent: Number(e.target.value) })} /></label>
          </div>
        </section>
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
  useEffect(() => { api('/settings').then(setS); }, []);
  if (!s) return null;
  const save = async (next) => { const n = await api('/settings', { method: 'PUT', body: next }); setS(n); setSaved(true); setTimeout(() => setSaved(false), 1800); };
  const toggle = (id) => save({ ...s, payments: { ...s.payments, [id]: { ...s.payments[id], enabled: !s.payments[id].enabled } } });
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  return (
    <>
      <div className="ad-head"><div><h1>Payments & settings</h1><p className="ad-muted">Australian payment gateways, store details and tax.</p></div>{saved && <span className="badge green">Saved</span>}</div>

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
        <div className="ed-grid">
          <label className="fld"><span>Legal business name</span><input value={s.storeName} onChange={set('storeName')} /></label>
          <label className="fld"><span>ABN</span><input value={s.abn} onChange={set('abn')} placeholder="00 000 000 000" /></label>
          <label className="fld"><span>Support email</span><input value={s.email} onChange={set('email')} /></label>
          <label className="fld"><span>Phone</span><input value={s.phone} onChange={set('phone')} /></label>
          <label className="fld"><span>GST rate %</span><input type="number" value={s.gstRate} onChange={set('gstRate')} /></label>
          <label className="fld"><span>Currency</span><input value="AUD" disabled /></label>
        </div>
        <label className="check-ad"><input type="checkbox" checked={s.pricesIncludeGst} onChange={(e) => setS({ ...s, pricesIncludeGst: e.target.checked })} /> Prices include GST (required for Australian consumer pricing)</label>
        <div className="panel-foot flat"><button className="ad-btn primary">Save settings</button></div>
      </form>
    </>
  );
}
