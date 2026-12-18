import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { img } from '../images.js';
import { aud } from '../components/ProductCard.jsx';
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
        {o.items.map((l) => (
          <div key={l.slug} className="confirm-line">
            <img src={img(l.image, 120, 120)} alt="" />
            <span><strong>{l.name}</strong><small>{l.metal} gold · {l.purity}{l.size ? ` · Size ${l.size}` : ''} · Qty {l.qty}</small></span>
            <b>{aud(l.price * l.qty)}</b>
          </div>
        ))}
        {o.discount > 0 && <div className="sum-row"><span>Discount</span><span>−{aud(o.discount)}</span></div>}
        <div className="sum-row total"><span>Total paid</span><span>{aud(o.total)}</span></div>
        <div className="confirm-meta">
          <div><h5>Delivering to</h5>{o.shipping.city} {o.shipping.state} {o.shipping.postcode}</div>
          <div><h5>Payment</h5>{o.paymentMethod.replace('_', ' ')}</div>
          <div><h5>What’s next</h5>Insured, signature-required delivery with tracking.</div>
        </div>
      </div>
      <Link to="/" className="btn">Continue shopping</Link>
    </main>
  );
}
