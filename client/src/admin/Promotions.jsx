import { useEffect, useState } from 'react';
import { api, aud, fmtDate } from './api.jsx';

import { CATEGORIES as CATS } from '../rules.js';
const toLocal = (iso) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
const fromLocal = (v) => (v ? new Date(v).toISOString() : null);

function state(x) {
  const now = Date.now();
  if (!x.active) return ['Paused', 'grey'];
  if (x.start && new Date(x.start) > now) return ['Scheduled', 'blue'];
  if (x.end && new Date(x.end) < now) return ['Ended', 'grey'];
  return ['Live', 'green'];
}
const offText = (x) => (x.type === 'percent' ? `${x.value}% off` : `${aud(Number(x.value) || 0)} off`);
const scopeText = (x, products) =>
  x.scope === 'all' ? 'Everything' : x.scope === 'category' ? x.categories.map((c) => CATS[c]).join(', ') || 'No categories' : `${x.products.length} product${x.products.length === 1 ? '' : 's'}${x.products.length ? `: ${x.products.slice(0, 2).map((s) => products.find((p) => p.slug === s)?.name || s).join(', ')}${x.products.length > 2 ? '…' : ''}` : ''}`;

function Editor({ promo, products, onClose, onSaved }) {
  const isNew = !promo.id;
  const [f, setF] = useState({ name: '', type: 'percent', value: 10, scope: 'category', categories: [], products: [], stone: 'any', start: new Date().toISOString(), end: null, active: true, badge: '', banner: '', ...promo });
  const [err, setErr] = useState('');
  const [pq, setPq] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const toggle = (k, v) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });

  // live example so the team can see exactly what customers will pay
  const sample = products.find((p) => (f.scope === 'all') || (f.scope === 'category' && f.categories.includes(p.category)) || (f.scope === 'products' && f.products.includes(p.slug)));
  const samplePrice = sample && (f.stone === 'natural' && sample.stoneChoice ? sample.priceNatural : f.stone === 'lab' && sample.stoneChoice ? sample.priceLab : sample.price);
  const after = samplePrice && (f.type === 'percent' ? Math.round(samplePrice * (1 - f.value / 100)) : Math.max(0, samplePrice - f.value));

  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const body = { ...f, value: Number(f.value) };
      onSaved(isNew ? await api('/promotions', { method: 'POST', body }) : await api(`/promotions/${promo.id}`, { method: 'PUT', body }), isNew);
    } catch (x) { setErr(x.message); }
  };

  return (
    <aside className="ad-panel">
      <form onSubmit={save}>
        <div className="panel-head"><h2>{isNew ? 'New promotion' : `Edit “${promo.name}”`}</h2><button type="button" className="ad-x" onClick={onClose} aria-label="Close">✕</button></div>
        <div className="panel-body">
          <label className="fld"><span>Promotion name (internal)</span><input required value={f.name} onChange={set('name')} placeholder="e.g. Mother’s Day Sale" /><small>Only your team sees this. Customers see the product badge below.</small></label>

          <h4>Discount</h4>
          <div className="ed-grid">
            <label className="fld"><span>Type</span><select value={f.type} onChange={set('type')}><option value="percent">Percentage off</option><option value="fixed">Fixed amount off (AUD)</option></select></label>
            <label className="fld"><span>{f.type === 'percent' ? 'Percent' : 'Amount (AUD)'}</span><input required type="number" min="1" max={f.type === 'percent' ? 90 : undefined} value={f.value} onChange={set('value')} /></label>
          </div>

          <h4>Applies to</h4>
          <div className="seg wide">
            {[['all', 'Everything'], ['category', 'Categories'], ['products', 'Specific products']].map(([k, l]) => <button type="button" key={k} className={f.scope === k ? 'on' : ''} onClick={() => setF({ ...f, scope: k })}>{l}</button>)}
          </div>
          {f.scope === 'category' && (
            <div className="perm-grid">{Object.entries(CATS).map(([k, l]) => <label key={k} className="perm"><input type="checkbox" checked={f.categories.includes(k)} onChange={() => toggle('categories', k)} /><span>{l}</span></label>)}</div>
          )}
          {f.scope === 'products' && (
            <>
              <input className="pick-search" placeholder="Search products…" value={pq} onChange={(e) => setPq(e.target.value)} />
              <div className="pick-list">
                {products.filter((p) => !pq || p.name.toLowerCase().includes(pq.toLowerCase())).map((p) => (
                  <label key={p.slug} className="perm"><input type="checkbox" checked={f.products.includes(p.slug)} onChange={() => toggle('products', p.slug)} /><img src={`${p.image}${p.image.includes('unsplash') ? '?w=60&h=60&fit=crop' : ''}`} alt="" /><span>{p.name}</span><small className="ad-muted">{aud(p.price)}</small></label>
                ))}
              </div>
            </>
          )}
          <label className="fld"><span>Stone type</span><select value={f.stone} onChange={set('stone')}><option value="any">Lab Grown and Natural</option><option value="lab">Lab Grown only</option><option value="natural">Natural only</option></select></label>

          <h4>Schedule</h4>
          <div className="ed-grid">
            <label className="fld"><span>Starts</span><input type="datetime-local" value={toLocal(f.start)} onChange={(e) => setF({ ...f, start: fromLocal(e.target.value) })} /></label>
            <label className="fld"><span>Ends (optional)</span><input type="datetime-local" value={toLocal(f.end)} onChange={(e) => setF({ ...f, end: fromLocal(e.target.value) })} /></label>
          </div>

          <h4>On the website</h4>
          <div className="ed-grid">
            <label className="fld"><span>Product badge</span><input value={f.badge} maxLength={30} onChange={set('badge')} placeholder="e.g. Sale −15%" /><small>Shown on product photos and next to the price. If empty, the discount is shown, for example “15% off”.</small></label>
            <label className="fld"><span>Announcement bar text (optional)</span><input value={f.banner} maxLength={120} onChange={set('banner')} placeholder="e.g. 15% off earrings this weekend" /><small>Added to the top bar while the promotion is live.</small></label>
          </div>
          <label className="check-ad"><input type="checkbox" checked={f.active} onChange={set('active')} /> Active</label>

          {sample && after !== undefined && (
            <div className="promo-preview">
              <span className="ad-muted small">Example</span>
              <b>{sample.name}</b>
              <span><s>{aud(samplePrice)}</s> → <b>{aud(after)}</b> {f.badge && <span className="badge red sm">{f.badge}</span>}</span>
            </div>
          )}
          <p className="ad-muted small">Promotions apply automatically — no code needed — and stack with one discount code at checkout. If several promotions match a product, the customer gets the best one.</p>
          {err && <p className="ad-err">{err}</p>}
        </div>
        <div className="panel-foot"><button type="button" className="ad-btn" onClick={onClose}>Cancel</button><button className="ad-btn primary">{isNew ? 'Create promotion' : 'Save changes'}</button></div>
      </form>
    </aside>
  );
}

export default function Promotions() {
  const [list, setList] = useState([]);
  const [products, setProducts] = useState([]);
  const [edit, setEdit] = useState(null);
  useEffect(() => { api('/promotions').then(setList); api('/products').then((d) => setProducts((d.items || d).filter((p) => p.status === 'active'))).catch(() => {}); }, []);

  const quick = async (x, patch) => { const n = await api(`/promotions/${x.id}`, { method: 'PUT', body: patch }); setList(list.map((y) => (y.id === x.id ? n : y))); };
  const remove = async (x) => { if (!confirm(`Delete “${x.name}”?`)) return; await api(`/promotions/${x.id}`, { method: 'DELETE' }); setList(list.filter((y) => y.id !== x.id)); };
  const live = list.filter((x) => state(x)[0] === 'Live').length;

  return (
    <>
      <div className="ad-head">
        <div><h1>Promotions</h1><p className="ad-muted">Automatic sales shown on the website — {live} live now. For codes customers type at checkout, use Discount codes.</p></div>
        <div className="row-gap"><a className="ad-btn" href="/shop/sale" target="_blank" rel="noreferrer">View sale page ↗</a><button className="ad-btn primary" onClick={() => setEdit({})}>+ New promotion</button></div>
      </div>
      <div className="card-ad flush">
        <table className="tbl cards">
          <thead><tr><th>Promotion</th><th>Discount</th><th>Applies to</th><th>Schedule</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan="6" className="ad-muted">No promotions yet.</td></tr>}
            {list.map((x) => {
              const [st, col] = state(x);
              return (
                <tr key={x.id} className="clickable" onClick={() => setEdit(x)}>
                  <td data-l="Promotion"><b>{x.name}</b>{x.badge && <span className="badge red sm">{x.badge}</span>}{x.banner && <small className="block ad-muted">Top bar: “{x.banner}”</small>}</td>
                  <td data-l="Discount">{offText(x)}{x.stone !== 'any' && <small className="block ad-muted">{x.stone === 'lab' ? 'Lab Grown only' : 'Natural only'}</small>}</td>
                  <td data-l="Applies to" className="ad-muted">{scopeText(x, products)}</td>
                  <td data-l="Schedule" className="ad-muted">{x.start ? fmtDate(x.start) : 'Now'} → {x.end ? fmtDate(x.end) : 'No end'}</td>
                  <td data-l="Status"><span className={`badge ${col}`}>{st}</span></td>
                  <td data-l="" className="actions" onClick={(e) => e.stopPropagation()}>
                    <button className="ad-link" onClick={() => setEdit(x)}>Edit</button>
                    <button className="ad-link" onClick={() => quick(x, { active: !x.active })}>{x.active ? 'Pause' : 'Activate'}</button>
                    <button className="ad-link muted" onClick={() => remove(x)}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {edit && (
        <>
          <div className="ad-scrim" onClick={() => setEdit(null)} />
          <Editor promo={edit} products={products} onClose={() => setEdit(null)} onSaved={(n, isNew) => { setList(isNew ? [n, ...list] : list.map((y) => (y.id === n.id ? n : y))); setEdit(null); }} />
        </>
      )}
    </>
  );
}
