import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { img } from '../images.js';
import { aud } from './ProductCard.jsx';

const POPULAR = ['Oval engagement ring', 'Lab-grown', 'Diamond studs', 'Rose gold', 'Tennis bracelet'];

export default function SearchBox({ autoFocus = false, onDone }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [res, setRes] = useState({ count: 0, items: [] });
  const [active, setActive] = useState(-1);
  const nav = useNavigate();
  const box = useRef(null);

  useEffect(() => {
    if (!q.trim()) { setRes({ count: 0, items: [] }); return; }
    const t = setTimeout(() => {
      fetch(`/api/products?q=${encodeURIComponent(q)}`).then((r) => r.json()).then(setRes).catch(() => {});
    }, 150);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const out = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, []);

  const go = (path) => { setOpen(false); setQ(''); onDone?.(); nav(path); };
  const items = res.items.slice(0, 5);

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0 && items[active]) go(`/product/${items[active].slug}`);
      else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
    }
  };

  return (
    <div className="sbox" ref={box}>
      <label className="search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <span className="sr-only">Search</span>
        <input
          type="search" value={q} autoFocus={autoFocus} placeholder="Search rings, diamonds, gifts…"
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)} onKeyDown={onKey}
          role="combobox" aria-expanded={open} aria-controls="search-pop" aria-autocomplete="list"
        />
      </label>
      {open && (
        <div className="search-pop" id="search-pop" role="listbox">
          {!q.trim() ? (
            <>
              <h5>Popular searches</h5>
              <div className="pop-tags">{POPULAR.map((p) => <button key={p} onClick={() => setQ(p)}>{p}</button>)}</div>
            </>
          ) : items.length ? (
            <>
              <h5>Products</h5>
              {items.map((p, i) => (
                <Link key={p.id} to={`/product/${p.slug}`} onClick={() => go(`/product/${p.slug}`)} className={`pop-item ${i === active ? 'on' : ''}`} role="option" aria-selected={i === active}>
                  <img src={img(p.image, 120, 120)} alt="" />
                  <span><strong>{p.name}</strong><small>{p.carat ? `${p.carat.toFixed(2)}ct ${p.shape} · ` : ''}{p.category}</small></span>
                  <b>{aud(p.price)}</b>
                </Link>
              ))}
              <button className="pop-all" onClick={() => go(`/search?q=${encodeURIComponent(q.trim())}`)}>See all {res.count} results →</button>
            </>
          ) : (
            <p className="muted small">No matches for “{q}”. Try “oval”, “studs” or “rose gold”.</p>
          )}
        </div>
      )}
    </div>
  );
}
