import MediaList from './MediaList.jsx';
import { useEffect, useMemo, useState } from 'react';
import { api, aud } from './api.jsx';
import { CATEGORIES, GOLD_PURITIES, METALS, PLATINUM, purityName, RING_CATS, RING_SIZES, SHAPES, STYLES, PURITY_ADD, styleKey } from '../rules.js';

// A new product starts empty and as a draft, so nothing goes live with made-up details.
const EMPTY = { name: '', sku: '', category: '', price: '', stock: '', inventory: '', whenSoldOut: 'soldout', shape: '', carat: '', origin: '', stoneChoice: false, priceLab: '', priceNatural: '', purityPrices: {}, colour: '', clarity: '', style: '', metals: [], purity: [], metal: '', image: '', gallery: [], videos: [], metalMedia: {}, description: '', report: '', goldWeight: '', bandWidth: '', sizeFrom: '', sizeTo: '', seoTitle: '', seoDescription: '', status: 'draft' };
const COLOURS = ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'D-E', 'E-F', 'F-G', 'G-H', 'H-I', 'Fancy yellow', 'Fancy pink', 'Fancy blue', 'Fancy green', 'Champagne', 'Black'];
const CLARITIES = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2', 'SI3', 'I1', 'I2', 'I3', 'VVS-VS', 'VS-SI'];
const nice = (s) => s[0].toUpperCase() + s.slice(1);

function Field({ label, children, hint, req }) {
  return <label className="fld"><span>{label}{req && <em className="req" title="Required"> *</em>}</span>{children}{hint && <small>{hint}</small>}</label>;
}
const Opts = ({ list, empty = 'Choose…' }) => <><option value="">{empty}</option>{list.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</>;

function Editor({ initial, onClose, onSaved }) {
  const isNew = !initial.slug;
  const [p, setP] = useState(() => {
    const x = { ...EMPTY, ...initial };
    // Older products were saved as "Side accent"; match them to the website filter names.
    const m = (STYLES[x.category] || []).find(([k]) => k === styleKey(x.style));
    return { ...x, style: m ? m[1] : x.style };
  });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(0); // uploads in progress
  const [tab, setTab] = useState('all');
  const track = (b) => setBusy((n) => n + (b ? 1 : -1));
  const photosOf = (x) => [...new Set([x.image, ...(x.gallery || [])].filter(Boolean))];
  const videosOf = (x) => (x.videos || [x.video]).filter(Boolean);
  const setPhotos = (fn) => setP((x) => { const g = fn(photosOf(x)); return { ...x, gallery: g, image: g[0] || '' }; });
  const setVideos = (fn) => setP((x) => { const v = fn(videosOf(x)); return { ...x, videos: v, video: v[0] || '' }; });
  const setMetalMedia = (m, k) => (fn) => setP((x) => { const own = { gallery: [], videos: [], ...x.metalMedia?.[m] }; return { ...x, metalMedia: { ...x.metalMedia, [m]: { ...own, [k]: fn(own[k]) } } }; });
  const set = (k) => (e) => { const v = e.target.value; setP((x) => ({ ...x, [k]: v })); };
  const tick = (k, v, order) => setP((x) => { const on = x[k].includes(v); const next = order.filter((o) => (o === v ? !on : x[k].includes(o))); return { ...x, [k]: next, ...(k === 'metals' && { metal: next.includes(x.metal) ? x.metal : next[0] || '' }) }; });

  const diamond = p.origin && p.origin !== 'none';
  const both = diamond && p.stoneChoice;
  const styles = STYLES[p.category] || [];
  const oldStyle = p.style && !styles.some(([, l]) => l === p.style);
  // 14K is the main price field, so only the others are listed here.
  const priced = [...p.purity.filter((k) => k !== '14K'), ...(p.metals.includes('platinum') ? [PLATINUM] : [])];
  const rows = both ? [['lab', 'Lab Grown', p.priceLab], ['natural', 'Natural', p.priceNatural]] : [['one', '', p.price]];
  const setPurity = (row, k) => (e) => { const v = e.target.value; setP((x) => ({ ...x, purityPrices: { ...x.purityPrices, [row]: { ...x.purityPrices?.[row], [k]: v } } })); };
  const tabs = ['all', ...p.metals];
  const cur = tabs.includes(tab) ? tab : 'all';
  const own = p.metalMedia?.[cur] || { gallery: [], videos: [] };
  const thumb = p.image || p.metalMedia?.[p.metal]?.gallery?.[0];

  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const body = diamond ? p : { ...p, stoneChoice: false };
      const saved = isNew ? await api('/products', { method: 'POST', body }) : await api(`/products/${p.slug}`, { method: 'PUT', body });
      onSaved(saved, isNew);
    } catch (x) { setErr(x.message); }
  };
  return (
    <aside className="ad-panel wide">
      <form onSubmit={save}>
        <div className="panel-head"><h2>{isNew ? 'Add product' : `Edit ${initial.name}`}</h2><button type="button" className="ad-x" onClick={onClose} aria-label="Close">✕</button></div>
        <div className="panel-body">
          <div className="ed-top">
            <div className="ed-img">{thumb ? <img src={`${thumb}${thumb.includes('unsplash') ? '?w=300&h=300&fit=crop' : ''}`} alt="" /> : <span>No image</span>}</div>
            <div className="ed-grid">
              <Field req label="Product name"><input required value={p.name} onChange={set('name')} /></Field>
              <Field req label="SKU" hint="Must be different for every product"><input required value={p.sku} onChange={set('sku')} /></Field>
              <Field req label="Category"><select required value={p.category} onChange={(e) => { const v = e.target.value; setP((x) => ({ ...x, category: v, style: (STYLES[v] || []).some(([, l]) => l === x.style) ? x.style : '' })); }}><Opts list={Object.entries(CATEGORIES)} /></select></Field>
              <Field label="Setting style" hint={oldStyle ? `“${p.style}” is not a website filter. Choose one from the list.` : 'Matches the Style filter on the website'}>
                <select value={p.style} onChange={set('style')} disabled={!p.category}><Opts list={[...(oldStyle ? [[p.style, p.style]] : []), ...styles.map(([, l]) => [l, l])]} empty={p.category ? 'No style' : 'Choose a category first'} /></select>
              </Field>
            </div>
          </div>

          <h4>Metals and purities</h4>
          <div className="tick-row" role="group" aria-label="Metals">{Object.entries(METALS).map(([k, l]) => <label key={k} className="perm"><input type="checkbox" checked={p.metals.includes(k)} onChange={() => tick('metals', k, Object.keys(METALS))} /><span>{l}</span></label>)}</div>
          <div className="tick-row" role="group" aria-label="Gold purities">{GOLD_PURITIES.map((k) => <label key={k} className="perm"><input type="checkbox" checked={p.purity.includes(k)} onChange={() => tick('purity', k, GOLD_PURITIES)} /><span>{k} gold</span></label>)}</div>
          <p className="ad-muted small">Only the ticked metals and purities are offered on the product page.</p>
          {p.metals.length > 1 && <Field label="Metal shown first"><select value={p.metal} onChange={set('metal')}>{p.metals.map((m) => <option key={m} value={m}>{METALS[m]}</option>)}</select></Field>}

          <h4>Photos and videos</h4>
          <div className="seg wide media-tabs">{tabs.map((t) => <button type="button" key={t} className={cur === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'all' ? 'General' : METALS[t].replace(/ \(.*/, '')}{t !== 'all' && p.metalMedia?.[t]?.gallery?.length > 0 && <i>{p.metalMedia[t].gallery.length}</i>}</button>)}</div>
          {cur === 'all' ? (
            <div key="all">
              <MediaList label="Photos" kind="image" items={photosOf(p)} onChange={setPhotos} onBusy={track} hint="Used for any metal that has no photos of its own. Square photos on a plain background work best." />
              <MediaList label="Videos (optional)" kind="video" max={3} items={videosOf(p)} onChange={setVideos} onBusy={track} hint="Up to 3, shown in the gallery with a play button." />
            </div>
          ) : (
            <div key={cur}>
              <MediaList label={`${METALS[cur]} photos`} kind="image" items={own.gallery || []} onChange={setMetalMedia(cur, 'gallery')} onBusy={track} hint={`Customers see these as soon as they choose ${METALS[cur].toLowerCase()}.`} />
              <MediaList label={`${METALS[cur]} videos (optional)`} kind="video" max={3} items={own.videos || []} onChange={setMetalMedia(cur, 'videos')} onBusy={track} hint="Up to 3 for each metal." />
            </div>
          )}

          <h4>Stone type</h4>
          <div className="ed-grid three">
            <Field req label={both ? 'Shown by default' : 'Stone type'}><select required value={p.origin} onChange={set('origin')}><Opts list={[['lab', 'Lab Grown'], ['natural', 'Natural'], ['none', 'No diamond']]} /></select></Field>
            {diamond && <Field label="Shape"><select value={p.shape} onChange={set('shape')}><Opts list={SHAPES.map((s) => [s, nice(s)])} /></select></Field>}
            {diamond && <Field label="Carat (centre / total)"><input type="number" step="0.01" min="0" value={p.carat} onChange={set('carat')} /></Field>}
            {diamond && <Field label="Colour"><select value={p.colour || ''} onChange={set('colour')}><Opts list={COLOURS.map((c) => [c, c])} empty="Not stated" /></select></Field>}
            {diamond && <Field label="Clarity"><select value={p.clarity || ''} onChange={set('clarity')}><Opts list={CLARITIES.map((c) => [c, c])} empty="Not stated" /></select></Field>}
            {diamond && <Field label="Certificate" hint="Hidden on the website when empty"><input value={p.report || ''} onChange={set('report')} placeholder="IGI or GIA report no." /></Field>}
          </div>
          {diamond && <label className="check-ad"><input type="checkbox" checked={!!p.stoneChoice} onChange={(e) => { const on = e.target.checked; setP((x) => ({ ...x, stoneChoice: on, priceLab: x.priceLab || x.price, priceNatural: x.priceNatural || x.price })); }} /> Let customers choose <b>Lab Grown</b> or <b>Natural</b> on the product page</label>}

          <h4>Prices (AUD including GST)</h4>
          <div className="price-rows">
            {rows.map(([row, label, base]) => (
              <div key={row} className="price-row">
                <Field req label={`${label ? `${label}: ` : ''}14K price`} hint={!p.purity.includes('14K') && p.purity.length ? 'Base price. 14K is not offered.' : ''}><input required type="number" min="1" step="0.01" value={base} onChange={set(row === 'lab' ? 'priceLab' : row === 'natural' ? 'priceNatural' : 'price')} /></Field>
                {priced.map((k) => <Field key={k} label={`${purityName(k)} price`}><input type="number" min="1" step="0.01" value={p.purityPrices?.[row]?.[k] ?? ''} onChange={setPurity(row, k)} placeholder={base > 0 ? `${Math.max(1, Number(base) + PURITY_ADD[k])}` : ''} /></Field>)}
              </div>
            ))}
          </div>
          {priced.length > 0 && <p className="ad-muted small">Leave a price empty to use the standard one shown in grey.</p>}

          <h4>Inventory</h4>
          <div className="ed-grid three">
            <Field req label="Availability"><select required value={p.stock} onChange={set('stock')}><Opts list={[['ready', 'Ready to ship (physical stock)'], ['made', 'Made to order']]} /></select></Field>
            {p.stock === 'ready' && <Field req label="Units in stock"><input required type="number" min="0" step="1" value={p.inventory} onChange={set('inventory')} /></Field>}
            {p.stock === 'ready' && <Field label="When stock reaches 0"><select value={p.whenSoldOut || 'soldout'} onChange={set('whenSoldOut')}><option value="soldout">Show “Sold out”</option><option value="made">Sell as made to order</option></select></Field>}
            <Field label="Status" hint={p.status === 'draft' ? 'Not visible on the website' : ''}><select value={p.status} onChange={set('status')}><option value="draft">Draft (hidden)</option><option value="active">Active (visible)</option><option value="archived">Archived</option></select></Field>
          </div>

          <h4>Details</h4>
          <Field label="Description"><textarea rows="3" value={p.description} onChange={set('description')} /></Field>
          <div className="ed-grid three">
            <Field label="Gold weight"><input value={p.goldWeight || ''} onChange={set('goldWeight')} placeholder="e.g. 3.2 g" /></Field>
            <Field label="Band width"><input value={p.bandWidth || ''} onChange={set('bandWidth')} placeholder="e.g. 1.8 mm" /></Field>
          </div>
          {RING_CATS.includes(p.category) && (
            <div className="ed-grid three">
              <Field label="Smallest ring size"><select value={p.sizeFrom || ''} onChange={set('sizeFrom')}><Opts list={RING_SIZES.map(([s]) => [s, s])} empty="F (all sizes)" /></select></Field>
              <Field label="Largest ring size"><select value={p.sizeTo || ''} onChange={set('sizeTo')}><Opts list={RING_SIZES.map(([s]) => [s, s])} empty="Z (all sizes)" /></select></Field>
            </div>
          )}

          <h4>Google (SEO)</h4>
          <Field label="SEO title" hint={`${(p.seoTitle || '').length} of about 60 characters. Leave empty to use the product name.`}><input maxLength={90} value={p.seoTitle || ''} onChange={set('seoTitle')} /></Field>
          <Field label="SEO description" hint={`${(p.seoDescription || '').length} of about 155 characters. Leave empty to use the description.`}><textarea rows="2" maxLength={300} value={p.seoDescription || ''} onChange={set('seoDescription')} /></Field>
        </div>
        <div className="panel-foot">{err && <p className="ad-err">{err}</p>}<button type="button" className="ad-btn" onClick={onClose}>Cancel</button><button className="ad-btn primary" disabled={busy > 0}>{busy > 0 ? 'Uploading…' : isNew ? (p.status === 'active' ? 'Create product' : 'Save draft') : 'Save changes'}</button></div>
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
  const [note, setNote] = useState('');

  useEffect(() => { api('/products').then(setItems); }, []);
  const list = useMemo(() => items.filter((p) => (show === 'all' || p.status === show) && (!cat || p.category === cat) && (!q || `${p.name} ${p.sku}`.toLowerCase().includes(q.toLowerCase()))), [items, q, cat, show]);

  const quickStock = async (p, delta) => {
    const saved = await api(`/products/${p.slug}`, { method: 'PUT', body: { inventory: Math.max(0, (p.inventory || 0) + delta) } });
    setItems((xs) => xs.map((x) => (x.slug === p.slug ? saved : x)));
  };
  const setStatus = async (p, status) => {
    if (status === 'archived' && !confirm(`Archive ${p.name}? It will be hidden from the store. You can restore it later.`)) return;
    try {
      const saved = await api(`/products/${p.slug}`, { method: 'PUT', body: { status } });
      setItems((xs) => xs.map((x) => (x.slug === p.slug ? saved : x)));
      setNote(status === 'draft' ? `${p.name} restored as a draft. Open it and set the status to Active to show it in the store.` : '');
    } catch (e) { alert(e.message); }
  };
  const remove = async (p) => {
    if (!confirm(`Delete ${p.name} (${p.sku}) permanently? This cannot be undone. Past orders keep their details.`)) return;
    try { await api(`/products/${p.slug}`, { method: 'DELETE' }); setItems((xs) => xs.filter((x) => x.slug !== p.slug)); } catch (e) { alert(e.message); }
  };
  // Two products saved with the same SKU before the check existed are marked, so they can be fixed.
  const dupes = useMemo(() => { const n = {}; items.forEach((p) => { const k = (p.sku || '').trim().toLowerCase(); if (k) n[k] = (n[k] || 0) + 1; }); return new Set(Object.keys(n).filter((k) => n[k] > 1)); }, [items]);
  const totalUnits = items.filter((p) => p.stock === 'ready' && p.status === 'active').reduce((n, p) => n + (p.inventory || 0), 0);

  return (
    <>
      <div className="ad-head">
        <div><h1>Products & stock</h1><p className="ad-muted">{items.filter((p) => p.status === 'active').length} active products · {totalUnits} ready-to-ship units in Australia</p></div>
        <button className="ad-btn primary" onClick={() => setEdit({})}>+ Add product</button>
      </div>
      {note && <p className="ad-note">{note} <button className="ad-link" onClick={() => { setNote(''); setShow('draft'); }}>Show drafts</button></p>}
      <div className="card-ad flush">
        <div className="tbl-tools">
          <input placeholder="Search name or SKU…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{Object.entries(CATEGORIES).filter(([c]) => items.some((p) => p.category === c)).map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select>
          <select value={show} onChange={(e) => setShow(e.target.value)}><option value="active">Active</option><option value="draft">Drafts</option><option value="archived">Archived</option><option value="all">All</option></select>
        </div>
        <table className="tbl cards prod hover">
          <thead><tr><th></th><th>Product</th><th>Category</th><th>Diamond</th><th>Availability</th><th>Stock</th><th className="num">Price</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.slug}>
                <td data-l=""><img className="tbl-img" src={`${p.image}${p.image?.includes('unsplash') ? '?w=90&h=90&fit=crop' : ''}`} alt="" /></td>
                <td data-l="Product" onClick={() => setEdit(p)} className="clickable"><b>{p.name}</b>{p.video && <span className="badge purple sm">▶ {p.videos?.length > 1 ? `${p.videos.length} videos` : 'Video'}</span>}{dupes.has((p.sku || '').trim().toLowerCase()) && <span className="badge red sm">Duplicate SKU</span>}<small className="block ad-muted">{p.sku}{p.status !== 'active' && ` · ${p.status}`}</small></td>
                <td data-l="Category" className="cap">{p.category}</td>
                <td data-l="Diamond" className="cap">{p.carat ? `${Number(p.carat).toFixed(2)}ct ${p.shape} · ${p.stoneChoice ? 'lab / natural' : p.origin}` : '—'}</td>
                <td data-l="Availability">{p.stock === 'ready' && !p.inventory ? <span className={`badge ${p.whenSoldOut === 'made' ? 'grey' : 'red'}`}>{p.whenSoldOut === 'made' ? 'Made to order' : 'Sold out'}</span> : p.stock === 'ready' ? <span className="badge green">Ready to ship</span> : <span className="badge grey">Made to order</span>}</td>
                <td data-l="Stock">
                  {p.stock === 'ready' ? (
                    <div className="stepper">
                      <button onClick={() => quickStock(p, -1)} aria-label="Decrease stock">−</button>
                      <b className={p.inventory <= 2 ? 'down' : ''}>{p.inventory}</b>
                      <button onClick={() => quickStock(p, 1)} aria-label="Increase stock">+</button>
                    </div>
                  ) : <span className="ad-muted">—</span>}
                </td>
                <td data-l="Price" className="num">{aud(p.price)}</td>
                <td data-l="" className="actions"><button className="ad-link" onClick={() => setEdit(p)}>Edit</button>{p.status === 'archived' ? <button className="ad-link" onClick={() => setStatus(p, 'draft')}>Restore</button> : <button className="ad-link muted" onClick={() => setStatus(p, 'archived')}>Archive</button>}<button className="ad-link danger" onClick={() => remove(p)}>Delete</button></td>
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
