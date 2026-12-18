import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { img } from '../images.js';
import { STONE_NAME } from '../pricing.js';

export const aud = (n) => n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });

const originLabel = (p) => (p.stoneChoice ? 'Lab Grown or Natural' : p.origin === 'none' ? 'Solid gold' : STONE_NAME[p.origin]);

export default function ProductCard({ p }) {
  const { isWished, toggleWish } = useStore();
  const saved = isWished(p.slug);
  const alt = p.gallery?.[1];
  return (
    <article className="card">
      <Link to={`/product/${p.slug}`} className="card-img">
        <img src={img(p.image, 600, 600)} alt={p.name} loading="lazy" />
        {alt && <img className="alt" src={img(alt, 600, 600)} alt="" loading="lazy" />}
        {p.promo ? <span className="tag sale">{p.promo.badge || 'Sale'}</span> : p.newArrival ? <span className="tag">New</span> : p.stock === 'ready' && <span className="tag">Ready to ship</span>}
      </Link>
      <button className={`wish ${saved ? 'on' : ''}`} aria-label={`Save ${p.name} to wishlist`} aria-pressed={saved} onClick={() => toggleWish(p)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" /></svg>
      </button>
      <div className="card-body">
        <Link to={`/product/${p.slug}`} className="card-name">{p.name}</Link>
        <div className="card-meta">{p.carat ? `${p.carat.toFixed(2)}ct ${p.shape} · ` : ''}{originLabel(p)}</div>
        <div className="card-foot">
          <span className="card-price">{p.stoneChoice && 'From '}{aud(p.salePrice ?? p.price)}{p.promo && <s className="was">{aud(p.wasPrice)}</s>}</span>
          <span className="swatches" aria-hidden="true"><i className="sw y" /><i className="sw w" /><i className="sw r" /></span>
        </div>
      </div>
    </article>
  );
}
