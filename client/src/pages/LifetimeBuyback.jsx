import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IMG, img } from '../images.js';
import { aud, aud2 } from '../components/ProductCard.jsx';
import { buybackOf, exGst } from '../rules.js';
import { BUYBACK_FAQS, DIFFERENT, STEPS } from '../buybackContent.js';
import { useStoreInfo } from '../storeInfo.js';
import { useStore } from '../store.jsx';

// One price in, one amount out. All the maths is in cents and only the final amount is rounded.
export function BuybackCalculator({ percent = 60 }) {
  const [price, setPrice] = useState('');
  const [shown, setShown] = useState(null);
  const n = Number(String(price).replace(/[$,\s]/g, ''));
  const ok = n > 0 && n < 1e7;
  return (
    <form className="bb-calc" id="calculator" onSubmit={(e) => { e.preventDefault(); if (ok) setShown(Math.round(n * 100) / 100); }}>
      <label htmlFor="bb-price">Purchase price, including GST</label>
      <div className="bb-in"><span aria-hidden="true">$</span><input id="bb-price" inputMode="decimal" autoComplete="off" value={price} onChange={(e) => { setPrice(e.target.value.replace(/[^\d.,]/g, '')); setShown(null); }} placeholder="2,500" /></div>
      <button className="btn wide" disabled={!ok}>Calculate my buyback</button>
      <div aria-live="polite">
        {shown !== null && (
          <dl className="bb-out">
            <dt>Purchase price</dt><dd>{aud2(shown)}</dd>
            <dt>Price excluding GST</dt><dd>{aud2(exGst(shown))}</dd>
            <dt>Your buyback amount</dt><dd><b>{aud2(buybackOf(shown, percent))}</b></dd>
          </dl>
        )}
      </div>
      <small>{percent}% of the price you paid after any discount, excluding GST. Eligible Founding Customer purchases only. Conditions apply.</small>
    </form>
  );
}

export default function LifetimeBuyback() {
  const { founding } = useStoreInfo();
  const { customer } = useStore();
  const pct = founding.percent;
  const request = customer ? '/account?tab=privileges' : '/account?next=/account?tab=privileges';
  const up = 5000, credit = buybackOf(2500, pct);
  return (
    <main className="info bb-page">
      <section className="bb-hero"><div className="container">
        <div>
          <p className="eyebrow">Founding Customer privilege</p>
          <h1>Lifetime Buyback and Exchange</h1>
          <p className="lead">Sell back, exchange or upgrade your DIAMORA piece for {pct}% of your original purchase price, excluding GST. The amount is fixed for life.</p>
          <div className="btn-row"><Link to={request} className="btn">Request a buyback</Link><Link to="/policies/buyback" className="btn btn-outline">Read full policy</Link></div>
          <p className="muted small">For eligible purchases made directly from DIAMORA in the first {founding.months || 12} months after launch. Conditions apply.{founding.enabled && !founding.open && ' The founding period is not open today.'}</p>
        </div>
        <BuybackCalculator percent={pct} />
      </div></section>

      <section className="container bb-ways">
        <h2>Three ways to use it</h2>
        <div className="info-values">
          <div><h3>Sell back</h3><p>Return your piece and receive your buyback amount in your Australian bank account.</p></div>
          <div><h3>Exchange</h3><p>Put the same amount toward a different piece. If the new piece costs less, we pay you the rest.</p></div>
          <div><h3>Upgrade</h3><p>Move to a larger diamond or a new design, lab grown or natural, and pay only the difference.</p></div>
        </div>
      </section>

      <section className="info-band"><div className="container bb-example">
        <div><h2>An upgrade, worked out</h2><p>You bought a ring for {aud(2500)} and later choose one for {aud(up)}.</p></div>
        <dl>
          <dt>New ring</dt><dd>{aud2(up)}</dd>
          <dt>Your {pct}% credit ({aud(2500)} excluding GST × {pct}%)</dt><dd>−{aud2(credit)}</dd>
          <dt><b>You pay</b></dt><dd><b>{aud2(Math.round((up - credit) * 100) / 100)}</b></dd>
        </dl>
      </div></section>

      <section className="container"><h2>What makes it different</h2>
        <div className="edu-4c">{DIFFERENT.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}</div>
      </section>

      <section className="container bb-steps"><h2>How it works</h2>
        <ol>{STEPS.map(([t, d], i) => <li key={t}><span className="num">{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
      </section>

      <section className="container bb-faq"><h2>Questions and answers</h2>
        {BUYBACK_FAQS.map(([q, a]) => <details className="acc" key={q}><summary>{q}</summary><div><p>{a}</p></div></details>)}
        <div className="btn-row center"><Link to={request} className="btn">Request a buyback</Link><Link to="/policies/buyback" className="btn btn-outline">Read full policy</Link></div>
        <p className="muted small center">The Lifetime Buyback is separate from, and does not limit, your rights under the Australian Consumer Law.</p>
      </section>
    </main>
  );
}

// Homepage banner
export function FoundingBanner() {
  const { founding } = useStoreInfo();
  if (!founding.open) return null;
  return (
    <section className="fb-banner"><div className="container">
      <div className="fb-copy">
        <p className="eyebrow">Exclusive Founding Customer privilege</p>
        <h2>One year to join. A lifetime of trust.</h2>
        <p className="fb-big">{founding.percent}% Lifetime Buyback of your original purchase price, excluding GST.</p>
        <ul><li>A fixed calculation for life</li><li>Not affected by market price changes</li><li>No extra standard deductions</li><li>Free lifetime membership</li></ul>
        <div className="btn-row"><Link to="/lifetime-buyback" className="btn">Discover our promise</Link><a href="/lifetime-buyback#calculator" className="btn btn-outline">Calculate your buyback</a></div>
        <small className="muted">For eligible purchases in the first {founding.months} months. Conditions apply.</small>
      </div>
      <img src={img(IMG.heroRing, 900, 760)} alt="Diamond engagement ring" loading="lazy" />
    </div></section>
  );
}
