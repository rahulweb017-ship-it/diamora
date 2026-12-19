import { useState } from 'react';
import { Link } from 'react-router-dom';
import { aud2 } from '../components/ProductCard.jsx';
import { img } from '../images.js';
import { metalLine } from '../rules.js';
import { printInvoice } from '../invoice.js';
import { useStoreInfo } from '../storeInfo.js';

const TYPES = [['buyback', 'Request buyback'], ['exchange', 'Exchange'], ['upgrade', 'Upgrade']];
const TYPE_NAME = { buyback: 'Buyback', exchange: 'Exchange', upgrade: 'Upgrade' };
const PATH = ['requested', 'verified', 'shipping', 'inspection', 'offer', 'accepted', 'paid'];
const PATH_NO = ['requested', 'verified', 'shipping', 'inspection', 'offer', 'declined', 'returned'];
const dmy = (s) => new Date(s).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
const CLOSED = ['paid', 'returned'];
const covered = (o) => o.founding && !['pending_payment', 'cancelled', 'refunded'].includes(o.status);

function Progress({ r, statuses }) {
  const path = ['declined', 'returned'].includes(r.status) ? PATH_NO : PATH;
  const at = path.indexOf(r.status);
  return (
    <div className="pv-req">
      <p><b>{TYPE_NAME[r.type]} request</b> {r.id}, sent {dmy(r.at)}</p>
      <ol className="pv-steps">{path.map((k, i) => <li key={k} className={i <= at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}><span />{statuses[k]}</li>)}</ol>
      {r.offer !== null && at >= path.indexOf('offer') && <p>Our written offer: <b>{aud2(r.offer)}</b>{r.offerNote && <>. {r.offerNote}</>}</p>}
    </div>
  );
}

// "My Lifetime Privileges": membership, each covered piece with its buyback amount, invoices and requests.
export default function Privileges({ orders, requests, statuses, token, onRequest }) {
  const store = useStoreInfo();
  const [ask, setAsk] = useState(null); // { orderId, line, type }
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const mine = orders.filter(covered);
  const done = (o, i) => requests.some((r) => r.orderId === o.id && r.line === i && r.status === 'paid');
  const pieces = mine.flatMap((o) => o.items.map((l, i) => ({ o, l, i, sold: done(o, i) })));
  const total = pieces.filter((x) => !x.sold).reduce((n, x) => n + Math.round(x.l.buyback * 100), 0) / 100;
  const member = mine.length > 0;

  const send = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const r = await fetch('/api/account/requests', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...ask, note }) }).catch(() => null);
    const d = await r?.json().catch(() => ({}));
    setBusy(false);
    if (!r?.ok) return setErr(d?.error || 'Sorry, that didn’t send. Please try again.');
    onRequest(d); setAsk(null); setNote('');
  };

  if (!member) {
    return (
      <div className="acct-empty">
        <p>{store.founding.open ? 'You are not a Founding Customer yet. Membership is free and starts with your first eligible purchase.' : 'There are no Founding Customer pieces in this account.'}</p>
        <Link to="/lifetime-buyback" className="btn">How Lifetime Buyback works</Link>
      </div>
    );
  }
  const first = mine.reduce((a, o) => (o.founding.enrolledAt < a ? o.founding.enrolledAt : a), mine[0].founding.enrolledAt);
  return (
    <div className="pv">
      <div className="pv-top">
        <div><small>Membership</small><b>Founding Customer</b><span>For life, since {dmy(first)}</span></div>
        <div><small>Total buyback amount</small><b>{aud2(total)}</b><span>{pieces.filter((x) => !x.sold).length} covered {pieces.filter((x) => !x.sold).length === 1 ? 'piece' : 'pieces'}</span></div>
        <div><small>Policy version</small><b>{[...new Set(mine.map((o) => o.founding.policyVersion))].join(', ')}</b><Link to="/policies/buyback" className="link small">Read the policy</Link></div>
      </div>
      {pieces.map(({ o, l, i, sold }) => {
        const reqs = requests.filter((r) => r.orderId === o.id && r.line === i);
        const open = reqs.find((r) => !CLOSED.includes(r.status));
        const asking = ask?.orderId === o.id && ask.line === i;
        return (
          <article key={`${o.id}-${i}`} className="pv-item">
            <img src={img(l.image, 160, 160)} alt="" />
            <div className="pv-info">
              <h3>{l.name}{l.qty > 1 && ` × ${l.qty}`}</h3>
              <small>{[{ lab: 'Lab Grown', natural: 'Natural' }[l.stone], metalLine(l.metal, l.purity), l.size && `Size ${l.size}`].filter(Boolean).join(' · ')}</small>
              <small>Bought {dmy(o.createdAt)}, order {o.id} · <button type="button" className="link small" disabled={!store.storeName} onClick={() => printInvoice(o, store)}>Invoice</button></small>
            </div>
            <dl className="pv-nums"><dt>Price paid</dt><dd>{aud2(l.paid)}</dd><dt>Buyback amount</dt><dd><b>{aud2(l.buyback)}</b></dd></dl>
            {reqs.map((r) => <Progress key={r.id} r={r} statuses={statuses} />)}
            {!open && !sold && !asking && <div className="pv-btns">{TYPES.map(([k, t]) => <button type="button" key={k} className={`btn ${k === 'buyback' ? '' : 'btn-outline'}`} onClick={() => { setAsk({ orderId: o.id, line: i, type: k }); setErr(''); }}>{t}</button>)}</div>}
            {asking && (
              <form className="pv-ask" onSubmit={send}>
                <p><b>{TYPE_NAME[ask.type]} request.</b> We check your invoice, arrange free insured shipping and inspect the piece, then send you a written offer. You can still decline it.</p>
                <label>{ask.type === 'buyback' ? 'Anything we should know about the piece? (optional)' : 'Which piece would you like instead? (optional)'}<textarea rows="2" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /></label>
                {err && <p className="form-err" role="alert">{err}</p>}
                <div className="pv-btns"><button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button><button type="button" className="btn btn-outline" onClick={() => setAsk(null)}>Cancel</button></div>
              </form>
            )}
          </article>
        );
      })}
      <p className="muted small">Buyback amounts are fixed for life: a percentage of the price you paid, excluding GST. Missing, damaged or replaced diamonds, or alterations, may change the offer. These privileges are in addition to your rights under the Australian Consumer Law.</p>
    </div>
  );
}
