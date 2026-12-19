import { Link, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import SearchBox from './SearchBox.jsx';
import { useStore } from '../store.jsx';
import { img } from '../images.js';
import { aud } from './ProductCard.jsx';
import { ShapeIcon, StyleIcon } from './Icons.jsx';
import { IMG } from '../images.js';
import { paymentNames, telOf, useStoreInfo } from '../storeInfo.js';

const ENG = '/shop/engagement';
export const ENG_STYLES = [['solitaire', 'Solitaire', 'Timeless single stone'], ['halo', 'Halo', 'A frame of light'], ['hidden-halo', 'Hidden halo', 'A secret sparkle'], ['side-accent', 'Side Accent', 'Diamonds down the band'], ['trilogy', 'Trilogy', 'Past, present, future'], ['cluster', 'Cluster', 'Petals of brilliance'], ['unique', 'Unique', 'One-of-a-kind designs'], ['toi-et-moi', 'Toi et Moi', 'Two stones, one story'], ['bridal-set', 'Bridal Set', 'Ring and band, matched'], ['mens', 'Men’s', 'Bold, modern bands'], ['gemstone', 'Gemstone', 'A splash of colour']];
const ENG_METALS = [['yellow', 'Yellow gold'], ['white', 'White gold'], ['rose', 'Rose gold'], ['mixed', 'Mixed metal']];
const WED = '/shop/wedding';
const DIA = '/shop/diamonds';
const WED_WOMEN = [['classic', 'Classic', 'Polished and timeless'], ['pave', 'Pavé', 'Sparkle across the top'], ['eternity', 'Eternity', 'Diamonds all the way round'], ['curved', 'Curved', 'Hugs your engagement ring']];
const WED_MEN = [['mens-classic', 'Classic', 'Comfort-fit court band'], ['mens-textured', 'Textured', 'Brushed and hammered'], ['mens-diamond', 'Diamond', 'A flush-set diamond']];
const FJ_CATS = [['Earrings', '/shop/earrings', [['Studs', 'studs'], ['Drops', 'drops'], ['Hoops', 'hoops']]], ['Necklaces', '/shop/necklaces', [['Pendants', 'pendant'], ['Bar necklaces', 'bar']]], ['Bracelets', '/shop/bracelets', [['Tennis bracelets', 'tennis']]]];
export const ENG_PRICES = [['0-2500', 'Under $2,500'], ['2500-3500', '$2,500 – $3,500'], ['3500-5000', '$3,500 – $5,000'], ['5000-', '$5,000 +']];
const MENU = [
  {
    label: 'Engagement Rings', to: ENG,
    rich: true,
    // `cols` is also used by the mobile menu
    cols: [
      { title: 'Style', links: ENG_STYLES.map(([k, l]) => [l, `${ENG}?style=${k}`]) },
      { title: 'Stone', links: [['Lab Grown Diamonds', `${ENG}?origin=lab`], ['Natural Diamonds', `${ENG}?origin=natural`]] },
      { title: 'Shape', shapes: true },
    ],
    feature: { img: IMG.hand, title: 'Ready to Ship', text: 'Real stock in Australia, dispatched in 1–2 days.', to: `${ENG}?stock=ready` },
  },
  {
    label: 'Wedding Rings', to: '/shop/wedding', rich: 'wedding',
    cols: [
      { title: 'Women', links: WED_WOMEN.map(([k, l]) => [l, `${WED}?style=${k}`]) },
      { title: 'Men', links: WED_MEN.map(([k, l]) => [l, `${WED}?style=${k}`]) },
      { title: 'Help', links: [['Wedding Ring Guidance', '/guides/wedding-rings'], ['Find a matching band', '/guides/wedding-rings/matching-band-to-engagement-ring'], ['Ring size guide', '/ring-size-guide'], ['Metal guide', '/guides/wedding-rings/gold-for-wedding-bands']] },
    ],
    feature: { img: IMG.bands, title: 'Wedding Ring Guidance', text: 'Styles, widths, matching and fit — explained.', to: '/guides/wedding-rings' },
  },
  {
    label: 'Diamonds', to: DIA, rich: 'diamonds',
    cols: [
      { title: 'Shop Diamonds', links: [['Lab Grown Diamonds', `${ENG}?origin=lab`], ['Natural Diamonds', `${ENG}?origin=natural`], ['Certified (IGI / GIA)', `${ENG}?certified=1`]] },
      { title: 'Shop by Shape', shapes: true },
      { title: 'Diamond Education', links: [['The 4Cs explained', '/education'], ['Lab Grown vs Natural', '/education#lab-vs-natural'], ['Diamond FAQs', '/faq']] },
    ],
    feature: { img: IMG.loose, title: 'Know your diamond', text: 'Every centre stone graded and clearly disclosed.', to: ENG },
  },
  {
    label: 'Fine Jewellery', to: '/shop/earrings', rich: 'jewellery',
    cols: [
      { title: 'Categories', links: [['Earrings', '/shop/earrings'], ['Necklaces & pendants', '/shop/necklaces'], ['Bracelets', '/shop/bracelets'], ['Wedding & anniversary', '/shop/wedding']] },
      { title: 'Popular', links: [['Diamond studs', '/shop/earrings?style=studs'], ['Tennis bracelets', '/shop/bracelets?style=tennis'], ['Solitaire pendants', '/shop/necklaces?style=pendant']] },
    ],
    feature: { img: IMG.necklaceModel, title: 'Everyday brilliance', text: 'Fine jewellery to wear every day.', to: '/shop/necklaces' },
  },
  { label: 'Ready to Ship', to: `${ENG}?stock=ready` },
  { label: 'Design Your Own', to: '/design-your-own' },
  { label: 'Our Craft', to: '/our-craft' },
  { label: 'Lifetime Buyback', to: '/lifetime-buyback' },
  { label: 'Sale', to: '/shop/sale', accent: true },
];

// The first two run only while the Founding Customer program is open.
const announce = (f) => [
  ...(f.open ? ['Lifetime Buyback and Exchange for eligible Founding Customers', `${f.percent}% buyback of your original price excluding GST`] : []),
  'Free insured delivery Australia-wide',
  '30-day returns and lifetime manufacturing warranty',
];

const SHAPE_LIST = ['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant'];

// Engagement rings: a richer panel — icon columns, live price hints and editorial cards.
function EngagementPanel({ onNav, best }) {
  const top = best[0];
  return (
    <div className="mega mega-eng">
      <div className="container">
        <div className="eng-grid g-eng">
          <div className="eng-col">
            <h5>Style</h5>
            <div className="eng-style-grid">
            {ENG_STYLES.slice(0, 6).map(([k, l, sub]) => (
              <Link key={k} to={`${ENG}?style=${k}`} onClick={onNav} className="eng-style">
                <span className="eng-ico"><StyleIcon style={k} size={30} /></span>
                <span><b>{l}</b><small>{sub}</small></span>
              </Link>
            ))}
            </div>
            <Link to="/engagement-ring-styles" onClick={onNav} className="eng-more">More styles <span>+{ENG_STYLES.length - 6}</span> →</Link>
          </div>

          <div className="eng-col">
            <h5>Shape</h5>
            <div className="eng-shape-tiles">
              {SHAPE_LIST.map((sh) => (
                <Link key={sh} to={`${ENG}?shape=${sh}`} onClick={onNav}>
                  <ShapeIcon shape={sh} size={40} /><span>{sh}</span>
                </Link>
              ))}
              <Link to={ENG} onClick={onNav} className="all"><ShapeIcon shape="all" size={40} /><span>All shapes</span></Link>
            </div>
            <Link to="/guides/engagement-rings/diamond-shapes-for-your-hand" onClick={onNav} className="eng-mini">Which shape suits you? →</Link>
          </div>

          <div className="eng-col">
            <h5>Stone</h5>
            <div className="eng-stone-tiles">
              <Link to={`${ENG}?origin=lab`} onClick={onNav}>
                <i className="gem lab" /><span><b>Lab Grown</b><small>Same sparkle, kinder price</small></span><em>→</em>
              </Link>
              <Link to={`${ENG}?origin=natural`} onClick={onNav}>
                <i className="gem natural" /><span><b>Natural</b><small>Formed over a billion years</small></span><em>→</em>
              </Link>
            </div>
            <Link to="/education#lab-vs-natural" onClick={onNav} className="eng-mini">Compare the two →</Link>
          </div>

          <div className="eng-cards">
            <Link to="/guides/engagement-rings" onClick={onNav} className="eng-card big">
              <img src={img(IMG.loose, 600, 640)} alt="" loading="lazy" />
              <span className="eng-card-txt"><small>Step by step</small><b>Engagement Ring Guidance</b></span>
            </Link>
            {top ? (
              <Link to={`/product/${top.slug}`} onClick={onNav} className="eng-card">
                <img src={img(top.image, 400, 300)} alt="" loading="lazy" />
                <span className="eng-card-txt"><small>Bestseller</small><b>{top.name}</b></span>
              </Link>
            ) : (
              <Link to="/design-your-own" onClick={onNav} className="eng-card">
                <img src={img(IMG.couple, 400, 300)} alt="" loading="lazy" />
                <span className="eng-card-txt"><b>Design Your Own</b></span>
              </Link>
            )}
            <Link to={`${ENG}?stock=ready`} onClick={onNav} className="eng-card">
              <img src={img(IMG.hand, 400, 300)} alt="" loading="lazy" />
              <span className="eng-card-txt"><small>Dispatched in 1–2 days</small><b>Ready to Ship</b></span>
            </Link>
          </div>
        </div>
      </div>
      <div className="eng-bar">
        <div className="container">
          <Link to={ENG} onClick={onNav} className="eng-all">Shop all engagement rings →</Link>
          <span>
            <Link to="/guides/engagement-rings" onClick={onNav}>◇ Engagement ring guidance</Link>
            <Link to="/book" onClick={onNav}>◇ Book a consultation</Link>
            <Link to="/ring-size-guide" onClick={onNav}>◯ Ring size guide</Link>
            <Link to="/policies/returns" onClick={onNav}>↺ 30-day returns</Link>
          </span>
        </div>
      </div>
    </div>
  );
}

/* Shared pieces for the rich panels */
function Bar({ all, links, onNav }) {
  return (
    <div className="eng-bar"><div className="container">
      <Link to={all[1]} onClick={onNav} className="eng-all">{all[0]} →</Link>
      <span>{links.map(([l, to]) => <Link key={to} to={to} onClick={onNav}>{l}</Link>)}</span>
    </div></div>
  );
}
function Cards({ cards, onNav }) {
  return (
    <div className="eng-cards">
      {cards.map(([image, small, title, to], i) => (
        <Link key={title} to={to} onClick={onNav} className={`eng-card ${i === 0 ? 'big' : ''}`}>
          <img src={img(image, i === 0 ? 600 : 400, i === 0 ? 640 : 300)} alt="" loading="lazy" />
          <span className="eng-card-txt">{small && <small>{small}</small>}<b>{title}</b></span>
        </Link>
      ))}
    </div>
  );
}
const Styles = ({ list, base, onNav }) => list.map(([k, l, sub]) => (
  <Link key={k} to={`${base}?style=${k}`} onClick={onNav} className="eng-style">
    <span className="eng-ico"><StyleIcon style={k} size={30} /></span><span><b>{l}</b><small>{sub}</small></span>
  </Link>
));
const Metals = ({ base, onNav }) => (
  <div className="eng-metals">{ENG_METALS.map(([k, l]) => <Link key={k} to={`${base}?metal=${k}`} onClick={onNav} title={l}><i className={`sw ${k[0]}`} /><span>{l.split(' ')[0]}</span></Link>)}</div>
);

function WeddingPanel({ onNav }) {
  return (
    <div className="mega mega-eng"><div className="container"><div className="eng-grid g-eng">
      <div className="eng-col"><h5>Women’s bands</h5>
        <div className="eng-style-grid"><Styles list={WED_WOMEN} base={WED} onNav={onNav} /></div>
      </div>
      <div className="eng-col"><h5>Men’s bands</h5>
        <div className="eng-style-grid"><Styles list={WED_MEN} base={WED} onNav={onNav} /></div>
        <Link to={WED} onClick={onNav} className="eng-more">All wedding rings →</Link>
      </div>
      <div className="eng-col"><h5>Find your band</h5>
        <div className="eng-stone-tiles">
          <Link to="/guides/wedding-rings/matching-band-to-engagement-ring" onClick={onNav}>
            <i className="gem natural" /><span><b>Match my ring</b><small>Bands that sit flush</small></span><em>→</em>
          </Link>
          <Link to={`${WED}?stock=ready`} onClick={onNav}>
            <i className="gem lab" /><span><b>Ready to Ship</b><small>Dispatched in 1–2 days</small></span><em>→</em>
          </Link>
        </div>
        <Link to="/guides/wedding-rings/engraving-ideas" onClick={onNav} className="eng-mini">Engraving ideas →</Link>
      </div>
      <Cards onNav={onNav} cards={[[IMG.bands, 'Step by step', 'Wedding Ring Guidance', '/guides/wedding-rings'], [IMG.bandsRoses, 'Made to match', 'His & Hers Bands', WED], [IMG.couple, 'Personalise', 'Engraving Ideas', '/guides/wedding-rings/engraving-ideas']]} />
    </div></div>
    <Bar onNav={onNav} all={['Shop all wedding rings', WED]} links={[['◇ Wedding ring guidance', '/guides/wedding-rings'], ['◇ Book a consultation', '/book'], ['◯ Ring size guide', '/ring-size-guide'], ['↺ 30-day returns', '/policies/returns']]} /></div>
  );
}

function DiamondsPanel({ onNav }) {
  return (
    <div className="mega mega-eng"><div className="container"><div className="eng-grid g-eng">
      <div className="eng-col"><h5>Stone</h5>
        <div className="eng-stone-tiles">
          <Link to={`${DIA}?origin=lab`} onClick={onNav}><i className="gem lab" /><span><b>Lab Grown Diamonds</b><small>Same sparkle, kinder price</small></span><em>→</em></Link>
          <Link to={`${DIA}?origin=natural`} onClick={onNav}><i className="gem natural" /><span><b>Natural Diamonds</b><small>Formed over a billion years</small></span><em>→</em></Link>
        </div>
        <Link to="/guides/engagement-rings/lab-grown-vs-natural-diamonds" onClick={onNav} className="eng-mini">Compare the two →</Link>
        <Link to={`${DIA}?certified=1`} onClick={onNav} className="eng-cert"><span>IGI</span><span>GIA</span><small>Shop certified diamonds</small></Link>
      </div>
      <div className="eng-col"><h5>Shape</h5>
        <div className="eng-shape-tiles">
          {SHAPE_LIST.map((sh) => <Link key={sh} to={`${DIA}?shape=${sh}`} onClick={onNav}><ShapeIcon shape={sh} size={40} /><span>{sh}</span></Link>)}
          <Link to={DIA} onClick={onNav} className="all"><ShapeIcon shape="all" size={40} /><span>All shapes</span></Link>
        </div>
        <Link to="/guides/engagement-rings/diamond-shapes-for-your-hand" onClick={onNav} className="eng-mini">Which shape suits you? →</Link>
      </div>
      <div className="eng-col"><h5>Learn</h5>
        <div className="eng-learn">
          {[['4Cs', 'The 4Cs explained', 'Cut, colour, clarity, carat', '/education'], ['IGI', 'Certification', 'What the report tells you', '/education#certification'], ['◇', 'Diamond FAQs', 'Your questions answered', '/faq']].map(([ic, l, sub, to]) => (
            <Link key={l} to={to} onClick={onNav}><i>{ic}</i><span><b>{l}</b><small>{sub}</small></span></Link>
          ))}
        </div>
      </div>
      <Cards onNav={onNav} cards={[[IMG.looseShapes, 'Graded & certified', 'Diamond Education', '/education'], [IMG.loose, 'Explained', 'Lab vs Natural', '/guides/engagement-rings/lab-grown-vs-natural-diamonds'], [IMG.hand, 'Dispatched in 1–2 days', 'Ready to Ship', `${DIA}?stock=ready`]]} />
    </div></div>
    <Bar onNav={onNav} all={['Shop all diamonds', DIA]} links={[['◇ Diamond education', '/education'], ['↺ Lifetime Buyback', '/lifetime-buyback'], ['◇ Book a consultation', '/book'], ['↺ 30-day returns', '/policies/returns']]} /></div>
  );
}

// Fine Jewellery: category sidebar whose hover changes the preview card, plus type, stone, metal and featured columns.
const FJ_SIDE = [
  ['New Arrivals', '/shop/new', IMG.necklaceModel, 'The latest designs, fresh from our workshop.'],
  ['Earrings', '/shop/earrings', IMG.cat.Earrings, 'Studs, drops and hoops that catch the light.'],
  ['Necklaces & Pendants', '/shop/necklaces', IMG.cat.Necklaces, 'Solitaire pendants and modern bar necklaces.'],
  ['Chains', '/shop/necklaces?style=chain', IMG.cat.Necklaces, 'Fine gold chains to wear alone or layer.'],
  ['Bracelets', '/shop/bracelets', IMG.cat.Bracelets, 'Classic tennis bracelets in solid gold.'],
  ['Tennis Bracelets', '/shop/bracelets?style=tennis', IMG.necklaceModel, 'A continuous line of diamonds — our icon.'],
  ['Ready to Ship', '/shop/earrings?stock=ready', IMG.gift, 'In stock in Australia, dispatched in 1–2 days.'],
];
const FJ_TYPES = [['studs', 'Diamond studs', '/shop/earrings?style=studs'], ['drops', 'Drop earrings', '/shop/earrings?style=drops'], ['hoops', 'Hoops', '/shop/earrings?style=hoops'], ['pendant', 'Pendants', '/shop/necklaces?style=pendant'], ['bar', 'Bar necklaces', '/shop/necklaces?style=bar'], ['chain', 'Chains', '/shop/necklaces?style=chain'], ['tennis', 'Tennis bracelets', '/shop/bracelets?style=tennis']];
const FJ_FEATURED = [['New Arrivals', '/shop/new'], ['Gifts under $1,500', '/shop/earrings?price=0-1500'], ['Bestsellers', '/shop/bracelets'], ['Diamond education', '/education'], ['Jewellery care', '/guides/engagement-rings/clean-your-engagement-ring'], ['Gift guide', '/guides/engagement-rings']];

function JewelleryPanel({ onNav }) {
  const [on, setOn] = useState(0);
  const [label, to, image, text] = FJ_SIDE[on];
  return (
    <div className="mega mega-eng mega-fj">
      <div className="fj-wrap">
        <aside className="fj-side">
          <h5>Explore Jewellery</h5>
          {FJ_SIDE.map(([l, t], i) => (
            <Link key={l} to={t} onClick={onNav} onMouseEnter={() => setOn(i)} className={i === on ? 'on' : ''}>{l}<i>→</i></Link>
          ))}
          <Link to="/shop/sale" onClick={onNav} className="fj-sale">Sale Jewellery</Link>
          <Link to="/shop/earrings" onClick={onNav} className="fj-all">Shop all jewellery →</Link>
        </aside>
        <div className="fj-main">
          <div className="eng-col"><h5>Stone</h5>
            <div className="eng-stone-tiles">
              <Link to="/shop/earrings?origin=lab" onClick={onNav}><i className="gem lab" /><span><b>Lab Grown</b><small>Brilliant and accessible</small></span><em>→</em></Link>
              <Link to="/shop/earrings?origin=natural" onClick={onNav}><i className="gem natural" /><span><b>Natural</b><small>Rare and timeless</small></span><em>→</em></Link>
              <Link to="/shop/engagement?style=gemstone" onClick={onNav}><i className="gem sapphire" /><span><b>Gemstones</b><small>A splash of colour</small></span><em>→</em></Link>
            </div>
          </div>
          <div className="eng-col"><h5>Featured</h5>
            {FJ_FEATURED.map(([l, t]) => <Link key={l} to={t} onClick={onNav} className="eng-price">{l}</Link>)}
          </div>
          <Link to={to} onClick={onNav} className="fj-preview">
            <span className="fj-pimg"><img key={image} src={img(image, 520, 400)} alt="" /></span>
            <b>{label}</b><small>{text}</small><u>Shop now</u>
          </Link>
        </div>
      </div>
      <Bar onNav={onNav} all={['Shop all fine jewellery', '/shop/earrings']} links={[['↺ 30-day returns', '/policies/returns'], ['◇ Free insured delivery', '/policies/shipping'], ['◇ Book a consultation', '/book']]} />
    </div>
  );
}

function MegaPanel({ item, onNav, best }) {
  if (item.rich === true) return <EngagementPanel onNav={onNav} best={best} />;
  if (item.rich === 'wedding') return <WeddingPanel onNav={onNav} />;
  if (item.rich === 'diamonds') return <DiamondsPanel onNav={onNav} />;
  if (item.rich === 'jewellery') return <JewelleryPanel onNav={onNav} />;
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
  const store = useStoreInfo();
  const ANN = [...banners, ...announce(store.founding)];
  const loc = useLocation();

  useEffect(() => { fetch('/api/promotions/banner').then((r) => r.json()).then(setBanners).catch(() => {}); }, []);
  useEffect(() => { const t = setInterval(() => setMsg((m) => (m + 1) % ANN.length), 4500); return () => clearInterval(t); }, [ANN.length]);
  useEffect(() => { fetch('/api/products?category=engagement&stock=ready').then((r) => r.json()).then((d) => setBest(d.items)).catch(() => {}); }, []);
  useEffect(() => { const esc = (e) => e.key === 'Escape' && setHover(null); document.addEventListener('keydown', esc); return () => document.removeEventListener('keydown', esc); }, []);
  // hover intent: small delay so the panel doesn't flicker when the mouse passes over
  const enter = (label) => { clearTimeout(timer.current); timer.current = setTimeout(() => setHover(label), hover ? 0 : 120); };
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setHover(null), 180); };
  const section = (m) => m.to.split('?')[0] === loc.pathname && m.to !== '/book' && !m.to.includes('?');

  useEffect(() => { setOpen(false); setHover(null); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const close = () => { setHover(null); setOpen(false); };
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => { setSearchOpen(false); }, [loc.pathname, loc.search]);

  return (
    <>
      <div className="announce" aria-live="polite">
        {ANN.map((t, i) => <span key={t} className={i === msg % ANN.length ? 'on' : ''}>{t}</span>)}
      </div>
      <header className={`header ${scrolled ? 'scrolled' : ''}`} onMouseLeave={leave} onMouseEnter={() => clearTimeout(timer.current)}>
        <div className="header-row container">
          <div className="header-left">
            <button className="icon-btn menu-toggle" aria-label="Open menu" onClick={() => setOpen(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
            <Link to="/" className="brand" aria-label="DIAMORA home">
              <img className="brand-mark" src="/brand/mark.png" alt="" width="487" height="383" />
              <span className="brand-text">
                <img className="brand-word" src="/brand/wordmark.png" alt="DIAMORA" width="1217" height="167" />
              </span>
            </Link>
          </div>
          <nav className="nav hide-sm" aria-label="Main">
            <ul>
              {MENU.map((m) => (
                <li key={m.label} onMouseEnter={() => enter(m.cols ? m.label : null)}>
                  <Link to={m.to} className={`${m.accent ? 'accent' : ''} ${hover === m.label || section(m) ? 'on' : ''}`} onFocus={() => setHover(m.cols ? m.label : null)} aria-expanded={m.cols ? hover === m.label : undefined} aria-haspopup={m.cols ? 'true' : undefined}>{m.label.replace(/ Rings$/, '')}{m.cols && <i className="chev" aria-hidden="true" />}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <button className={`icon-btn ${searchOpen ? 'on' : ''}`} aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen((v) => !v)}>
              {searchOpen
                ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
                : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>}
            </button>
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
        {MENU.filter((m) => m.cols && m.label === hover).map((m) => <MegaPanel key={m.label} item={m} onNav={close} best={best} />)}
        {searchOpen && (
          <div className="hdr-search" onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}>
            <div className="container"><SearchBox autoFocus onDone={() => setSearchOpen(false)} /></div>
          </div>
        )}
      </header>

      {/* Mobile drawer */}
      <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`m-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="m-head"><img className="m-brand" src="/brand/wordmark.png" alt="DIAMORA" /><button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu">✕</button></div>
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
        <div className="m-foot"><Link to="/wishlist">♡ Wishlist ({wish.length})</Link><Link to="/book">Book a consultation</Link><Link to="/account">{customer ? 'My account' : 'Sign in / Join'}</Link><Link to="/track-order">Order tracking</Link>{store.phone && <a href={telOf(store.phone)}>Call {store.phone}</a>}</div>
      </aside>
    </>
  );
}

export function Footer() {
  const store = useStoreInfo();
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
          <img className="footer-brand" src="/brand/logo-full-white.png" alt="DIAMORA — Timeless Luxury. Exceptional Trust." />
          <p className="muted-light">Australian diamond jewellery, crafted with transparency and backed by a lifetime promise.</p>
          <div className="pay">{paymentNames(store.methods).join(' · ')}</div>
          <p className="footer-contact">{store.phone && <a href={telOf(store.phone)}>{store.phone}</a>}{store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}</p>
        </div>
        <div><h4>Shop</h4><Link to="/shop/engagement">Engagement Rings</Link><Link to="/shop/wedding">Wedding Rings</Link><Link to="/shop/earrings">Earrings</Link><Link to="/shop/necklaces">Necklaces</Link><Link to="/shop/engagement?stock=ready">Ready to Ship</Link></div>
        <div><h4>The DIAMORA Promise</h4><Link to="/lifetime-buyback">Lifetime Buyback</Link><Link to="/policies/warranty">Lifetime Warranty</Link><Link to="/policies/returns">30-Day Returns</Link><Link to="/policies/shipping">Shipping & Delivery</Link><Link to="/track-order">Order Tracking</Link></div>
        <div><h4>Help</h4><Link to="/guides/engagement-rings">Engagement Ring Guidance</Link><Link to="/guides/wedding-rings">Wedding Ring Guidance</Link><Link to="/education">Diamond Education</Link><Link to="/ring-size-guide">Ring Size Guide</Link><Link to="/faq">FAQs</Link><Link to="/book">Book a Consultation</Link><Link to="/contact">Contact Us</Link><Link to="/about">About Us</Link><Link to="/our-craft">Our Craft</Link></div>
      </div>
      <div className="container footer-legal">
        <span>© {new Date().getFullYear()} {store.storeName || 'DIAMORA PTY LTD'}{store.abn && ` · ABN ${store.abn}`} · Prices in AUD incl. GST · Nothing here limits your rights under the Australian Consumer Law.</span>
        <span className="legal-links"><Link to="/policies/terms">Terms</Link><Link to="/policies/privacy">Privacy</Link><Link to="/policies/returns">Returns</Link></span>
      </div>
    </footer>
  );
}
