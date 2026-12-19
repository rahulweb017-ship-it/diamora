import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { img } from '../images.js';
import { STONE_NAME } from '../pricing.js';
import { mediaFor } from '../rules.js';

// Whole dollars stay short ($2,499); anything else shows exact cents ($624.75).
export const aud = (n) => { const c = Math.round((n || 0) * 100) / 100, d = Number.isInteger(c) ? 0 : 2; return c.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: d, maximumFractionDigits: d }); };
export const aud2 = (n) => (n || 0).toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });

const originLabel = (p) => (p.stoneChoice ? 'Lab Grown or Natural' : p.origin === 'none' ? 'Solid gold' : STONE_NAME[p.origin]);

// metal: show this metal's own photos, for example when the shop is filtered by rose gold.
export default function ProductCard({ p, metal }) {
  const { isWished, toggleWish } = useStore();
  const saved = isWished(p.slug);
  const pic = mediaFor(p, metal || p.metal);
  const alt = pic.gallery[1];
  return (
    <article className="card">
      <Link to={`/product/${p.slug}${metal && metal !== p.metal ? `?metal=${metal}` : ''}`} className="card-img">
        <img src={img(pic.image, 600, 600)} alt={p.name} loading="lazy" />
        {alt && <img className="alt" src={img(alt, 600, 600)} alt="" loading="lazy" />}
        {p.available === 'sold' ? <span className="tag sold">Sold out</span> : p.promo ? <span className="tag sale">{p.promo.badge || 'Sale'}</span> : p.newArrival ? <span className="tag">New</span> : p.available === 'ready' && <span className="tag">Ready to ship</span>}
      </Link>
      <button className={`wish ${saved ? 'on' : ''}`} aria-label={`Save ${p.name} to wishlist`} aria-pressed={saved} onClick={() => toggleWish(p)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" /></svg>
      </button>
      <div className="card-body">
        <Link to={`/product/${p.slug}`} className="card-name">{p.name}</Link>
        <div className="card-meta">{p.carat ? `${p.carat.toFixed(2)}ct ${p.shape} · ` : ''}{originLabel(p)}</div>
        <div className="card-foot">
          <span className="card-price">{p.stoneChoice && 'From '}{aud(p.salePrice ?? p.price)}{p.promo && <s className="was">{aud(p.wasPrice)}</s>}</span>
          <span className="swatches" aria-hidden="true">{(p.metals || []).map((m) => <i key={m} className={`sw ${m[0]}`} />)}</span>
        </div>
      </div>
    </article>
  );
}
