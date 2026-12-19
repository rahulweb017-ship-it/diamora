import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, aud2, fmtTime } from './api.jsx';
import { buybackOf, exGst } from '../rules.js';

function RequestCard({ r, d, onSaved }) {
  const [offer, setOffer] = useState(r.offer ?? r.amount);
  const [why, setWhy] = useState(r.offerNote || '');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const put = async (body) => { setErr(''); try { onSaved(await api(`/buyback/requests/${r.id}`, { method: 'PUT', body })); setNote(''); } catch (e) { setErr(e.message); } };
  return (
    <section className="card-ad">
      <div className="row-between"><div><b>{d.types[r.type]} · {r.name}</b> <span className="ad-muted">· {r.id} · {fmtTime(r.at)}</span></div><span className={`badge ${r.status === 'requested' ? 'gold' : ['paid', 'returned'].includes(r.status) ? 'green' : 'blue'}`}>{d.statuses[r.status]}</span></div>
      <p>{r.customer.name} · <a className="ad-link" href={`mailto:${r.customer.email}?subject=DIAMORA request ${r.id}`}>{r.customer.email}</a>{r.customer.phone && ` · ${r.customer.phone}`} · order <Link className="ad-link" to={`/admin/orders?id=${r.orderId}`}>{r.orderId}</Link></p>
      {r.note && <p>“{r.note}”</p>}
      <p>Price paid {aud2(r.paid)} · buyback amount ({r.percent}% excluding GST) <b>{aud2(r.amount)}</b> <span className="ad-muted small">Policy: {r.policyVersion}</span></p>
      <div className="ed-grid">
        <label className="fld"><span>Written offer (AUD)</span><input type="number" step="0.01" min="0" value={offer} onChange={(e) => setOffer(e.target.value)} /></label>
        <label className="fld"><span>Reason, if different from the buyback amount</span><input value={why} onChange={(e) => setWhy(e.target.value)} placeholder="For example, a missing diamond" /></label>
      </div>
      <div className="row-between">
        <button type="button" className="ad-btn" onClick={() => put({ offer, offerNote: why })}>{r.offer === null ? 'Save offer' : 'Update offer'}</button>
        <select aria-label="Request status" value={r.status} onChange={(e) => put({ status: e.target.value })}>{Object.entries(d.statuses).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </div>
      {err && <p className="ad-err">{err}</p>}
      {r.internal.length > 0 && <ul className="feed">{r.internal.map((n, i) => <li key={i}><b>{n.by}</b> {n.text}<small>{fmtTime(n.at)}</small></li>)}</ul>}
      <div className="inline"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Internal note (the customer does not see this)" /><button type="button" className="ad-btn" disabled={!note.trim()} onClick={() => put({ note })}>Add</button></div>
    </section>
  );
}

export default function Buyback() {
  const [d, setD] = useState(null);
  const [f, setF] = useState({ price: '', ref: '', note: '' });
  const [err, setErr] = useState('');
  useEffect(() => { api('/buyback').then(setD); }, []);
  if (!d) return null;
  const price = Number(f.price) || 0;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setErr('');
    try { const h = await api('/buyback', { method: 'POST', body: f }); setD({ ...d, history: [h, ...d.history] }); setF({ price: '', ref: '', note: '' }); } catch (x) { setErr(x.message); }
  };
  const remove = async (h) => { if (!confirm(`Delete the saved calculation for ${h.ref || aud2(h.price)}?`)) return; await api(`/buyback/${h.id}`, { method: 'DELETE' }); setD({ ...d, history: d.history.filter((x) => x.id !== h.id) }); };
  return (
    <>
      <div className="ad-head"><div><h1>Lifetime Buyback</h1><p className="ad-muted">{d.percent}% of the price actually paid, excluding GST. Fixed for life, whatever the diamond or gold market does.</p></div></div>
      <div className="ad-grid2">
        <form className="card-ad" onSubmit={save}>
          <h3>Calculator</h3>
          <div className="ed-grid">
            <label className="fld"><span>Price paid (AUD incl. GST, after discounts)</span><input required type="number" min="0.01" step="0.01" value={f.price} onChange={set('price')} /></label>
            <label className="fld"><span>Customer or order number (optional)</span><input value={f.ref} onChange={set('ref')} /></label>
          </div>
          <label className="fld"><span>Note (optional)</span><input value={f.note} onChange={set('note')} /></label>
          {price > 0 && (
            <div className="estimate">
              <div className="sum"><span>Price paid</span><b>{aud2(price)}</b></div>
              <div className="sum"><span>Excluding GST</span><b>{aud2(exGst(price))}</b></div>
              <div className="sum total"><span>Buyback amount ({d.percent}%)</span><b>{aud2(buybackOf(price, d.percent))}</b></div>
            </div>
          )}
          {err && <p className="ad-err">{err}</p>}
          <div className="panel-foot flat"><button className="ad-btn primary">Save calculation</button></div>
        </form>
        <section className="card-ad">
          <h3>Saved calculations</h3>
          {d.history.length ? <ul className="feed">{d.history.slice(0, 50).map((h) => <li key={h.id}><b>{aud2(h.amount)}</b> from {aud2(h.price)}{h.ref && ` · ${h.ref}`}{h.note && ` · ${h.note}`}<small>{h.by}, {fmtTime(h.at)} <button className="ad-link danger" onClick={() => remove(h)}>Delete</button></small></li>)}</ul> : <p className="ad-muted">Nothing saved yet.</p>}
        </section>
      </div>
      <h2 className="ad-h2">Customer requests ({d.requests.length})</h2>
      {d.requests.length ? d.requests.map((r) => <RequestCard key={r.id} r={r} d={d} onSaved={(n) => setD((x) => ({ ...x, requests: x.requests.map((y) => (y.id === n.id ? n : y)) }))} />) : <p className="ad-muted">No requests yet. They arrive here when a Founding Customer asks for a buyback, exchange or upgrade in their account.</p>}
    </>
  );
}
