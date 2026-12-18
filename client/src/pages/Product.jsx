import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard, { aud } from '../components/ProductCard.jsx';
import { img } from '../images.js';
import { useStore } from '../store.jsx';
import { linePrice, stoneOptions, STONE_NAME, daysLeft } from '../pricing.js';
const SIZES = ['H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];
const METAL_NAME = { yellow: 'Yellow gold', white: 'White gold', rose: 'Rose gold' };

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
  const [metal, setMetal] = useState('yellow');
  const [purity, setPurity] = useState('14K');
  const [stone, setStone] = useState('lab');
  const [size, setSize] = useState('');
  const [view, setView] = useState(0);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(null);
  const { addToBag, isWished, toggleWish } = useStore();

  useEffect(() => {
    setView(0); setAdded(false);
    fetch(`/api/products/${slug}`).then((r) => r.json()).then((d) => {
      if (d.error) { setP({ missing: true }); return; }
      setP(d); setMetal(d.metal || 'yellow'); setStone(d.origin);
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
            {p.video
              ? <button className={`thumb vid has ${view === 'video' ? 'on' : ''}`} onClick={() => setView('video')} aria-label="Play product video"><img src={img(p.image, 160, 160)} alt="" /><span>▶</span></button>
              : <button className="thumb vid" disabled title="Video coming with final photography">360°</button>}
          </div>
          <div
            className={`gallery-main ${zoom ? 'zooming' : ''}`}
            onMouseMove={(e) => { if (view === 'video') return; const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
            onMouseLeave={() => setZoom(null)}
          >
            {view === 'video'
              ? <video className="pdp-video" src={p.video} poster={img(p.image, 1100, 1100)} autoPlay muted loop playsInline controls />
              : <><img src={img(p.gallery[view], 1400, 1400)} alt={p.name} style={zoom ? { transformOrigin: zoom } : undefined} /><span className="zoom-hint">Hover to zoom</span></>}
            {p.video && view !== 'video' && <button className="play-chip" onClick={(e) => { e.stopPropagation(); setView('video'); }}>▶ Watch video</button>}
            {inStock && <span className="tag">Ready to ship</span>}
          </div>
        </div>

        <div className="buy">
          <p className="eyebrow">{p.sku}</p>
          <h1 className="page-title">{p.name}</h1>
          <p className="muted">{p.carat ? `${p.carat.toFixed(2)}ct ${p.shape} ${stone === 'lab' ? 'lab-created' : 'natural'} diamond · ` : ''}{METAL_NAME[metal]}</p>
          <div className="price">{aud(price)}{promo && <s className="was">{aud(was)}</s>} <small>incl. GST</small></div>
          {promo && <p className="promo-line"><span className="sale-tag">{promo.badge || promo.name}</span>{promo.name}{left !== null && left <= 30 && ` · ends in ${left} day${left === 1 ? '' : 's'}`}</p>}
          <p className="afterpay">or 4 interest-free payments of {aud(price / 4)} with Afterpay</p>

          <div className="opt">
            <span className="opt-label">Metal · <b>{METAL_NAME[metal]}</b></span>
            <div className="swatches big">
              {['yellow', 'white', 'rose'].map((m) => (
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
              <div className="opt-row"><label className="opt-label" htmlFor="size">Australian ring size</label><a href="#" className="link small">Size guide</a></div>
              <div className="sizes">
                {SIZES.map((s) => <button key={s} className={`pill ${size === s ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}
              </div>
            </div>
          )}

          <button className="btn wide" id="buy-btn" disabled={!canBuy} onClick={() => { addToBag({ slug: p.slug, name: p.name, image: p.image, price, was, stone: p.origin === 'none' ? '' : stone, metal, purity, size: isRing ? size : '' }); setAdded(true); }}>
            {added ? '✓ Added to bag' : canBuy ? `Add to Bag — ${aud(price)}` : 'Select a ring size'}
          </button>
          <div className="buy-row">
            <button className={`btn btn-outline ${isWished(p.slug) ? 'wished' : ''}`} onClick={() => toggleWish(p)}>{isWished(p.slug) ? '♥ Saved' : '♡ Wishlist'}</button>
            <a href="/#consult" className="btn btn-outline">Book a consultation</a>
          </div>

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
              <dt>Certificate</dt><dd>{p.report}{p.origin !== 'none' && <> — <a href="#" className="link">view report</a></>}</dd>
            </dl>
          </Accordion>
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

      {related.length > 0 && (
        <section className="section-tight">
          <h2 className="section-title left">You may also love</h2>
          <div className="product-grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </main>
  );
}
