import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ENG_STYLES } from '../components/Layout.jsx';
import { StyleIcon } from '../components/Icons.jsx';
import { img } from '../images.js';
import { aud } from '../components/ProductCard.jsx';

const ENG = '/shop/engagement';
const key = (s) => String(s || '').toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-');

// Longer descriptions for the styles page (draft copy for client review).
const ABOUT = {
  solitaire: 'One diamond on a clean band — the purest, most timeless choice. Every bit of attention goes to the centre stone.',
  halo: 'A circle of small diamonds frames the centre stone, adding sparkle and making it look noticeably larger.',
  'hidden-halo': 'A row of diamonds tucked beneath the centre stone. Minimal from above, a surprise of light from the side.',
  'side-accent': 'Diamonds set along the band add extra brilliance across the finger without competing with the centre stone.',
  trilogy: 'Three stones side by side, often said to represent your past, present and future together.',
  cluster: 'Small diamonds grouped together like petals, creating a big, romantic look on a smaller budget.',
  unique: 'East-west settings, organic bands and one-of-a-kind details for anyone who wants something less expected.',
  'toi-et-moi': '“You and me” — two stones side by side, often in two different shapes, telling a story of two people.',
  'bridal-set': 'An engagement ring and wedding band designed together so they sit perfectly flush, forever.',
  mens: 'Bold, modern designs with a flush-set or substantial diamond, made for everyday wear.',
  gemstone: 'A coloured gemstone centre — sapphire, emerald and more — for a ring that is unmistakably yours.',
};

export default function Styles() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    window.scrollTo(0, 0);
    fetch('/api/products?category=engagement').then((r) => r.json()).then((d) => setItems(d.items || [])).catch(() => {});
  }, []);

  return (
    <main className="info styles-page">
      <section className="info-hero">
        <div className="container">
          <span className="eyebrow">Engagement Rings</span>
          <h1>Shop by Style</h1>
          <p className="lead">From timeless solitaires to two-stone toi et moi — explore every DIAMORA setting and find the one that feels like you.</p>
        </div>
      </section>

      <nav className="style-jump"><div className="container">
        {ENG_STYLES.map(([k, l]) => <a key={k} href={`#${k}`}><StyleIcon style={k} size={26} />{l}</a>)}
      </div></nav>

      <div className="container style-grid">
        {ENG_STYLES.map(([k, l, sub]) => {
          const list = items.filter((p) => key(p.style) === k);
          const from = list.length ? Math.min(...list.map((p) => p.salePrice || p.price)) : null;
          return (
            <Link key={k} id={k} to={`${ENG}?style=${k}`} className="style-card">
              <span className="style-img">
                {list[0] ? <img src={img(list[0].image, 600, 480)} alt="" loading="lazy" /> : <span className="style-ph"><StyleIcon style={k} size={90} /></span>}
                <i className="style-badge"><StyleIcon style={k} size={30} /></i>
              </span>
              <span className="style-body">
                <small>{sub}</small>
                <b>{l}</b>
                <p>{ABOUT[k]}</p>
                <span className="style-foot">
                  <em>{list.length ? `${list.length} design${list.length > 1 ? 's' : ''}${from ? ` · from ${aud(from)}` : ''}` : 'Made to order'}</em>
                  <u>Shop {l} →</u>
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      <section className="guide-end">
        <div className="container">
          <h2>Not sure which style is right?</h2>
          <p>Read our guide, or talk it through with a DIAMORA jeweller.</p>
          <div>
            <Link to="/guides/engagement-rings/engagement-ring-setting-styles" className="btn">Setting styles guide</Link>
            <Link to="/#consult" className="btn btn-outline">Book a consultation</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
