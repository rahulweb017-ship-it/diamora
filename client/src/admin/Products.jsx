import MediaField from './MediaField.jsx';
import { useEffect, useMemo, useState } from 'react';
import { api, aud } from './api.jsx';

const EMPTY = { name: '', category: 'engagement', price: '', stock: 'ready', inventory: 1, shape: 'round', carat: 1, origin: 'lab', stoneChoice: true, priceLab: '', priceNatural: '', colour: 'F', clarity: 'VS1', style: 'Solitaire', metal: 'yellow', image: '', description: '', sku: '', status: 'active' };
const CATS = ['engagement', 'wedding', 'earrings', 'necklaces', 'bracelets'];
const SHAPES = ['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant'];

function Field({ label, children, hint }) {
  return <label className="fld"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function Editor({ initial, onClose, onSaved }) {
  const isNew = !initial.slug;
  const [p, setP] = useState({ ...EMPTY, ...initial });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const saved = isNew ? await api('/products', { method: 'POST', body: p }) : await api(`/products/${p.slug}`, { method: 'PUT', body: p });
      onSaved(saved, isNew);
    } catch (x) { setErr(x.message); }
  };
  return (
    <aside className="ad-panel wide">
      <form onSubmit={save}>
        <div className="panel-head"><h2>{isNew ? 'Add product' : `Edit ${initial.name}`}</h2><button type="button" className="ad-x" onClick={onClose} aria-label="Close">✕</button></div>
        <div className="panel-body">
          <div className="ed-top">
            <div className="ed-img">{p.image ? <img src={`${p.image}${p.image.includes('unsplash') ? '?w=300&h=300&fit=crop' : ''}`} alt="" /> : <span>No image</span>}</div>
            <div className="ed-grid">
              <Field label="Product name"><input required value={p.name} onChange={set('name')} placeholder="The Aurora" /></Field>
              <Field label="SKU"><input value={p.sku} onChange={set('sku')} placeholder="DIA-ER-0010" /></Field>
              <Field label="Price (AUD incl. GST)" hint={p.stoneChoice && p.origin !== 'none' ? 'Set by the stone prices below' : ''}><input required type="number" min="1" value={p.stoneChoice && p.origin !== 'none' ? (p.origin === 'natural' ? p.priceNatural : p.priceLab) || p.price : p.price} disabled={p.stoneChoice && p.origin !== 'none'} onChange={set('price')} /></Field>
              <Field label="Category"><select value={p.category} onChange={set('category')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
            </div>
          </div>
          <div className="ed-grid">
            <MediaField label="Main image" kind="image" value={p.image} onChange={(u) => setP({ ...p, image: u, gallery: [u, ...(p.gallery || []).slice(1)] })} hint="Square photos on a plain background work best." />
            <MediaField label="Product video (optional)" kind="video" value={p.video} onChange={(u) => setP({ ...p, video: u })} hint="Shown in the gallery with a play button — ideal for 360° spins." />
          </div>
          <div className="fld">
            <span>More gallery photos</span>
            <div className="gal-edit">
              {(p.gallery || []).slice(1).map((g, i) => (
                <div key={g + i} className="gal-thumb">
                  <img src={g.includes('unsplash') ? `${g}?w=200&h=200&fit=crop` : g} alt="" />
                  <button type="button" aria-label="Remove photo" onClick={() => setP({ ...p, gallery: p.gallery.filter((_, k) => k !== i + 1) })}>✕</button>
                </div>
              ))}
              <div className="gal-add"><MediaField label="" kind="image" value="" onChange={(u) => u && setP({ ...p, gallery: [...(p.gallery?.length ? p.gallery : [p.image]), u] })} /></div>
            </div>
          </div>
          <Field label="Description"><textarea rows="3" value={p.description} onChange={set('description')} /></Field>

          <h4>Inventory</h4>
          <div className="ed-grid three">
            <Field label="Availability"><select value={p.stock} onChange={set('stock')}><option value="ready">Ready to ship (physical stock)</option><option value="made">Made to order</option></select></Field>
            <Field label="Units in stock" hint={p.stock === 'made' ? 'Not tracked for made-to-order' : ''}><input type="number" min="0" value={p.inventory} onChange={set('inventory')} disabled={p.stock === 'made'} /></Field>
            <Field label="Status"><select value={p.status} onChange={set('status')}><option value="active">Active (visible)</option><option value="draft">Draft (hidden)</option><option value="archived">Archived</option></select></Field>
          </div>

          <h4>Stone type</h4>
          {p.origin === 'none' ? <p className="ad-muted small">No diamond — stone options don’t apply. <button type="button" className="ad-link" onClick={() => setP({ ...p, origin: 'lab' })}>Add a diamond</button></p> : (
            <>
              <label className="check-ad"><input type="checkbox" checked={!!p.stoneChoice} onChange={(e) => setP({ ...p, stoneChoice: e.target.checked, priceLab: p.priceLab || p.price, priceNatural: p.priceNatural || p.price })} /> Let customers choose <b>Lab-created</b> or <b>Natural</b> on the product page</label>
              <div className="ed-grid three">
                <Field label={p.stoneChoice ? 'Shown by default' : 'Stone type'}><select value={p.origin} onChange={set('origin')}><option value="lab">Lab-created</option><option value="natural">Natural</option><option value="none">No diamond</option></select></Field>
                {p.stoneChoice && <Field label="Lab-created price (AUD)"><input type="number" min="1" required value={p.priceLab} onChange={set('priceLab')} /></Field>}
                {p.stoneChoice && <Field label="Natural price (AUD)" hint={p.priceLab && p.priceNatural ? `${(p.priceNatural / p.priceLab).toFixed(1)}× lab price` : ''}><input type="number" min="1" required value={p.priceNatural} onChange={set('priceNatural')} /></Field>}
              </div>
            </>
          )}

          <h4>Diamond & metal</h4>
          <div className="ed-grid three">
            <Field label="Shape"><select value={p.shape} onChange={set('shape')}>{SHAPES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Carat (centre / total)"><input type="number" step="0.01" min="0" value={p.carat} onChange={set('carat')} /></Field>
            <Field label="Colour"><select value={p.colour} onChange={set('colour')}>{['D', 'E', 'F', 'G', 'H', 'I'].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Clarity"><select value={p.clarity} onChange={set('clarity')}>{['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1'].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Setting style"><input value={p.style} onChange={set('style')} /></Field>
            <Field label="Default metal"><select value={p.metal} onChange={set('metal')}><option value="yellow">Yellow gold</option><option value="white">White gold</option><option value="rose">Rose gold</option></select></Field>
            <Field label="Certificate"><input value={p.report || ''} onChange={set('report')} placeholder="IGI report no." /></Field>
          </div>
          {err && <p className="ad-err">{err}</p>}
        </div>
        <div className="panel-foot"><button type="button" className="ad-btn" onClick={onClose}>Cancel</button><button className="ad-btn primary">{isNew ? 'Create product' : 'Save changes'}</button></div>
      </form>
    </aside>
  );
}

export default function Products() {
  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [show, setShow] = useState('active');

  useEffect(() => { api('/products').then(setItems); }, []);
  const list = useMemo(() => items.filter((p) => (show === 'all' || p.status === show) && (!cat || p.category === cat) && (!q || `${p.name} ${p.sku}`.toLowerCase().includes(q.toLowerCase()))), [items, q, cat, show]);

  const quickStock = async (p, delta) => {
    const saved = await api(`/products/${p.slug}`, { method: 'PUT', body: { inventory: Math.max(0, (p.inventory || 0) + delta) } });
    setItems((xs) => xs.map((x) => (x.slug === p.slug ? saved : x)));
  };
  const archive = async (p) => {
    if (!confirm(`Archive ${p.name}? It will be hidden from the store (you can restore it later).`)) return;
    await api(`/products/${p.slug}`, { method: 'DELETE' });
    setItems((xs) => xs.map((x) => (x.slug === p.slug ? { ...x, status: 'archived' } : x)));
  };
  const totalUnits = items.filter((p) => p.stock === 'ready' && p.status === 'active').reduce((n, p) => n + (p.inventory || 0), 0);

  return (
    <>
      <div className="ad-head">
        <div><h1>Products & stock</h1><p className="ad-muted">{items.filter((p) => p.status === 'active').length} active products · {totalUnits} ready-to-ship units in Australia</p></div>
        <button className="ad-btn primary" onClick={() => setEdit({})}>+ Add product</button>
      </div>
      <div className="card-ad flush">
        <div className="tbl-tools">
          <input placeholder="Search name or SKU…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={show} onChange={(e) => setShow(e.target.value)}><option value="active">Active</option><option value="draft">Drafts</option><option value="archived">Archived</option><option value="all">All</option></select>
        </div>
        <table className="tbl hover">
          <thead><tr><th></th><th>Product</th><th>Category</th><th>Diamond</th><th>Availability</th><th>Stock</th><th className="num">Price</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.slug}>
                <td><img className="tbl-img" src={`${p.image}${p.image?.includes('unsplash') ? '?w=90&h=90&fit=crop' : ''}`} alt="" /></td>
                <td onClick={() => setEdit(p)} className="clickable"><b>{p.name}</b>{p.video && <span className="badge purple sm">▶ Video</span>}<small className="block ad-muted">{p.sku}{p.status !== 'active' && ` · ${p.status}`}</small></td>
                <td className="cap">{p.category}</td>
                <td className="cap">{p.carat ? `${Number(p.carat).toFixed(2)}ct ${p.shape} · ${p.stoneChoice ? 'lab / natural' : p.origin}` : '—'}</td>
                <td>{p.stock === 'ready' ? <span className="badge green">Ready to ship</span> : <span className="badge grey">Made to order</span>}</td>
                <td>
                  {p.stock === 'ready' ? (
                    <div className="stepper">
                      <button onClick={() => quickStock(p, -1)} aria-label="Decrease stock">−</button>
                      <b className={p.inventory <= 2 ? 'down' : ''}>{p.inventory}</b>
                      <button onClick={() => quickStock(p, 1)} aria-label="Increase stock">+</button>
                    </div>
                  ) : <span className="ad-muted">—</span>}
                </td>
                <td className="num">{aud(p.price)}</td>
                <td className="actions"><button className="ad-link" onClick={() => setEdit(p)}>Edit</button>{p.status !== 'archived' && <button className="ad-link muted" onClick={() => archive(p)}>Archive</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <>
          <div className="ad-scrim" onClick={() => setEdit(null)} />
          <Editor initial={edit} onClose={() => setEdit(null)} onSaved={(saved, isNew) => { setItems((xs) => (isNew ? [saved, ...xs] : xs.map((x) => (x.slug === saved.slug ? saved : x)))); setEdit(null); }} />
        </>
      )}
    </>
  );
}
