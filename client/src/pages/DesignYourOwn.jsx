import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ENG_STYLES } from '../components/Layout.jsx';
import { ShapeIcon, StyleIcon } from '../components/Icons.jsx';
import { aud } from '../components/ProductCard.jsx';
import RingPreview from '../components/RingPreview.jsx';
import { IMG, img } from '../images.js';

// Design Your Own: four steps (setting, diamond, metal, review). The price is an
// estimate; a jeweller confirms the final quote before anything is made.
const SETTINGS = ENG_STYLES.filter(([k]) => k !== 'mens');
const SETTING_FEE = { solitaire: 900, 'hidden-halo': 1150, halo: 1290, 'side-accent': 1250, trilogy: 1490, cluster: 1390, unique: 1350, 'toi-et-moi': 1590, 'bridal-set': 1890, gemstone: 1190 };
const SHAPES = ['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant'];
const METALS = [['yellow', 'Yellow gold', 'y'], ['white', 'White gold', 'w'], ['rose', 'Rose gold', 'r'], ['mixed', 'Mixed metal', 'm']];
const PURITY = [['9K', -300], ['14K', 0], ['18K', 450]];
const STEPS = ['Setting', 'Diamond', 'Metal', 'Review'];

const stonePrice = (ct, origin) => Math.round((origin === 'natural' ? 3900 : 1150) * Math.pow(ct, origin === 'natural' ? 1.75 : 1.3) / 10) * 10;

export default function DesignYourOwn() {
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  const [d, setD] = useState({
    setting: params.get('style') || 'solitaire', shape: params.get('shape') || 'oval',
    origin: params.get('origin') || 'lab', carat: 1.0, metal: 'yellow', purity: '14K',
  });
  const set = (k) => (v) => setD((x) => ({ ...x, [k]: v }));
  const [rings, setRings] = useState([]);
  const [view, setView] = useState('photo');
  useEffect(() => { fetch('/api/products?category=engagement').then((r) => r.json()).then((x) => setRings(x.items)).catch(() => {}); }, []);
  // Closest real ring in the collection: setting counts most, then shape, then metal.
  const match = useMemo(() => {
    const key = (s) => String(s || '').toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-');
    const score = (p) => (key(p.style) === d.setting ? 4 : 0) + (p.shape === d.shape ? 2 : 0) + (p.metal === d.metal ? 1 : 0);
    return [...rings].sort((a, b) => score(b) - score(a))[0];
  }, [rings, d.setting, d.shape, d.metal]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = document.querySelector('.dyo-steps');
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  }, [step]);

  const est = useMemo(() => {
    const parts = [
      ['Setting', SETTING_FEE[d.setting] || 1000],
      [`${d.carat.toFixed(2)}ct ${d.origin === 'lab' ? 'lab grown' : 'natural'} diamond`, stonePrice(d.carat, d.origin)],
      [`${d.purity} gold`, PURITY.find(([p]) => p === d.purity)[1]],
    ];
    return { parts, total: parts.reduce((s, [, v]) => s + v, 0) };
  }, [d]);

  const settingName = SETTINGS.find(([k]) => k === d.setting)?.[1];
  const metalName = METALS.find(([k]) => k === d.metal)?.[1];
  const spec = `${settingName} setting · ${d.carat.toFixed(2)}ct ${d.shape} ${d.origin === 'lab' ? 'lab grown' : 'natural'} diamond · ${d.purity} ${metalName}`;

  return (
    <main className="dyo">
      <section className="dyo-hero">
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / Design Your Own</nav>
          <h1>Design Your Own Ring</h1>
          <p>Choose a setting, a diamond and your metal. A DIAMORA jeweller will confirm every detail and your final price before we make it.</p>
        </div>
      </section>

      <div className="container dyo-steps" role="tablist">
        {STEPS.map((s, i) => (
          <button key={s} role="tab" aria-selected={step === i} className={`${step === i ? 'on' : ''} ${i < step ? 'done' : ''}`} onClick={() => setStep(i)}>
            <i>{i < step ? '✓' : i + 1}</i><span><small>Step {i + 1}</small>{s}</span>
          </button>
        ))}
      </div>

      <div className="container dyo-body">
        <section className="dyo-main">
          {step === 0 && (
            <>
              <h2>Choose your setting</h2>
              <div className="dyo-grid">
                {SETTINGS.map(([k, l, sub]) => (
                  <button key={k} className={`dyo-card ${d.setting === k ? 'on' : ''}`} onClick={() => set('setting')(k)}>
                    <span className="dyo-ico"><StyleIcon style={k} size={54} /></span>
                    <b>{l}</b><small>{sub}</small><em>from {aud(SETTING_FEE[k])}</em>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h2>Choose your diamond</h2>
              <h3>Shape</h3>
              <div className="dyo-shapes">
                {SHAPES.map((sh) => (
                  <button key={sh} className={d.shape === sh ? 'on' : ''} onClick={() => set('shape')(sh)}>
                    <ShapeIcon shape={sh} size={44} /><span>{sh}</span>
                  </button>
                ))}
              </div>
              <h3>Stone</h3>
              <div className="dyo-two">
                {[['lab', 'Lab Grown', 'Identical sparkle, grown in a lab'], ['natural', 'Natural', 'Formed in the earth over billions of years']].map(([k, l, sub]) => (
                  <button key={k} className={`dyo-opt ${d.origin === k ? 'on' : ''}`} onClick={() => set('origin')(k)}>
                    <i className={`gem ${k}`} /><span><b>{l}</b><small>{sub}</small></span><em>{aud(stonePrice(d.carat, k))}</em>
                  </button>
                ))}
              </div>
              <h3>Carat <b className="dyo-val">{d.carat.toFixed(2)}ct</b></h3>
              <input className="dyo-range" type="range" min="0.5" max="3" step="0.1" value={d.carat} onChange={(e) => set('carat')(Number(e.target.value))} aria-label="Carat weight" />
              <div className="dyo-ticks"><span>0.5ct</span><span>1ct</span><span>1.5ct</span><span>2ct</span><span>2.5ct</span><span>3ct</span></div>
              <p className="muted small">Every centre diamond comes with an IGI or GIA certificate. <Link to="/guides/engagement-rings/lab-grown-vs-natural-diamonds" className="link">Lab grown vs natural →</Link></p>
            </>
          )}

          {step === 2 && (
            <>
              <h2>Choose your metal</h2>
              <h3>Colour</h3>
              <div className="dyo-metals">
                {METALS.map(([k, l, c]) => (
                  <button key={k} className={d.metal === k ? 'on' : ''} onClick={() => set('metal')(k)}>
                    <i className={`sw ${c}`} /><span>{l}</span>
                  </button>
                ))}
              </div>
              <h3>Gold purity</h3>
              <div className="dyo-two three">
                {PURITY.map(([p, add]) => (
                  <button key={p} className={`dyo-opt ${d.purity === p ? 'on' : ''}`} onClick={() => set('purity')(p)}>
                    <span><b>{p} gold</b><small>{p === '9K' ? 'Durable and affordable' : p === '14K' ? 'Our most popular' : 'Richest colour'}</small></span>
                    <em>{add === 0 ? 'Included' : add > 0 ? `+${aud(add)}` : `−${aud(-add)}`}</em>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 3 && <Review spec={spec} est={est} />}

          <div className="dyo-nav">
            {step > 0 ? <button className="btn ghost" onClick={() => setStep(step - 1)}>← Back</button> : <span />}
            {step < 3 && <button className="btn" onClick={() => setStep(step + 1)}>Next: {STEPS[step + 1]} →</button>}
          </div>
        </section>

        <aside className="dyo-summary">
          <div className="dyo-views" role="tablist">
            <button role="tab" aria-selected={view === 'photo'} className={view === 'photo' ? 'on' : ''} onClick={() => setView('photo')}>Photo</button>
            <button role="tab" aria-selected={view === 'sketch'} className={view === 'sketch' ? 'on' : ''} onClick={() => setView('sketch')}>Your sketch</button>
          </div>
          {view === 'photo' && match ? (
            <Link to={`/product/${match.slug}`} className="dyo-photo" title={`See ${match.name}`}>
              <img key={match.image} src={img(match.image, 640, 640)} alt={match.name} />
              <span className="dyo-chip">{d.carat.toFixed(2)}ct · {d.purity} {metalName}</span>
              <small className="dyo-photo-cap">Closest in our collection: <b>{match.name}</b> →</small>
            </Link>
          ) : (
            <div className="dyo-preview">
              <RingPreview {...d} />
              <span className="dyo-chip">{d.carat.toFixed(2)}ct · {d.purity} {metalName}</span>
              <small className="dyo-note">Illustration only</small>
            </div>
          )}
          <h4>Your ring</h4>
          <ul>
            <li><span>Setting</span><b>{settingName}</b><button onClick={() => setStep(0)}>Edit</button></li>
            <li><span>Diamond</span><b style={{ textTransform: 'capitalize' }}>{d.carat.toFixed(2)}ct {d.shape}, {d.origin === 'lab' ? 'lab grown' : 'natural'}</b><button onClick={() => setStep(1)}>Edit</button></li>
            <li><span>Metal</span><b>{d.purity} {metalName}</b><button onClick={() => setStep(2)}>Edit</button></li>
          </ul>
          <div className="dyo-total"><span>Estimated price</span><b>{aud(est.total)}</b></div>
          <small className="muted">Inc. GST. Your final price is confirmed by our jewellers before anything is made.</small>
          {step < 3 && <button className="btn wide" onClick={() => setStep(3)}>Review my design</button>}
        </aside>
      </div>

      <div className="dyo-mbar">
        {match && <img src={img(match.image, 120, 120)} alt="" />}
        <span><small>{settingName} · {d.carat.toFixed(2)}ct {d.shape}</small><b>{aud(est.total)}</b></span>
        {step < 3
          ? <button className="btn" onClick={() => setStep(step + 1)}>Next: {STEPS[step + 1]}</button>
          : <button className="btn ghost" onClick={() => document.querySelector('.dyo-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Send design</button>}
      </div>

      <section className="dyo-how container">
        {[['01', 'Design', 'Build your ring here, or start from a sketch or photo.'], ['02', 'Confirm', 'A jeweller reviews your design by video or email and confirms your final price.'], ['03', 'Crafted', 'Your ring is handcrafted, certified and insured.'], ['04', 'Delivered', 'Free insured delivery Australia-wide. Custom pieces can’t be returned for a change of mind, so we confirm every detail with you first.']].map(([n, t, p]) => (
          <div key={n}><span className="num">{n}</span><h3>{t}</h3><p>{p}</p></div>
        ))}
      </section>
    </main>
  );
}

function Review({ spec, est }) {
  const [state, setState] = useState('idle');
  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    const f = Object.fromEntries(new FormData(e.target));
    const message = `Design Your Own request: ${spec}. Estimate ${aud(est.total)}.${f.notes ? ` Notes: ${f.notes}` : ''}`;
    const r = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name, email: f.email, phone: f.phone, message, type: 'custom-design' }) }).catch(() => null);
    setState(r && r.ok ? 'done' : 'error');
  };
  if (state === 'done') {
    return (
      <div className="dyo-done">
        <img src={img(IMG.loose, 600, 300)} alt="" />
        <h2>Thank you, your design is with us.</h2>
        <p>A DIAMORA jeweller will email you within one business day to confirm the details and your final price.</p>
        <Link to="/shop/engagement" className="btn ghost">Keep browsing</Link>
      </div>
    );
  }
  return (
    <>
      <h2>Review your design</h2>
      <div className="dyo-spec">
        {est.parts.map(([l, v]) => <div key={l}><span>{l}</span><b>{v === 0 ? 'Included' : v < 0 ? `−${aud(-v)}` : aud(v)}</b></div>)}
        <div className="tot"><span>Estimated total</span><b>{aud(est.total)}</b></div>
      </div>
      <p className="muted small">{spec}</p>
      <form className="dyo-form" onSubmit={submit}>
        <h3>Send your design to a jeweller</h3>
        <div className="row2">
          <input name="name" required placeholder="Your name" aria-label="Your name" autoComplete="name" />
          <input name="email" type="email" required placeholder="Email" aria-label="Email" autoComplete="email" />
        </div>
        <input name="phone" placeholder="Phone (optional)" aria-label="Phone" autoComplete="tel" />
        <textarea name="notes" rows="3" placeholder="Anything else? Engraving, ring size, a date you need it by…" aria-label="Notes" />
        <button className="btn wide" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Request my design — free, no obligation'}</button>
        {state === 'error' && <small className="err">Something went wrong. Please try again.</small>}
        <small className="muted">Prefer to talk it through? <Link to="/book?topic=Custom design" className="link">Book a consultation</Link>.</small>
      </form>
    </>
  );
}
