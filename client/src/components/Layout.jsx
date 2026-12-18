import { Link, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import SearchBox from './SearchBox.jsx';
import { useStore } from '../store.jsx';
import { img } from '../images.js';
import { aud } from './ProductCard.jsx';
import { ShapeIcon } from './Icons.jsx';
import { IMG } from '../images.js';

const ENG = '/shop/engagement';
const MENU = [
  {
    label: 'Engagement Rings', to: ENG,
    cols: [
      { title: 'Design Your Own', links: [['Start with a setting', ENG], ['Start with a lab-grown diamond', `${ENG}?origin=lab`], ['Start with a natural diamond', `${ENG}?origin=natural`], ['Book a design consultation', '/#consult']] },
      { title: 'Shop by Shape', shapes: true },
      { title: 'Shop by Style', links: [['Solitaire', ENG], ['Halo', ENG], ['Hidden halo', ENG], ['Trilogy', ENG], ['Cluster', ENG], ['Side accent', ENG]] },
      { title: 'Collections', links: [['Ready to ship', `${ENG}?stock=ready`], ['Bestsellers', ENG], ['Under $2,500', `${ENG}?maxPrice=2500`], ['Shop all engagement', ENG]] },
    ],
    feature: { img: IMG.hand, title: 'Ready to Ship', text: 'Real stock in Australia, dispatched in 1–2 days.', to: `${ENG}?stock=ready` },
    bestsellers: true,
  },
  {
    label: 'Wedding Rings', to: '/shop/wedding',
    cols: [
      { title: 'Women', links: [['Classic bands', '/shop/wedding'], ['Pavé & diamond bands', '/shop/wedding'], ['Eternity rings', '/shop/wedding'], ['Curved & contour', '/shop/wedding']] },
      { title: 'Men', links: [['Classic bands', '/shop/wedding'], ['Textured bands', '/shop/wedding'], ['Diamond bands', '/shop/wedding']] },
      { title: 'Help', links: [['Find a matching band', '/shop/wedding'], ['Ring size guide', '#'], ['Metal guide', '#']] },
    ],
    feature: { img: IMG.bands, title: 'Made to match', text: 'Bands designed to sit perfectly with your ring.', to: '/shop/wedding' },
  },
  {
    label: 'Diamonds', to: ENG,
    cols: [
      { title: 'Shop Diamonds', links: [['Lab-grown diamonds', `${ENG}?origin=lab`], ['Natural diamonds', `${ENG}?origin=natural`], ['Certified (IGI / GIA)', ENG]] },
      { title: 'Shop by Shape', shapes: true },
      { title: 'Diamond Education', links: [['The 4Cs explained', '#'], ['Lab-grown vs natural', '#'], ['Verify a certificate', '#']] },
    ],
    feature: { img: IMG.loose, title: 'Know your diamond', text: 'Every centre stone graded and clearly disclosed.', to: ENG },
  },
  {
    label: 'Fine Jewellery', to: '/shop/earrings',
    cols: [
      { title: 'Categories', links: [['Earrings', '/shop/earrings'], ['Necklaces & pendants', '/shop/necklaces'], ['Bracelets', '/shop/bracelets'], ['Wedding & anniversary', '/shop/wedding']] },
      { title: 'Popular', links: [['Diamond studs', '/shop/earrings'], ['Tennis bracelets', '/shop/bracelets'], ['Solitaire pendants', '/shop/necklaces']] },
    ],
    feature: { img: IMG.necklaceModel, title: 'Everyday brilliance', text: 'Fine jewellery to wear every day.', to: '/shop/necklaces' },
  },
  { label: 'Ready to Ship', to: `${ENG}?stock=ready` },
  { label: 'Design Your Own', to: '/#consult' },
  { label: 'Sale', to: '/shop/sale', accent: true },
];

const ANNOUNCE = [
  'Free insured express delivery Australia-wide',
  'Order by 20 December for delivery before Christmas',
  '30-day returns · Lifetime warranty · Lifetime buyback (subject to terms)',
  'Interest-free payments with Afterpay',
];

const SHAPE_LIST = ['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant'];

function MegaPanel({ item, onNav, best }) {
  return (
    <div className="mega">
      <div className="container mega-grid">
        <div className="mega-cols" style={{ '--n': item.cols.length }}>
          {item.cols.map((c) => (
            <div key={c.title}>
              <h5>{c.title}</h5>
              {c.shapes ? (
                <div className="mega-shapes">
                  {SHAPE_LIST.map((s) => (
                    <Link key={s} to={`${ENG}?shape=${s}`} onClick={onNav}><ShapeIcon shape={s} /> {s}</Link>
                  ))}
                </div>
              ) : (
                c.links.map(([l, to]) => <Link key={l} to={to} onClick={onNav}>{l}</Link>)
              )}
            </div>
          ))}
        </div>
        {item.bestsellers && best.length ? (
          <div className="mega-best">
            <h5>Bestsellers</h5>
            {best.slice(0, 3).map((p) => (
              <Link key={p.slug} to={`/product/${p.slug}`} onClick={onNav} className="mega-prod">
                <img src={img(p.image, 140, 140)} alt="" />
                <span><strong>{p.name}</strong><small>{p.carat.toFixed(2)}ct {p.shape}</small><b>{aud(p.price)}</b></span>
              </Link>
            ))}
            <Link to={item.feature.to} onClick={onNav} className="link">Shop ready to ship →</Link>
          </div>
        ) : (
          <Link to={item.feature.to} className="mega-feature" onClick={onNav}>
            <img src={img(item.feature.img, 520, 360)} alt="" loading="lazy" />
            <strong>{item.feature.title}</strong>
            <span>{item.feature.text}</span>
          </Link>
        )}
      </div>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [mobileSub, setMobileSub] = useState(null);
  const [hover, setHover] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [msg, setMsg] = useState(0);
  const [best, setBest] = useState([]);
  const timer = useRef(null);
  const { bagCount, wish, setBagOpen, customer } = useStore();
  const [banners, setBanners] = useState([]);
  const ANN = [...banners, ...ANNOUNCE];
  const loc = useLocation();

  useEffect(() => { fetch('/api/promotions/banner').then((r) => r.json()).then(setBanners).catch(() => {}); }, []);
  useEffect(() => { const t = setInterval(() => setMsg((m) => (m + 1) % ANN.length), 4500); return () => clearInterval(t); }, [ANN.length]);
  useEffect(() => { fetch('/api/products?category=engagement&stock=ready').then((r) => r.json()).then((d) => setBest(d.items)).catch(() => {}); }, []);
  useEffect(() => { const esc = (e) => e.key === 'Escape' && setHover(null); document.addEventListener('keydown', esc); return () => document.removeEventListener('keydown', esc); }, []);
  // hover intent: small delay so the panel doesn't flicker when the mouse passes over
  const enter = (label) => { clearTimeout(timer.current); timer.current = setTimeout(() => setHover(label), hover ? 0 : 120); };
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setHover(null), 180); };
  const section = (m) => m.to.split('?')[0] === loc.pathname && m.to !== '/#consult' && !m.to.includes('?');

  useEffect(() => { setOpen(false); setHover(null); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const close = () => { setHover(null); setOpen(false); };

  return (
    <>
      <div className="announce" aria-live="polite">
        {ANN.map((t, i) => <span key={t} className={i === msg % ANN.length ? 'on' : ''}>{t}</span>)}
      </div>
      <header className={`header ${scrolled ? 'scrolled' : ''}`} onMouseLeave={leave} onMouseEnter={() => clearTimeout(timer.current)}>
        <div className="util container hide-sm">
          <span>📍 Sydney showroom · by appointment</span>
          <div><a href="#consult">Book a consultation</a><a href="#">Order tracking</a><a href="#">Contact</a><a href="tel:1300000000">1300 000 000</a></div>
        </div>
        <div className="header-row container">
          <div className="header-left">
            <button className="icon-btn menu-toggle" aria-label="Open menu" onClick={() => setOpen(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
            <div className="hide-sm"><SearchBox /></div>
          </div>
          <Link to="/" className="logo">DIAMORA<small>FINE DIAMONDS · AUSTRALIA</small></Link>
          <div className="header-actions">
            <Link to="/account" className="icon-btn hide-sm" aria-label={customer ? `My account (${customer.name})` : 'Sign in or create account'} title={customer ? `Hi, ${customer.name.split(' ')[0]}` : 'Sign in'}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>{customer && <i className="dot-in" />}
            </Link>
            <Link to="/wishlist" className="icon-btn bag" aria-label={`Wishlist, ${wish.length} items`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill={wish.length ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" /></svg>
              {wish.length > 0 && <span className="count">{wish.length}</span>}
            </Link>
            <button className="icon-btn bag" aria-label={`Shopping bag, ${bagCount} items`} onClick={() => setBagOpen(true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
              {bagCount > 0 && <span className="count">{bagCount}</span>}
            </button>
          </div>
        </div>
        <nav className="nav hide-sm" aria-label="Main">
          <ul className="container">
            {MENU.map((m) => (
              <li key={m.label} onMouseEnter={() => enter(m.cols ? m.label : null)}>
                <Link to={m.to} className={`${m.accent ? 'accent' : ''} ${hover === m.label || section(m) ? 'on' : ''}`} onFocus={() => setHover(m.cols ? m.label : null)} aria-expanded={m.cols ? hover === m.label : undefined} aria-haspopup={m.cols ? 'true' : undefined}>{m.label}{m.cols && <i className="chev" aria-hidden="true" />}</Link>
              </li>
            ))}
          </ul>
          {MENU.filter((m) => m.cols && m.label === hover).map((m) => <MegaPanel key={m.label} item={m} onNav={close} best={best} />)}
        </nav>
      </header>

      {/* Mobile drawer */}
      <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`m-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="m-head"><span className="logo small">DIAMORA</span><button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu">✕</button></div>
        <div className="m-search"><SearchBox onDone={() => setOpen(false)} /></div>
        <ul className="m-list">
          {MENU.map((m) => (
            <li key={m.label}>
              {m.cols ? (
                <>
                  <button className="m-row" onClick={() => setMobileSub(mobileSub === m.label ? null : m.label)} aria-expanded={mobileSub === m.label}>
                    {m.label}<span>{mobileSub === m.label ? '−' : '+'}</span>
                  </button>
                  {mobileSub === m.label && (
                    <div className="m-sub">
                      {m.cols.map((c) => (
                        <div key={c.title}>
                          <h5>{c.title}</h5>
                          {c.shapes
                            ? <div className="mega-shapes">{SHAPE_LIST.map((s) => <Link key={s} to={`${ENG}?shape=${s}`}><ShapeIcon shape={s} /> {s}</Link>)}</div>
                            : c.links.map(([l, to]) => <Link key={l} to={to}>{l}</Link>)}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link className="m-row" to={m.to}>{m.label}</Link>
              )}
            </li>
          ))}
        </ul>
        <div className="m-foot"><Link to="/wishlist">♡ Wishlist ({wish.length})</Link><a href="#consult">Book a consultation</a><Link to="/account">{customer ? 'My account' : 'Sign in / Join'}</Link><a href="#">Order tracking</a><a href="tel:1300000000">Call 1300 000 000</a></div>
      </aside>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container news">
        <div>
          <h3>Join the DIAMORA list</h3>
          <p className="muted-light">New designs, diamond guides and private events. Unsubscribe anytime.</p>
        </div>
        <form className="news-form" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="Email address" aria-label="Email address" />
          <button className="btn btn-gold">Subscribe</button>
        </form>
      </div>
      <div className="container footer-grid">
        <div>
          <div className="logo light">DIAMORA</div>
          <p className="muted-light">Australian diamond jewellery, crafted with transparency and backed by a lifetime promise.</p>
          <div className="pay">VISA · Mastercard · PayPal · Apple Pay · Afterpay</div>
        </div>
        <div><h4>Shop</h4><Link to="/shop/engagement">Engagement Rings</Link><Link to="/shop/wedding">Wedding Rings</Link><Link to="/shop/earrings">Earrings</Link><Link to="/shop/necklaces">Necklaces</Link><Link to="/shop/engagement?stock=ready">Ready to Ship</Link></div>
        <div><h4>The DIAMORA Promise</h4><a href="#">Lifetime Buyback</a><a href="#">Lifetime Warranty</a><a href="#">30-Day Returns</a><a href="#">Order Tracking</a></div>
        <div><h4>Help</h4><a href="#">Diamond Education</a><a href="#">Ring Size Guide</a><a href="#">FAQs</a><a href="#">Contact Us</a><a href="#">About Us</a></div>
      </div>
      <div className="container footer-legal">
        <span>© 2026 DIAMORA PTY LTD · ABN to be confirmed · Prices in AUD incl. GST · Nothing here limits your rights under the Australian Consumer Law.</span>
        <span>Sample photography: Unsplash</span>
      </div>
    </footer>
  );
}
