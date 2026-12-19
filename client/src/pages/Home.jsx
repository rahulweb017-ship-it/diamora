import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import HeroSlider from '../components/HeroSlider.jsx';
import { ShapeIcon } from '../components/Icons.jsx';
import { IMG, img } from '../images.js';
import { FoundingBanner } from './LifetimeBuyback.jsx';

const SHAPES = ['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant'];

const CONFIDENCE = [
  ['M12 2 3 9l9 13 9-13-9-7Z M3 9h18', 'Certified diamonds', 'IGI / GIA where applicable'],
  ['M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z', 'Lifetime warranty', 'On manufacturing'],
  ['M4 12a8 8 0 1 0 3-6.2M4 4v4h4', 'Lifetime Buyback', 'For Founding Customers'],
  ['M3 7h13v10H3z M16 10h3l2 3v4h-5', 'Insured delivery', 'Free, signature required'],
  ['M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2Z', 'Australian specialists', 'Phone & video'],
];

const CATS = [['Engagement', '/shop/engagement'], ['Wedding', '/shop/wedding'], ['Earrings', '/shop/earrings'], ['Necklaces', '/shop/necklaces'], ['Bracelets', '/shop/bracelets'], ['Loose Diamonds', '/shop/engagement?origin=lab']];
const BUDGETS = [['Under $1,500', 1500], ['Under $2,500', 2500], ['Under $4,000', 4000], ['$4,000+', '']];

const CRAFT = [['Design and CAD', 'Your ring is drawn and modelled in 3D.'], ['Diamond selection', 'Each stone is chosen and checked by eye.'], ['Wax or resin model', 'A precise model of the final piece.'], ['Gold casting', 'Molten gold takes the shape of the model.'], ['Filing', 'A goldsmith refines every edge by hand.'], ['Setting', 'Diamonds are set under a microscope.'], ['Polishing and quality check', 'Polished, measured and inspected.'], ['Certification and packaging', 'Boxed with its report, insured and sent.']];
function CraftBand() {
  return (
    <section className="craft-band">
      <div className="container">
        <div className="section-head center-head"><p className="eyebrow">Our Craft</p><h2 className="section-title">From Design to Diamond</h2></div>
        <ol>{CRAFT.map(([t, d], i) => <li key={t}><span className="num">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
        <Link to="/our-craft" className="btn">Watch how we make your jewellery</Link>
      </div>
    </section>
  );
}

function Consult() {
  return (
    <section className="consult" id="consult">
      <div className="consult-img"><img src={img(IMG.couple, 1000, 800)} alt="Couple holding hands wearing rings" loading="lazy" /></div>
      <div className="consult-body">
        <p className="eyebrow">Design Your Own</p>
        <h2>Create a ring that's entirely yours</h2>
        <ol className="steps">
          <li><b>01</b><span><strong>Choose a diamond</strong>Lab Grown or Natural, certified where applicable.</span></li>
          <li><b>02</b><span><strong>Pick a setting & metal</strong>9K, 14K or 18K yellow, white or rose gold.</span></li>
          <li><b>03</b><span><strong>Approve your CAD</strong>See it before we craft it, in Australian sizing.</span></li>
        </ol>
        <Link to="/design-your-own" className="btn" style={{ marginBottom: 22 }}>Start designing →</Link>
        <p className="muted">Prefer to talk it through? <Link to="/book" className="link">Book a free video or phone consultation</Link>.</p>
      </div>
    </section>
  );
}

export default function Home() {
  const [ready, setReady] = useState([]);
  const [best, setBest] = useState([]);
  useEffect(() => {
    fetch('/api/products?stock=ready&category=engagement').then((r) => r.json()).then((d) => setReady(d.items)).catch(() => {});
    fetch('/api/products?stock=ready').then((r) => r.json()).then((d) => setBest(d.items.filter((p) => p.category !== 'engagement'))).catch(() => {});
  }, []);

  return (
    <main>
      <HeroSlider />
      <FoundingBanner />

      {/* Confidence */}
      <section className="confidence">
        <div className="container conf-grid">
          {CONFIDENCE.map(([d, t, s]) => (
            <div key={t} className="conf">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d={d} /></svg>
              <div><strong>{t}</strong><small>{s}</small></div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section container">
        <div className="section-head center-head">
          <p className="eyebrow">Explore</p>
          <h2 className="section-title">Shop by Category</h2>
        </div>
        <div className="cat-grid">
          {CATS.map(([name, to]) => (
            <Link key={name} to={to} className="cat">
              <div className="cat-img"><img src={img(IMG.cat[name], 500, 620)} alt={name} loading="lazy" /></div>
              <span>{name} <i>→</i></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Shapes */}
      <section className="section shapes-section">
        <div className="container">
          <div className="section-head center-head">
            <p className="eyebrow">Find your shape</p>
            <h2 className="section-title">Shop by Diamond Shape</h2>
          </div>
          <div className="shape-row">
            {SHAPES.map((s) => (
              <Link key={s} to={`/shop/engagement?shape=${s}`} className="shape">
                <span className="shape-circle"><ShapeIcon shape={s} size={34} /></span>
                <span>{s}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Ready to ship */}
      <section className="section container">
        <div className="section-head">
          <div>
            <p className="eyebrow">In stock in Australia</p>
            <h2 className="section-title left">Ready to Ship</h2>
          </div>
          <Link to="/shop/engagement?stock=ready" className="link">View all →</Link>
        </div>
        <div className="rail">{ready.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      {/* Editorial: lab vs natural + budget */}
      <section className="container split edit">
        <div className="edit-card">
          <img src={img(IMG.looseShapes, 900, 700)} alt="Loose diamonds" loading="lazy" />
          <div className="edit-over">
            <p className="eyebrow">Diamond Education</p>
            <h3>Lab Grown or Natural?</h3>
            <p>Both are real diamonds — chemically, physically and optically identical. We disclose origin clearly on every piece.</p>
            <Link className="btn btn-light" to="/education#lab-vs-natural">Compare the difference</Link>
          </div>
        </div>
        <div className="panel budget-panel">
          <p className="eyebrow">Shop by Budget</p>
          <h3>Beautiful at every price</h3>
          <p className="muted">All prices in AUD, including GST. Interest-free options available.</p>
          <div className="budget-grid">
            {BUDGETS.map(([label, max]) => (
              <Link key={label} to={`/shop/engagement${max ? `?maxPrice=${max}` : ''}`} className="budget">{label}<i>→</i></Link>
            ))}
          </div>
        </div>
      </section>

      {/* Gift banner */}
      <section className="gift">
        <img src={img(IMG.gift, 1800, 700)} alt="Diamond ring on red silk" loading="lazy" />
        <div className="container gift-copy">
          <p className="eyebrow">The Gift Edit</p>
          <h2>Give something brilliant this Christmas</h2>
          {new Date() < new Date(new Date().getFullYear(), 11, 21) && <p>Order by 20 December for insured express delivery before Christmas.</p>}
          <Link to="/shop/earrings" className="btn btn-light">Shop Gifts</Link>
        </div>
      </section>

      {/* Fine jewellery */}
      <section className="section container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Everyday brilliance</p>
            <h2 className="section-title left">Fine Jewellery Bestsellers</h2>
          </div>
          <Link to="/shop/earrings" className="link">Shop jewellery →</Link>
        </div>
        <div className="rail">{best.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      {/* Promise */}
      <section className="section promise">
        <div className="container">
          <div className="section-head center-head">
            <p className="eyebrow">The DIAMORA Promise</p>
            <h2 className="section-title">More than a purchase</h2>
          </div>
          <div className="promise-grid">
            <div><span className="num">01</span><h4>Lifetime Buyback & Exchange</h4><p>Founding Customers can sell back, exchange or upgrade for 60% of the original purchase price, excluding GST. Fixed for life.</p><Link to="/lifetime-buyback" className="link">How it works</Link></div>
            <div><span className="num">02</span><h4>Lifetime Warranty</h4><p>We stand behind our craftsmanship for life, in addition to your rights under the Australian Consumer Law.</p><Link to="/policies/warranty" className="link">Warranty details</Link></div>
            <div><span className="num">03</span><h4>30-Day Returns</h4><p>Changed your mind? Return eligible pieces within 30 days in original condition.</p><Link to="/policies/returns" className="link">Returns policy</Link></div>
          </div>
        </div>
      </section>

      <CraftBand />

      <Consult />

      {/* Reviews + story */}
      <section className="section container split">
        <div className="panel reviews">
          <p className="eyebrow">Customer Reviews</p>
          <div className="stars">★★★★★</div>
          <h3>Verified reviews coming soon</h3>
          <p className="muted">Genuine reviews from verified purchasers will appear here after launch, in line with ACCC guidance.</p>
        </div>
        <div className="story">
          <img src={img(IMG.bw, 900, 700)} alt="Hands wearing diamond rings" loading="lazy" />
          <div className="story-copy">
            <p className="eyebrow">Our Story</p>
            <h3>Designed in Australia</h3>
            <p>DIAMORA was founded on a simple idea: fine jewellery should be beautiful, honest and valued for life.</p>
            <Link to="/about" className="link light">About DIAMORA</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
