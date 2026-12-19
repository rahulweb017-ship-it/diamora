import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { img } from '../images.js';
import { aud, aud2 } from '../components/ProductCard.jsx';
import { gstOf, metalLine } from '../rules.js';

const STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
const ICON = { stripe: '💳', apple_pay: '', google_pay: 'G', afterpay: 'A', paypal: 'P', zip: 'Z' };

export default function Checkout() {
  const { bag, subtotal: bagSubtotal, clearBag, customer, custToken } = useStore();
  const nav = useNavigate();
  const [cfg, setCfg] = useState({ mode: 'demo', methods: [] });
  const [method, setMethod] = useState('stripe');
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '', state: 'NSW', postcode: '' });
  const [code, setCode] = useState('');
  const [disc, setDisc] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState(null);
  const [bagErr, setBagErr] = useState(''); // sold out or no longer available
  const [codeErr, setCodeErr] = useState('');
  const lines = () => bag.map(({ slug, name, qty, metal, purity, size, stone }) => ({ slug, name, qty, metal, purity, size, stone }));

  // Prefill from the signed-in account
  useEffect(() => {
    if (!customer) return;
    const a = customer.address || {};
    setForm((f) => ({ ...f, name: f.name || customer.name, email: f.email || customer.email, phone: f.phone || customer.phone || '', address: f.address || a.address || '', city: f.city || a.city || '', state: a.state || f.state, postcode: f.postcode || a.postcode || '' }));
  }, [customer]);
  useEffect(() => {
    if (!bag.length) return;
    fetch('/api/checkout/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines(), code: disc?.code || '' }) })
      .then((r) => r.json()).then((q) => { if (q.error) { setQuote(null); setBagErr(q.error); } else { setQuote(q); setBagErr(q.problems.join(' ')); if (q.codeError) { setDisc(null); setCodeErr(q.codeError); } } }).catch(() => {});
  }, [bag, disc]);

  useEffect(() => { fetch('/api/checkout/config').then((r) => r.json()).then((c) => { setCfg(c); if (c.methods[0]) setMethod(c.methods[0].id); }); }, []);

  const subtotal = quote ? quote.subtotal : bagSubtotal;
  const discount = quote ? quote.discount : 0;
  const total = subtotal - discount;
  const priceOf = (x) => quote?.lines.find((l) => l.slug === x.slug && l.stone === (x.stone || l.stone) && l.purity === x.purity && l.metal === x.metal)?.price ?? x.price;
  const gst = gstOf(total);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const applyCode = async () => {
    setCodeErr('');
    const r = await fetch('/api/discounts/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, items: lines() }) });
    const d = await r.json();
    if (r.ok) setDisc(d); else { setDisc(null); setCodeErr(d.error); }
  };

  const pay = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    const r = await fetch('/api/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...(custToken ? { Authorization: `Bearer ${custToken}` } : {}) },
      body: JSON.stringify({
        items: lines(),
        customer: { name: form.name, email: form.email, phone: form.phone },
        shipping: { address: form.address, city: form.city, state: form.state, postcode: form.postcode },
        method, code: disc?.code || '',
      }),
    }).catch(() => null);
    const d = await r?.json().catch(() => ({}));
    setBusy(false);
    if (!r?.ok) return setErr(d?.error || 'Payment could not be started. Please try again.');
    if (d.redirect) { window.location.href = d.redirect; return; }
    clearBag();
    nav(`/order/${d.orderId}`);
  };

  if (!bag.length) {
    return (
      <main className="container shop empty">
        <h1 className="page-title">Checkout</h1>
        <p className="muted">Your bag is empty.</p>
        <Link to="/shop/engagement" className="btn">Continue shopping</Link>
      </main>
    );
  }

  return (
    <main className="container shop">
      <nav className="crumbs"><Link to="/">Home</Link> / Checkout</nav>
      <h1 className="page-title">Secure Checkout</h1>
      {cfg.mode !== 'live' && (
        <div className="test-banner">{cfg.mode === 'demo' ? 'Online payments are not open yet. Orders placed now are for testing: no payment is taken and nothing is shipped.' : 'Payments are in test mode: no real payment is taken.'}</div>
      )}
      <form className="co" onSubmit={pay}>
        <div className="co-main">
          <section className="co-step">
            <h3><span>1</span> Contact</h3>
            {customer ? <p className="muted small">Signed in as {customer.email} — this order will appear in your account.</p> : <p className="muted small">Have an account? <Link to="/account?next=/checkout" className="link">Sign in</Link> for faster checkout, or continue as a guest.</p>}
            <div className="grid2">
              <input required placeholder="Full name" value={form.name} onChange={set('name')} aria-label="Full name" autoComplete="name" />
              <input required type="email" placeholder="Email" value={form.email} onChange={set('email')} aria-label="Email" autoComplete="email" />
              <input placeholder="Mobile (for delivery updates)" value={form.phone} onChange={set('phone')} aria-label="Mobile" autoComplete="tel" />
            </div>
          </section>
          <section className="co-step">
            <h3><span>2</span> Delivery address</h3>
            <div className="grid2">
              <input required className="span2" placeholder="Street address" value={form.address} onChange={set('address')} aria-label="Street address" autoComplete="street-address" />
              <input required placeholder="Suburb / City" value={form.city} onChange={set('city')} aria-label="Suburb" autoComplete="address-level2" />
              <div className="grid2 tight">
                <select value={form.state} onChange={set('state')} aria-label="State">{STATES.map((s) => <option key={s}>{s}</option>)}</select>
                <input required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="Postcode" value={form.postcode} onChange={set('postcode')} aria-label="Postcode" autoComplete="postal-code" />
              </div>
            </div>
            <div className="ship-opt"><b>Insured express delivery</b><span>Signature required · 1–3 business days after dispatch</span><strong>Free</strong></div>
          </section>
          <section className="co-step">
            <h3><span>3</span> Payment</h3>
            <div className="pay-list">
              {cfg.methods.map((m) => (
                <label key={m.id} className={`pay-opt ${method === m.id ? 'on' : ''}`}>
                  <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span className={`pay-ico ${m.id}`}>{ICON[m.id]}</span>
                  <span>{m.label}{m.id === 'afterpay' && <small> — 4 × {aud2(total / 4)}</small>}</span>
                </label>
              ))}
            </div>
            {cfg.stripe && <p className="muted small">🔒 Payments are processed securely by Stripe (PCI DSS Level 1). We never store your card details.</p>}
          </section>
          {quote?.founding && (
            <section className="co-step co-found">
              <h3><span>4</span> Founding Customer membership</h3>
              <p><b>You will be enrolled as a Founding Customer, free and for life.</b> Your Lifetime Buyback amount for this order is <b>{aud2(quote.founding.buyback)}</b>: {quote.founding.percent}% of the price you pay, excluding GST.</p>
              <p className="muted small">It is saved on your order and invoice. Conditions apply: see the <Link to="/policies/buyback" className="link">Lifetime Buyback policy</Link>.{!customer && ' Create an account with the same email to see your privileges online.'}</p>
            </section>
          )}
          {(err || bagErr) && <p className="err-box" role="alert">{bagErr || err}</p>}
          <button className="btn wide big" disabled={busy || !!bagErr}>{busy ? 'Processing…' : `Pay ${aud(total)}`}</button>
        </div>

        <aside className="co-sum">
          <h3>Order summary</h3>
          <ul>
            {bag.map((x) => (
              <li key={x.key}>
                <span className="thumb-q"><img src={img(x.image, 120, 120)} alt="" /><i>{x.qty}</i></span>
                <span><strong>{x.name}</strong><small>{x.stone ? `${x.stone === 'lab' ? 'Lab Grown' : 'Natural'} · ` : ''}{metalLine(x.metal, x.purity)}{x.size ? ` · Size ${x.size}` : ''}</small></span>
                <b>{aud(priceOf(x) * x.qty)}{x.was > priceOf(x) && <s className="was">{aud(x.was * x.qty)}</s>}</b>
              </li>
            ))}
          </ul>
          <div className="code-row">
            <input placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Discount code" />
            <button type="button" className="btn btn-outline" onClick={applyCode}>Apply</button>
          </div>
          {codeErr && <p className="form-err">{codeErr}</p>}
          <div className="sum-row"><span>Subtotal</span><span>{aud(subtotal)}</span></div>
          {discount > 0 && disc && <div className="sum-row ok-text"><span>Discount ({disc.code})</span><span>−{aud(discount)}</span></div>}
          <div className="sum-row"><span>Insured delivery</span><span>Free</span></div>
          <div className="sum-row total"><span>Total</span><span><small>AUD</small> {aud(total)}</span></div>
          <p className="muted small">Includes {aud2(gst)} GST</p>
          {quote?.founding && <div className="sum-row"><span>Lifetime Buyback amount</span><b>{aud2(quote.founding.buyback)}</b></div>}
        </aside>
      </form>
    </main>
  );
}
