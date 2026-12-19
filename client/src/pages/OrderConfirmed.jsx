import { Fragment, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { img } from '../images.js';
import { aud, aud2 } from '../components/ProductCard.jsx';
import { metalLine } from '../rules.js';
import { useStore } from '../store.jsx';

export default function OrderConfirmed() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [o, setO] = useState(null);
  const { clearBag } = useStore();

  useEffect(() => {
    const sid = params.get('session_id');
    fetch(`/api/orders/${id}${sid ? `?session_id=${sid}` : ''}`).then((r) => r.json()).then((d) => { setO(d); if (d.status === 'paid') clearBag(); });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!o) return <main className="container shop"><p className="muted">Loading your order…</p></main>;
  if (o.error) return <main className="container shop"><p>{o.error}</p></main>;
  const paid = o.status !== 'pending_payment';

  return (
    <main className="container shop confirm">
      <div className="confirm-head">
        <span className="tick">{paid ? '✓' : '…'}</span>
        <p className="eyebrow">Order {o.id}</p>
        <h1 className="page-title">{paid ? `Thank you, ${o.firstName}` : 'Waiting for payment confirmation'}</h1>
        <p className="muted">{paid ? 'Your order is confirmed. Keep your order number — we’ll be in touch when it ships.' : 'If you completed payment this page will update shortly.'}</p>
      </div>
      <div className="confirm-card">
        {o.items.map((l, i) => (
          <div key={i} className="confirm-line">
            <img src={img(l.image, 120, 120)} alt="" />
            <span><strong>{l.name}</strong><small>{{ lab: 'Lab Grown · ', natural: 'Natural · ' }[l.stone]}{metalLine(l.metal, l.purity)}{l.size ? ` · Size ${l.size}` : ''} · Qty {l.qty}</small></span>
            <b>{aud(l.price * l.qty)}</b>
          </div>
        ))}
        {o.discount > 0 && <div className="sum-row"><span>Discount</span><span>−{aud(o.discount)}</span></div>}
        <div className="sum-row total"><span>Total paid</span><span>{aud(o.total)}</span></div>
        {paid && o.founding && (
          <div className="bb-box">
            <h2>Welcome, Founding Customer</h2>
            <dl>{o.items.map((l, i) => <Fragment key={i}><dt>{l.name}, price paid {aud2(l.paid)}</dt><dd><b>{aud2(l.buyback)}</b></dd></Fragment>)}</dl>
            <p>These are your Lifetime Buyback amounts: {o.founding.percent}% of the price you paid, excluding GST, fixed for life. Policy version {o.founding.policyVersion}. <Link to="/account?tab=privileges" className="link">See your privileges</Link></p>
          </div>
        )}
        <div className="confirm-meta">
          <div><h5>Delivering to</h5>{o.shipping.city} {o.shipping.state} {o.shipping.postcode}</div>
          <div><h5>Payment</h5>{o.paymentMethod === 'stripe' ? 'Card' : o.paymentMethod.replace('_', ' ')}</div>
          <div><h5>What’s next</h5>Insured, signature-required delivery with tracking.</div>
        </div>
      </div>
      <Link to="/" className="btn">Continue shopping</Link>
    </main>
  );
}
