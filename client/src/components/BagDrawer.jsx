import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { img } from '../images.js';
import { aud } from './ProductCard.jsx';

const METAL = { yellow: 'Yellow gold', white: 'White gold', rose: 'Rose gold', mixed: 'Mixed metal (two-tone)' };

export default function BagDrawer() {
  const nav = useNavigate();
  const { bag, bagOpen, setBagOpen, removeFromBag, setQty, subtotal, bagCount } = useStore();
  useEffect(() => {
    if (!bagOpen) return;
    const esc = (e) => e.key === 'Escape' && setBagOpen(false);
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [bagOpen, setBagOpen]);

  return (
    <>
      <div className={`drawer-backdrop ${bagOpen ? 'open' : ''}`} onClick={() => setBagOpen(false)} />
      <aside className={`bag-drawer ${bagOpen ? 'open' : ''}`} aria-hidden={!bagOpen} aria-label="Shopping bag">
        <div className="m-head"><strong className="bag-title">Your Bag ({bagCount})</strong><button className="icon-btn" onClick={() => setBagOpen(false)} aria-label="Close bag">✕</button></div>
        {bag.length === 0 ? (
          <div className="bag-empty">
            <p className="muted">Your bag is empty.</p>
            <Link to="/shop/engagement?stock=ready" className="btn" onClick={() => setBagOpen(false)}>Shop Ready to Ship</Link>
          </div>
        ) : (
          <>
            <div className="ship-note">✓ You qualify for <b>free insured express delivery</b></div>
            <ul className="bag-list">
              {bag.map((x) => (
                <li key={x.key}>
                  <img src={img(x.image, 160, 160)} alt="" />
                  <div>
                    <Link to={`/product/${x.slug}`} onClick={() => setBagOpen(false)} className="bag-name">{x.name}</Link>
                    <small>{x.stone ? `${x.stone === 'lab' ? 'Lab-created' : 'Natural'} · ` : ''}{METAL[x.metal]} · {x.purity}{x.size ? ` · Size ${x.size}` : ''}</small>
                    <div className="qty">
                      <button onClick={() => setQty(x.key, x.qty - 1)} aria-label="Decrease quantity">−</button>
                      <span>{x.qty}</span>
                      <button onClick={() => setQty(x.key, x.qty + 1)} aria-label="Increase quantity">+</button>
                      <button className="link small" onClick={() => removeFromBag(x.key)}>Remove</button>
                    </div>
                  </div>
                  <b>{aud(x.price * x.qty)}{x.was > x.price && <s className="was">{aud(x.was * x.qty)}</s>}</b>
                </li>
              ))}
            </ul>
            <div className="bag-foot">
              <div className="row"><span>Subtotal</span><b>{aud(subtotal)}</b></div>
              <div className="row muted small"><span>Insured delivery</span><span>Free</span></div>
              <p className="muted small">Total includes GST. Afterpay: 4 payments of {aud(subtotal / 4)}.</p>
              <button className="btn wide" onClick={() => { setBagOpen(false); nav('/checkout'); }}>Secure Checkout</button>
              <button className="btn btn-outline wide" onClick={() => setBagOpen(false)}>Continue shopping</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
