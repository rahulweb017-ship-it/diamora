import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard, { aud } from '../components/ProductCard.jsx';
import { img } from '../images.js';
import { useStore } from '../store.jsx';
import { linePrice, stoneOptions, STONE_NAME, daysLeft } from '../pricing.js';
// Ring size chart: [AU/NZ letter, inner diameter mm, circumference mm, US/Canada]
const SIZE_CHART = [
  ['F', 14.1, 44.2, '3'], ['G', 14.5, 45.5, '3½'], ['H', 14.9, 46.7, '4'], ['I', 15.3, 48.0, '4½'], ['J', 15.5, 48.7, '4¾'],
  ['K', 15.9, 49.9, '5¼'], ['L', 16.3, 51.2, '5¾'], ['M', 16.7, 52.5, '6¼'], ['N', 17.1, 53.8, '6¾'], ['O', 17.5, 55.0, '7¼'],
  ['P', 17.9, 56.3, '7¾'], ['Q', 18.3, 57.6, '8¼'], ['R', 18.7, 58.9, '8¾'], ['S', 19.2, 60.1, '9¼'], ['T', 19.6, 61.4, '9¾'],
  ['U', 20.0, 62.7, '10¼'], ['V', 20.4, 64.0, '10¾'],
];
const SIZES = SIZE_CHART.map(([s]) => s);

function SizeGuide({ size, onPick, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="sg-wrap" onClick={onClose}>
      <aside className="sg" role="dialog" aria-label="Size guide" onClick={(e) => e.stopPropagation()}>
        <button className="sg-x" onClick={onClose} aria-label="Close size guide">✕</button>
        <h2>Size Guide</h2>
        <p className="muted small">Tap a size to select it. Measure the inside of a ring that fits, or the circumference of your finger.</p>
        <table className="sg-table">
          <thead><tr><th>Diameter (mm)</th><th>Circumference (mm)</th><th>Australia &amp; NZ</th><th>USA &amp; Canada</th></tr></thead>
          <tbody>
            {SIZE_CHART.map(([au, d, c, us]) => (
              <tr key={au} className={size === au ? 'on' : ''} onClick={() => { onPick(au); onClose(); }}>
                <td>{d.toFixed(1)}</td><td>{c.toFixed(1)}</td><td><b>{au}</b></td><td>{us}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="sg-help">
          <b>Not sure of your size?</b>
          <p>We’ll post you a free ring sizer, and one resize within 60 days is free (subject to terms).</p>
          <Link to="/ring-size-guide" className="link small" onClick={onClose}>How to measure at home →</Link>
        </div>
      </aside>
    </div>
  );
}
const METAL_NAME = { yellow: 'Yellow gold', white: 'White gold', rose: 'Rose gold', mixed: 'Mixed metal (two-tone)' };

// Delivery estimate: business days only (weekends skipped).
function addBusinessDays(from, n) {
  const d = new Date(from);
  while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; }
  return d;
}
const fmtDay = (d) => d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
function DeliveryEstimate({ ready }) {
  const now = new Date();
  const [a, b] = ready ? [3, 5] : [17, 22]; // dispatch + insured express delivery
  return (
    <p className="eta">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></svg>
      <span>Order today, estimated delivery <b>{fmtDay(addBusinessDays(now, a))} – {fmtDay(addBusinessDays(now, b))}</b>{ready ? '' : ' (made to order)'}</span>
    </p>
  );
}

// Diamond size on a hand: a round diamond's face-up width grows with the cube root of its weight (1ct ≈ 6.5 mm).
const mmFor = (ct) => 6.5 * Math.cbrt(ct);
function SizeOnHand({ carat, shape }) {
  const [ct, setCt] = useState(carat || 1);
  const scale = 7.2; // px per mm: a ring finger is about 17 mm wide → ~122 px
  const r = (mmFor(ct) * scale) / 2;
  const long = ['oval', 'pear', 'marquise', 'emerald', 'radiant', 'elongated-cushion'].includes(shape);
  return (
    <div className="soh">
      <svg viewBox="0 0 300 260" role="img" aria-label={`${ct.toFixed(2)} carat diamond shown on a ring finger`}>
        <defs>
          <linearGradient id="skin" x1="0" x2="1"><stop offset="0" stopColor="#e9c6ad" /><stop offset=".5" stopColor="#f3d6c1" /><stop offset="1" stopColor="#dfb79c" /></linearGradient>
          <radialGradient id="dia"><stop offset="0" stopColor="#fff" /><stop offset=".7" stopColor="#e7edf3" /><stop offset="1" stopColor="#b9c4cf" /></radialGradient>
        </defs>
        <rect x="89" y="-40" width="122" height="330" rx="60" fill="url(#skin)" />
        <path d="M120 230q30 10 60 0" stroke="#d2a98d" strokeWidth="1.5" fill="none" />
        <rect x="86" y="132" width="128" height="16" rx="4" fill="#d8b878" />
        {long
          ? <ellipse cx="150" cy="140" rx={r * 0.8} ry={r * 1.25} fill="url(#dia)" stroke="#9aa6b2" strokeWidth="1" />
          : <circle cx="150" cy="140" r={r} fill="url(#dia)" stroke="#9aa6b2" strokeWidth="1" />}
        <circle cx={150 - r * 0.3} cy={140 - r * 0.35} r={Math.max(2, r * 0.18)} fill="#fff" opacity=".9" />
      </svg>
      <div className="soh-ctl">
        <div className="soh-val"><b>{ct.toFixed(2)}ct</b><span>≈ {mmFor(ct).toFixed(1)} mm across</span></div>
        <input type="range" min="0.3" max="3" step="0.05" value={ct} onChange={(e) => setCt(Number(e.target.value))} aria-label="Carat weight" />
        <div className="soh-marks">{[0.5, 1, 1.5, 2, 3].map((v) => <button key={v} type="button" className={Math.abs(ct - v) < 0.01 ? 'on' : ''} onClick={() => setCt(v)}>{v}ct</button>)}</div>
        {carat > 0 && Math.abs(ct - carat) > 0.01 && <button type="button" className="soh-reset" onClick={() => setCt(carat)}>Back to this ring ({carat.toFixed(2)}ct)</button>}
        <p className="muted small">Shown on an average ring finger (size N). Approximate, for guidance only.</p>
      </div>
    </div>
  );
}

// Recently viewed: kept in this browser only.
const RECENT_KEY = 'diamora-recent';
const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; } };
function rememberViewed(p) {
  const { gallery, description, video, videos, ...card } = p;
  const list = [card, ...readRecent().filter((x) => x.slug !== p.slug)].slice(0, 9);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch {}
}
const LOOK = { engagement: ['wedding', 'Pair it with a band'], wedding: ['engagement', 'Pair it with an engagement ring'], earrings: ['necklaces', 'Complete the set'], necklaces: ['earrings', 'Complete the set'], bracelets: ['earrings', 'Complete the set'] };

function Accordion({ title, children, open = false }) {
  return (
    <details className="acc" open={open}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  );
}

export default function Product() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [related, setRelated] = useState([]);
  const [look, setLook] = useState([]);
  const [recent, setRecent] = useState([]);
  const [metal, setMetal] = useState('yellow');
  const [purity, setPurity] = useState('14K');
  const [stone, setStone] = useState('lab');
  const [size, setSize] = useState('');
  const [guide, setGuide] = useState(false);
  const [view, setView] = useState(0);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(null);
  const { addToBag, isWished, toggleWish } = useStore();

  useEffect(() => {
    setView(0); setAdded(false);
    fetch(`/api/products/${slug}`).then((r) => r.json()).then((d) => {
      if (d.error) { setP({ missing: true }); return; }
      setP(d); setMetal(d.metal || 'yellow'); setStone(d.origin);
      setRecent(readRecent().filter((x) => x.slug !== d.slug).slice(0, 4)); rememberViewed(d);
      const lk = LOOK[d.category];
      if (lk) fetch(`/api/products?category=${lk[0]}`).then((r) => r.json()).then((x) => {
        const items = x.items || [];
        setLook([...items.filter((i) => i.metal === d.metal), ...items.filter((i) => i.metal !== d.metal)].slice(0, 4));
      }); else setLook([]);
      fetch(`/api/products?category=${d.category}`).then((r) => r.json()).then((x) => setRelated(x.items.filter((i) => i.slug !== slug).slice(0, 4)));
    }).catch(() => {});
  }, [slug]);

  if (!p) return <main className="container shop"><p className="muted">Loading…</p></main>;
  if (p.missing) return <main className="container shop"><h1 className="page-title">Piece not found</h1><p className="muted">This piece may have sold or moved.</p><Link to="/shop/engagement" className="btn">Browse engagement rings</Link></main>;
  const stones = stoneOptions(p);
  const { price, was, promo } = linePrice(p, stone, purity);
  const left = promo && daysLeft(promo.end);
  // Physical stock is the default stone; the other stone is made to order.
  const inStock = p.stock === 'ready' && (p.origin === 'none' || stone === p.origin);
  const dispatch = inStock ? p.dispatch : 'Made to order: 3–4 weeks';
  const isRing = ['engagement', 'wedding'].includes(p.category);
  const canBuy = !isRing || size;

  const videos = (p.videos || [p.video]).filter(Boolean);
  const playing = typeof view === 'string' ? videos[Number(view.slice(1))] : null;

  return (
    <main className="container shop">
      <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link to={`/shop/${p.category}`}>{p.category[0].toUpperCase() + p.category.slice(1)}</Link> / {p.name}</nav>
      <div className="pdp">
        <div className="gallery">
          <div className="thumbs-v">
            {p.gallery.map((g, i) => (
              <button key={g} className={`thumb ${view === i ? 'on' : ''}`} onClick={() => setView(i)} aria-label={`View image ${i + 1}`}>
                <img src={img(g, 160, 160)} alt="" />
              </button>
            ))}
            {videos.length > 0
              ? videos.map((v, i) => <button key={v} className={`thumb vid has ${view === `v${i}` ? 'on' : ''}`} onClick={() => setView(`v${i}`)} aria-label={videos.length > 1 ? `Play product video ${i + 1}` : 'Play product video'}><img src={img(p.image, 160, 160)} alt="" /><span>▶{videos.length > 1 && <small>{i + 1}</small>}</span></button>)
              : <button className="thumb vid" disabled title="Video coming with final photography">360°</button>}
          </div>
          <div
            className={`gallery-main ${zoom ? 'zooming' : ''}`}
            onMouseMove={(e) => { if (playing) return; const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
            onMouseLeave={() => setZoom(null)}
          >
            {playing
              ? <video key={playing} className="pdp-video" src={playing} poster={img(p.image, 1100, 1100)} autoPlay muted loop playsInline controls />
              : <><img src={img(p.gallery[view], 1400, 1400)} alt={p.name} style={zoom ? { transformOrigin: zoom } : undefined} /><span className="zoom-hint">Hover to zoom</span></>}
            {videos.length > 0 && !playing && <button className="play-chip" onClick={(e) => { e.stopPropagation(); setView('v0'); }}>▶ {videos.length > 1 ? `Watch videos (${videos.length})` : 'Watch video'}</button>}
            {inStock && <span className="tag">Ready to ship</span>}
          </div>
        </div>

        <div className="buy">
          <p className="eyebrow">{p.sku}</p>
          <h1 className="page-title">{p.name}</h1>
          <p className="muted">{p.carat ? `${p.carat.toFixed(2)}ct ${p.shape} ${stone === 'lab' ? 'lab grown' : 'natural'} diamond · ` : ''}{METAL_NAME[metal]}</p>
          <div className="price">{aud(price)}{promo && <s className="was">{aud(was)}</s>} <small>incl. GST</small></div>
          {promo && <p className="promo-line"><span className="sale-tag">{promo.badge || promo.name}</span>{promo.name}{left !== null && left <= 30 && ` · ends in ${left} day${left === 1 ? '' : 's'}`}</p>}
          <p className="afterpay">or 4 interest-free payments of {aud(price / 4)} with Afterpay</p>

          <div className="opt">
            <span className="opt-label">Metal · <b>{METAL_NAME[metal]}</b></span>
            <div className="swatches big">
              {(p.metals || ['yellow', 'white', 'rose']).map((m) => (
                <button key={m} aria-label={METAL_NAME[m]} className={`sw ${m[0]} ${metal === m ? 'on' : ''}`} onClick={() => setMetal(m)} />
              ))}
            </div>
          </div>
          {stones.length > 1 && (
            <div className="opt">
              <span className="opt-label">Stone type · <b>{STONE_NAME[stone]} diamond</b></span>
              <div className="stone-opts">
                {stones.map((st) => {
                  const lp = linePrice(p, st, purity);
                  return (
                    <button key={st} className={`stone-opt ${stone === st ? 'on' : ''}`} onClick={() => setStone(st)} aria-pressed={stone === st}>
                      <b>{STONE_NAME[st]}</b>
                      <small>{st === 'lab' ? 'Identical sparkle, grown in a lab' : 'Formed in the earth over billions of years'}</small>
                      <span>{aud(lp.price)}</span>
                    </button>
                  );
                })}
              </div>
              <p className="muted small">Both are real diamonds with the same certification.</p>
            </div>
          )}
          <div className="opt">
            <span className="opt-label">Gold purity</span>
            <div className="pills">
              {p.purity.map((k) => <button key={k} className={`pill ${purity === k ? 'on' : ''}`} onClick={() => setPurity(k)}>{k}</button>)}
            </div>
          </div>
          {isRing && (
            <div className="opt">
              <div className="opt-row"><label className="opt-label" htmlFor="size">Size: <b>{size || 'Select'}</b>{size && <span className="muted"> · US {SIZE_CHART.find(([a]) => a === size)[3]}</span>}</label><button type="button" className="link small sg-open" onClick={() => setGuide(true)}>📏 Size guide</button></div>
              <div className="sizes">
                <select id="size" className="size-select" value={size} onChange={(e) => setSize(e.target.value)}>
                  <option value="">Select your size (Australian)</option>
                  {SIZE_CHART.map(([au, , c, us]) => <option key={au} value={au}>{au}  —  US {us}  ·  {c.toFixed(1)} mm</option>)}
                </select>
              </div>
              {guide && <SizeGuide size={size} onPick={setSize} onClose={() => setGuide(false)} />}
            </div>
          )}

          <button className="btn wide" id="buy-btn" disabled={!canBuy} onClick={() => { addToBag({ slug: p.slug, name: p.name, image: p.image, price, was, stone: p.origin === 'none' ? '' : stone, metal, purity, size: isRing ? size : '' }); setAdded(true); }}>
            {added ? '✓ Added to bag' : canBuy ? `Add to Bag — ${aud(price)}` : 'Select a ring size'}
          </button>
          <div className="buy-row">
            <button className={`btn btn-outline ${isWished(p.slug) ? 'wished' : ''}`} onClick={() => toggleWish(p)}>{isWished(p.slug) ? '♥ Saved' : '♡ Wishlist'}</button>
            <a href="/#consult" className="btn btn-outline">Book a consultation</a>
          </div>

          <DeliveryEstimate ready={p.stock === 'ready'} />

          <ul className="perks">
            <li>🚚 <span><b>{dispatch}</b> Free insured, signature-required delivery</span></li>
            <li>↺ <span><b>30-day returns</b> Plus lifetime buyback (subject to terms)</span></li>
            <li>🎁 <span><b>Complimentary gift packaging</b> Presented in a DIAMORA ring box</span></li>
          </ul>

          <Accordion title="Details & specifications" open>
            <dl className="specs">
              {p.carat > 0 && <><dt>Diamond</dt><dd>{p.carat.toFixed(2)}ct {p.shape}, {p.colour} colour, {p.clarity} clarity</dd></>}
              <dt>Stone type</dt><dd>{p.origin === 'none' ? 'Solid gold' : `${STONE_NAME[stone]} diamond`}</dd>
              <dt>Style</dt><dd>{p.style}</dd>
              <dt>Certificate</dt><dd>{p.report}</dd>
            </dl>
          </Accordion>
          {p.carat > 0 && ['engagement', 'wedding'].includes(p.category) && <Accordion title="See the diamond size on a hand"><SizeOnHand key={p.slug} carat={p.carat} shape={p.shape} /></Accordion>}
          <Accordion title="Delivery & returns"><p>Free insured express delivery Australia-wide. 30-day change-of-mind returns on eligible items. Your Australian Consumer Law rights are not affected.</p></Accordion>
          <Accordion title="Lifetime buyback & exchange"><p>Get an itemised estimate based on gold weight, purity and approved diamond terms. Estimates are subject to inspection.</p></Accordion>
          <Accordion title="Care guide"><p>Clean gently with warm soapy water and a soft brush. Store separately to avoid scratches. Free annual clean & check.</p></Accordion>
          <p className="muted small">Illustrative sample. Specifications, price and photography to be verified before publishing.</p>
        </div>
      </div>

      <div className="sticky-buy">
        <div><strong>{p.name}</strong><span>{aud(price)}</span></div>
        <button className="btn" onClick={() => (canBuy ? addToBag({ slug: p.slug, name: p.name, image: p.image, price, was, stone: p.origin === 'none' ? '' : stone, metal, purity, size: isRing ? size : '' }) : document.querySelector('.sizes')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))}>
          {canBuy ? 'Add to Bag' : 'Choose size'}
        </button>
      </div>

      {look.length > 0 && (
        <section className="section-tight">
          <h2 className="section-title left">{LOOK[p.category][1]}</h2>
          <div className="product-grid">{look.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section-tight">
          <h2 className="section-title left">You may also love</h2>
          <div className="product-grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="section-tight">
          <h2 className="section-title left">Recently viewed</h2>
          <div className="product-grid">{recent.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
        </section>
      )}
    </main>
  );
}
