import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { IMG, img } from '../images.js';
import { aud } from '../components/ProductCard.jsx';

// Placeholder contact details — swap for DIAMORA's real ones before launch.
export const CONTACT = { phone: '1300 000 000', tel: '1300000000', email: 'hello@diamora.com.au', showroom: 'Sydney showroom, by appointment', hours: 'Mon–Fri 10am–6pm · Sat 10am–4pm (AEST)' };

function Hero({ eyebrow, title, text, image }) {
  return (
    <section className={`info-hero ${image ? 'has-img' : ''}`}>
      {image && <img src={img(image, 1800, 700)} alt="" />}
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {text && <p className="lead">{text}</p>}
      </div>
    </section>
  );
}
function Q({ q, children, open }) {
  return <details className="acc" open={open}><summary>{q}</summary><div>{children}</div></details>;
}
const useTop = () => { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0); }, [pathname]); };

/* ------------------------------ About ------------------------------ */
export function About() {
  useTop();
  return (
    <main className="info">
      <Hero eyebrow="About DIAMORA" title="Fine diamonds, honestly made." text="An Australian jeweller built on three things: certified diamonds, transparent pricing and a promise that lasts as long as the piece itself." image={IMG.hand} />
      <section className="container info-split">
        <div>
          <h2>Our story</h2>
          <p>DIAMORA began with a simple frustration: buying a diamond felt harder than it should. Prices were hard to compare, the difference between lab-created and natural diamonds was rarely explained plainly, and the promise ended at the counter.</p>
          <p>So we built the jeweller we wanted to buy from. Every piece is designed in Australia and handcrafted in solid gold. Every centre diamond comes with an independent grading report. And every price you see is in Australian dollars, GST included — no surprises at checkout.</p>
        </div>
        <img src={img(IMG.couple, 900, 760)} alt="Couple wearing DIAMORA rings" loading="lazy" />
      </section>
      <section className="info-band">
        <div className="container info-values">
          <div><span className="num">01</span><h3>Certified, not just claimed</h3><p>Centre diamonds are independently graded for cut, colour, clarity and carat, with the report number on every listing.</p></div>
          <div><span className="num">02</span><h3>Lab-created or natural — your call</h3><p>Both are real diamonds. We price them side by side so you can choose on what matters to you, not on sales pressure.</p></div>
          <div><span className="num">03</span><h3>A promise for life</h3><p>Lifetime warranty, 30-day returns and a lifetime buyback &amp; exchange estimate — in addition to your rights under the Australian Consumer Law.</p></div>
        </div>
      </section>
      <section className="container info-cta">
        <h2>Visit us, or let us come to you</h2>
        <p className="muted">Book a private appointment at our Sydney showroom, or a video consultation from anywhere in Australia.</p>
        <div className="btn-row center"><Link to="/contact" className="btn">Contact us</Link><Link to="/shop/engagement" className="btn btn-outline">Shop engagement rings</Link></div>
      </section>
    </main>
  );
}

/* ------------------------------ Contact ------------------------------ */
export function Contact() {
  useTop();
  const [f, setF] = useState({ name: '', email: '', phone: '', topic: 'General question', order: '', message: '' });
  const [state, setState] = useState('idle');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const send = async (e) => {
    e.preventDefault(); setState('sending');
    const message = `[${f.topic}]${f.order ? ` Order ${f.order}.` : ''}${f.phone ? ` Phone ${f.phone}.` : ''}\n${f.message}`;
    const r = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name, email: f.email, message, type: 'contact' }) }).catch(() => null);
    setState(r?.ok ? 'sent' : 'error');
  };
  return (
    <main className="info">
      <Hero eyebrow="Contact" title="We’re here to help." text="Questions about a piece, an order or a diamond? Our team replies within one business day." />
      <section className="container contact-grid">
        <aside className="contact-ways">
          <div><h4>Call</h4><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a><small>{CONTACT.hours}</small></div>
          <div><h4>Email</h4><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><small>Replies within one business day</small></div>
          <div><h4>Showroom</h4><span>{CONTACT.showroom}</span><small>Private appointments, including after hours</small></div>
          <div><h4>Video consultation</h4><span>Anywhere in Australia</span><Link to="/#consult" className="link">Book a time</Link></div>
        </aside>
        {state === 'sent' ? (
          <div className="contact-done"><span className="tick">✓</span><h2>Thank you, {f.name.split(' ')[0]}</h2><p className="muted">We’ve received your message and will reply to {f.email} within one business day.</p><Link to="/" className="btn">Back to home</Link></div>
        ) : (
          <form className="contact-form" onSubmit={send}>
            <label>Name<input required value={f.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Email<input required type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
            <label>Phone (optional)<input value={f.phone} onChange={set('phone')} autoComplete="tel" /></label>
            <label>Topic<select value={f.topic} onChange={set('topic')}>{['General question', 'An existing order', 'Engagement ring advice', 'Custom design', 'Resizing or repair', 'Buyback or exchange', 'Returns'].map((t) => <option key={t}>{t}</option>)}</select></label>
            {['An existing order', 'Returns', 'Resizing or repair'].includes(f.topic) && <label className="full">Order number<input value={f.order} onChange={set('order')} placeholder="DIA-1234" /></label>}
            <label className="full">Message<textarea required rows="5" value={f.message} onChange={set('message')} /></label>
            {state === 'error' && <p className="form-err full">Sorry, that didn’t send. Please try again or email {CONTACT.email}.</p>}
            <div className="full"><button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button></div>
          </form>
        )}
      </section>
    </main>
  );
}

/* ------------------------------ FAQ ------------------------------ */
const FAQ = [
  ['Diamonds', [
    ['What is the difference between lab-created and natural diamonds?', <>Both are real diamonds with the same chemistry, hardness and sparkle. Natural diamonds formed in the earth over billions of years; lab-created diamonds are grown in a controlled environment over weeks. Lab-created diamonds cost significantly less for the same size and quality. <Link to="/education" className="link">Read our guide</Link>.</>],
    ['Are your diamonds certified?', 'Yes. Centre diamonds come with an independent grading report (for example IGI or GIA). The report details cut, colour, clarity and carat, and its number is laser-inscribed on the diamond’s girdle where applicable.'],
    ['Can I choose a different diamond for a setting?', 'Most settings can be made with a lab-created or natural diamond, and many with a different shape or carat weight. Choose the stone type on the product page, or book a consultation for a custom combination.'],
  ]],
  ['Orders & delivery', [
    ['How long does delivery take?', 'Ready-to-ship pieces dispatch in 1–2 business days. Made-to-order pieces take 3–4 weeks to handcraft. Every order ships with free insured, signature-required express delivery within Australia.'],
    ['Do you ship internationally?', 'We currently ship within Australia only.'],
    ['How do I track my order?', <>Use <Link to="/track-order" className="link">Order tracking</Link> with your order number and email, or sign in to <Link to="/account" className="link">your account</Link>.</>],
  ]],
  ['Payments', [
    ['What payment methods do you accept?', 'Visa, Mastercard, American Express, Apple Pay, Google Pay and Afterpay. PayPal may also be offered. All prices are in Australian dollars and include GST.'],
    ['Can I pay in instalments?', 'Yes — Afterpay lets you pay in four interest-free instalments, subject to Afterpay’s approval and limits.'],
  ]],
  ['Sizing', [
    ['How do I find my ring size?', <>Use our <Link to="/ring-size-guide" className="link">ring size guide</Link>, or request a free ring sizer. If you’re planning a surprise, choose your best estimate — we offer one complimentary resize within 60 days.</>],
    ['Can my ring be resized later?', 'Most rings can be resized. Some designs, such as full eternity bands, have limited resizing options; we’ll let you know before you order.'],
  ]],
  ['Returns, warranty & buyback', [
    ['What is your returns policy?', <>Eligible pieces can be returned within 30 days of delivery in original, unworn condition. Engraved and custom pieces are excluded. <Link to="/policies/returns" className="link">Full returns policy</Link>.</>],
    ['What does the lifetime warranty cover?', <>Manufacturing defects for the life of the piece, in addition to your rights under the Australian Consumer Law. <Link to="/policies/warranty" className="link">Warranty details</Link>.</>],
    ['How does lifetime buyback work?', <>We provide an itemised estimate based on gold weight, purity and approved diamond terms. Estimates are always subject to inspection. <Link to="/policies/buyback" className="link">Buyback terms</Link>.</>],
  ]],
];
export function Faq() {
  useTop();
  return (
    <main className="info">
      <Hero eyebrow="Help" title="Frequently asked questions" text="Can’t find what you’re looking for? Our team is happy to help." />
      <section className="container faq">
        <nav className="faq-nav">{FAQ.map(([sec]) => <a key={sec} href={`#${sec.replace(/\W+/g, '-')}`}>{sec}</a>)}</nav>
        <div>
          {FAQ.map(([sec, qs]) => (
            <div key={sec} id={sec.replace(/\W+/g, '-')} className="faq-sec">
              <h2>{sec}</h2>
              {qs.map(([q, a]) => <Q key={q} q={q}><p>{a}</p></Q>)}
            </div>
          ))}
          <div className="faq-more"><h3>Still have a question?</h3><Link to="/contact" className="btn">Contact us</Link></div>
        </div>
      </section>
    </main>
  );
}

/* ------------------------------ Diamond education ------------------------------ */
export function Education() {
  useTop();
  const C4 = [
    ['Cut', 'How well the diamond’s facets return light. Cut has the biggest effect on sparkle — we recommend Excellent or Ideal.'],
    ['Colour', 'Graded D (colourless) to Z. D–F are colourless; G–H look colourless to the eye and offer great value.'],
    ['Clarity', 'Tiny natural characteristics inside or on the stone. VS1–VS2 diamonds are “eye-clean” — flawless to the naked eye.'],
    ['Carat', 'A measure of weight, not size. Shape and cut affect how large a diamond looks face-up.'],
  ];
  return (
    <main className="info">
      <Hero eyebrow="Diamond education" title="Choose with confidence." text="Everything you need to know about diamonds, in plain English." image={IMG.hand} />
      <section className="container">
        <h2 className="center">The 4Cs</h2>
        <div className="edu-4c">{C4.map(([t, d], i) => <div key={t}><span className="num">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
      </section>
      <section className="info-band" id="lab-vs-natural">
        <div className="container">
          <h2 className="center">Lab-created vs natural</h2>
          <table className="edu-table">
            <thead><tr><th></th><th>Lab-created</th><th>Natural</th></tr></thead>
            <tbody>
              <tr><td>Is it a real diamond?</td><td>Yes — identical chemically, physically and optically</td><td>Yes</td></tr>
              <tr><td>Origin</td><td>Grown in a controlled environment over weeks</td><td>Formed in the earth over billions of years</td></tr>
              <tr><td>Price for the same size &amp; quality</td><td>Significantly lower</td><td>Higher</td></tr>
              <tr><td>Certification</td><td>Independently graded (e.g. IGI)</td><td>Independently graded (e.g. GIA, IGI)</td></tr>
              <tr><td>Long-term value</td><td>Resale values are lower and less predictable</td><td>Generally holds value better, though not guaranteed</td></tr>
            </tbody>
          </table>
          <p className="muted small center">Which is right for you comes down to budget, size and what the stone means to you. Both are backed by our lifetime warranty.</p>
        </div>
      </section>
      <section className="container">
        <h2 className="center">Choosing a metal</h2>
        <div className="edu-4c three">
          <div><h3>Yellow gold</h3><p>Warm and classic. Flatters warmer skin tones and vintage designs.</p></div>
          <div><h3>White gold</h3><p>Bright and modern, rhodium-plated for a mirror finish. Re-plating every few years keeps it bright.</p></div>
          <div><h3>Rose gold</h3><p>Soft and romantic, made with a touch of copper. Very durable.</p></div>
        </div>
        <p className="muted center">9K, 14K and 18K describe gold purity: 9K is 37.5% gold, 14K is 58.5% and 18K is 75%. Higher karat means richer colour and a higher price.</p>
        <div className="btn-row center"><Link to="/shop/engagement" className="btn">Shop engagement rings</Link><Link to="/contact" className="btn btn-outline">Ask an expert</Link></div>
      </section>
    </main>
  );
}

/* ------------------------------ Ring size guide ------------------------------ */
// Australian (alpha) sizes with inside circumference and diameter.
const SIZES = [['H', 47.8, 15.2], ['I', 49.0, 15.6], ['J', 50.3, 16.0], ['K', 51.5, 16.4], ['L', 52.8, 16.8], ['M', 54.0, 17.2], ['N', 55.3, 17.6], ['O', 56.6, 18.0], ['P', 57.8, 18.4], ['Q', 59.1, 18.8], ['R', 60.3, 19.2], ['S', 61.6, 19.6], ['T', 62.8, 20.0]];
export function SizeGuide() {
  useTop();
  const [mm, setMm] = useState('');
  const match = mm && SIZES.reduce((a, b) => (Math.abs(b[1] - mm) < Math.abs(a[1] - mm) ? b : a));
  return (
    <main className="info">
      <Hero eyebrow="Help" title="Ring size guide" text="Australian ring sizes use letters. Here are three easy ways to find yours." />
      <section className="container size-ways">
        <div><span className="num">01</span><h3>Measure a ring that fits</h3><p>Measure the inside diameter of a ring worn on the same finger and match it to the chart below.</p></div>
        <div><span className="num">02</span><h3>Measure your finger</h3><p>Wrap a strip of paper around the base of your finger, mark where it overlaps, and measure the length in millimetres.</p></div>
        <div><span className="num">03</span><h3>Visit or ask us</h3><p>Book a showroom appointment, or <Link to="/contact" className="link">ask for a free ring sizer</Link> to be posted to you.</p></div>
      </section>
      <section className="container size-tool">
        <label>Finger circumference (mm)<input type="number" step="0.1" min="40" max="70" value={mm} onChange={(e) => setMm(e.target.value)} placeholder="e.g. 54" /></label>
        {match && <p>Your size is about <b className="size-big">{match[0]}</b> <span className="muted">({match[1]} mm)</span></p>}
      </section>
      <section className="container">
        <table className="edu-table size-table">
          <thead><tr><th>AU size</th><th>Circumference (mm)</th><th>Diameter (mm)</th></tr></thead>
          <tbody>{SIZES.map(([s, c, d]) => <tr key={s} className={match?.[0] === s ? 'hit' : ''}><td><b>{s}</b></td><td>{c}</td><td>{d}</td></tr>)}</tbody>
        </table>
        <p className="muted small center">Tips: measure at the end of the day when fingers are largest. If you’re between sizes, choose the larger. Wide bands fit more snugly — consider half a size up. One complimentary resize within 60 days.</p>
      </section>
    </main>
  );
}

/* ------------------------------ Order tracking ------------------------------ */
const STEPS = [['paid', 'Order confirmed'], ['processing', 'Being crafted'], ['shipped', 'Shipped'], ['delivered', 'Delivered']];
export function TrackOrder() {
  useTop();
  const [f, setF] = useState({ id: '', email: '' });
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  const find = async (e) => {
    e.preventDefault(); setErr(''); setO(null);
    const r = await fetch('/api/orders/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) }).catch(() => null);
    const d = await r?.json().catch(() => ({}));
    if (!r?.ok) return setErr(d?.error || 'Something went wrong. Please try again.');
    setO(d);
  };
  const at = o ? STEPS.findIndex(([k]) => k === o.status) : -1;
  return (
    <main className="info">
      <Hero eyebrow="Help" title="Track your order" text="Enter your order number and the email you used at checkout." />
      <section className="container track">
        <form className="track-form" onSubmit={find}>
          <label>Order number<input required value={f.id} onChange={(e) => setF({ ...f, id: e.target.value.toUpperCase() })} placeholder="DIA-1234" /></label>
          <label>Email<input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <button className="btn">Track order</button>
        </form>
        {err && <p className="form-err center">{err}</p>}
        {o && (
          <div className="track-card">
            <div className="track-head"><b>{o.id}</b><span className="muted">Placed {new Date(o.createdAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'long' })}</span><b>{aud(o.total)}</b></div>
            {['refunded', 'cancelled', 'pending_payment'].includes(o.status) ? <p className="muted">Status: {o.status === 'refunded' ? 'Refunded' : o.status === 'cancelled' ? 'Cancelled' : 'Awaiting payment'}</p> : (
              <ol className="track-steps">{STEPS.map(([k, l], i) => <li key={k} className={i <= at ? 'done' : ''}><span />{l}</li>)}</ol>
            )}
            {o.tracking && <p>Courier tracking number: <b>{o.tracking}</b></p>}
            <ul className="track-items">{o.items.map((l, i) => <li key={i}>{l.name}<small>{l.stone ? `${l.stone === 'lab' ? 'Lab-created' : 'Natural'} · ` : ''}{l.metal} gold · {l.purity}{l.size ? ` · Size ${l.size}` : ''}</small></li>)}</ul>
          </div>
        )}
        <p className="muted small center">Have an account? <Link to="/account" className="link">Sign in</Link> to see all your orders.</p>
      </section>
    </main>
  );
}

/* ------------------------------ Policies (drafts) ------------------------------ */
const POLICIES = {
  returns: ['30-day returns', [
    ['Our promise', 'If you change your mind, you can return eligible pieces within 30 days of delivery for a refund or exchange.'],
    ['Eligibility', 'Pieces must be unworn, in original condition, with all packaging, certificates and grading reports. Engraved, resized, custom-made and made-to-order pieces are not eligible for change-of-mind returns.'],
    ['How to return', 'Contact us with your order number. We’ll send a prepaid, insured return label. Once we’ve inspected the piece, refunds are made to the original payment method within 5–10 business days.'],
    ['Faulty items', 'This change-of-mind policy is in addition to your rights under the Australian Consumer Law. If a product is faulty, you are entitled to a repair, replacement or refund regardless of this policy.'],
  ]],
  warranty: ['Lifetime warranty', [
    ['What’s covered', 'Manufacturing defects in materials and workmanship for the life of the piece, including loose stones caused by a defect in the setting.'],
    ['What’s not covered', 'Normal wear and tear, accidental damage, loss or theft, damage from repairs by others, and white-gold re-plating (available at a reduced cost).'],
    ['Keeping your warranty', 'We recommend a complimentary check and clean every 12 months.'],
    ['Your consumer rights', 'Our goods come with guarantees that cannot be excluded under the Australian Consumer Law. This warranty is in addition to those rights.'],
  ]],
  buyback: ['Lifetime buyback & exchange', [
    ['How it works', 'Bring or send your DIAMORA piece with its proof of purchase. We provide an itemised estimate showing the gold value (by weight and purity) and the diamond value under our approved terms.'],
    ['Estimates vs final offers', 'Online and phone estimates are indicative only. Every final offer is subject to physical inspection of the piece and its grading report.'],
    ['Exchange', 'You may apply the buyback value toward a new DIAMORA piece. Rates may differ from cash buyback rates.'],
    ['Rates', 'Gold rates follow published gold benchmarks and are reviewed regularly. Diamond payout percentages are set out in the written buyback terms provided at the time of purchase.'],
  ]],
  shipping: ['Shipping & delivery', [
    ['Delivery', 'Free insured, signature-required express delivery on all orders within Australia.'],
    ['Dispatch times', 'Ready-to-ship pieces dispatch within 1–2 business days. Made-to-order pieces take 3–4 weeks to handcraft before dispatch.'],
    ['Tracking', 'You will receive a tracking number when your order ships. You can also track it on our Order tracking page.'],
  ]],
  terms: ['Terms & conditions', [
    ['About these terms', 'These terms apply to purchases from DIAMORA PTY LTD (ABN to be confirmed) through this website.'],
    ['Pricing', 'All prices are in Australian dollars and include GST. We may correct pricing errors before an order is fulfilled.'],
    ['Product information', 'We take care to describe and photograph our products accurately. Natural variations in diamonds and handmade metalwork mean each piece is unique.'],
    ['Australian Consumer Law', 'Nothing in these terms excludes, restricts or modifies any right or remedy you have under the Australian Consumer Law.'],
  ]],
  privacy: ['Privacy policy', [
    ['What we collect', 'Your name, contact details, delivery address, order history and, if you create an account, your login details. Payment card details are handled by our payment provider and never stored by us.'],
    ['How we use it', 'To process orders, provide customer service, and — only if you opt in — send you news and offers. You can unsubscribe at any time.'],
    ['Your rights', 'You may request access to or correction of your personal information. We handle personal information in line with the Privacy Act 1988 (Cth) and the Australian Privacy Principles.'],
    ['Contact', `Privacy questions can be sent to ${CONTACT.email}.`],
  ]],
};
export const POLICY_LINKS = Object.entries(POLICIES).map(([k, [t]]) => [k, t]);

export function Policy() {
  useTop();
  const { slug } = useParams();
  const p = POLICIES[slug];
  if (!p) return <main className="container shop"><h1 className="page-title">Page not found</h1><Link to="/" className="btn">Back to home</Link></main>;
  const [title, sections] = p;
  return (
    <main className="info">
      <Hero eyebrow="Policies" title={title} />
      <section className="container policy">
        <nav className="faq-nav">{POLICY_LINKS.map(([k, t]) => <Link key={k} to={`/policies/${k}`} className={k === slug ? 'on' : ''}>{t}</Link>)}</nav>
        <article>
          <p className="draft-note">Draft for client review — final wording to be approved by DIAMORA and its legal adviser.</p>
          {sections.map(([h, t]) => <div key={h}><h2>{h}</h2><p>{t}</p></div>)}
          <p className="muted small">Questions? <Link to="/contact" className="link">Contact us</Link>.</p>
        </article>
      </section>
    </main>
  );
}
