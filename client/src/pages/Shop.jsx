import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { ShapeIcon, StyleIcon } from '../components/Icons.jsx';
import { IMG, img } from '../images.js';

const SHAPES = ['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant'];
export const WED_STYLES = [['classic', 'Classic'], ['pave', 'Pavé'], ['eternity', 'Eternity'], ['curved', 'Curved'], ['mens-classic', 'Men’s classic'], ['mens-textured', 'Men’s textured'], ['mens-diamond', 'Men’s diamond']];
export const STYLES = [['solitaire', 'Solitaire'], ['halo', 'Halo'], ['side-accent', 'Side Accent'], ['unique', 'Unique'], ['toi-et-moi', 'Toi et Moi'], ['trilogy', 'Trilogy'], ['bridal-set', 'Bridal Set'], ['hidden-halo', 'Hidden Halo'], ['cluster', 'Cluster'], ['mens', 'Men’s'], ['gemstone', 'Gemstone']];
const FILTERS = {
  style: ['Style', STYLES],
  origin: ['Stone type', [['lab', 'Lab Grown'], ['natural', 'Natural']]],
  shape: ['Shape', SHAPES.map((s) => [s, s[0].toUpperCase() + s.slice(1)])],
  metal: ['Metal', [['yellow', 'Yellow gold'], ['white', 'White gold'], ['rose', 'Rose gold'], ['mixed', 'Mixed metal']]],
  stock: ['Availability', [['ready', 'Ready to ship'], ['made', 'Made to order']]],
  price: ['Price', [['0-1500', 'Under $1,500'], ['0-2500', 'Under $2,500'], ['2500-3500', '$2,500 – $3,500'], ['3500-5000', '$3,500 – $5,000'], ['5000-', '$5,000 +']]],
};
const META = {
  engagement: ['Engagement Rings', 'Certified lab grown and natural diamonds, handcrafted in solid gold.', IMG.hand],
  wedding: ['Wedding Rings', 'Classic and diamond bands designed to sit perfectly with your ring.', IMG.bands],
  earrings: ['Earrings', 'Diamond studs, drops and hoops for every day and every occasion.', IMG.cat.Earrings],
  necklaces: ['Necklaces & Chains', 'Pendants, bar necklaces and fine gold chains.', IMG.necklaceModel],
  diamonds: ['Diamonds', 'Certified lab grown and natural diamonds, in every shape, set in solid gold.', IMG.looseShapes],
  new: ['New Arrivals', 'The latest DIAMORA designs, fresh from our workshop.', IMG.necklaceModel],
  sale: ['Sale', 'Limited-time offers on selected pieces. Prices shown include the discount and GST.', IMG.necklaceModel],
  bracelets: ['Bracelets', 'Tennis bracelets and fine chains to layer or wear alone.', IMG.cat.Bracelets],
};

// Picture tiles under the heading: each a quick filter for that page.
const MET = [['Yellow Gold', 'metal=yellow'], ['White Gold', 'metal=white'], ['Rose Gold', 'metal=rose']];
const STONE = [['Lab Grown', 'origin=lab'], ['Natural', 'origin=natural']];
const TILES = {
  engagement: [['Solitaire', 'style=solitaire'], ['Halo', 'style=halo'], ['Trilogy', 'style=trilogy'], ['Toi et Moi', 'style=toi-et-moi'], ['Bridal Set', 'style=bridal-set'], ...MET, ['Lab Grown', 'origin=lab']],
  wedding: [['Classic', 'style=classic'], ['Pavé', 'style=pave'], ['Eternity', 'style=eternity'], ['Curved', 'style=curved'], ['Men’s', 'style=mens-classic'], ...MET],
  earrings: [['Studs', 'style=studs'], ['Drops', 'style=drops'], ['Hoops', 'style=hoops'], ...MET, ...STONE],
  necklaces: [['Pendants', 'style=pendant'], ['Bar Necklaces', 'style=bar'], ['Chains', 'style=chain'], ...MET, ...STONE],
  bracelets: [['Tennis', 'style=tennis'], ...MET, ...STONE],
  diamonds: [['Lab Grown', 'origin=lab'], ['Natural', 'origin=natural'], ['Round', 'shape=round'], ['Oval', 'shape=oval'], ['Emerald', 'shape=emerald'], ['Pear', 'shape=pear'], ['Princess', 'shape=princess'], ['Cushion', 'shape=cushion'], ['Marquise', 'shape=marquise'], ['Radiant', 'shape=radiant']],
  new: [['Engagement', 'category=engagement'], ['Wedding', 'category=wedding'], ['Earrings', 'category=earrings'], ['Necklaces', 'category=necklaces']],
};

function TileRow({ category }) {
  const list = TILES[category];
  const [pics, setPics] = useState({});
  useEffect(() => {
    if (!list) return;
    const base = category === 'new' ? 'new=1' : category === 'sale' ? 'sale=1' : category === 'diamonds' ? 'category=engagement' : `category=${category}`;
    Promise.all(list.map(([l, f]) => fetch(`/api/products?${base}&${f}`).then((r) => r.json()).then((d) => [l, d.items[0]?.image ?? null]).catch(() => [l, null])))
      .then((r) => setPics(Object.fromEntries(r)));
  }, [category]);
  if (!list) return null;
  const shown = list.filter(([l]) => pics[l] !== undefined ? pics[l] : true);
  return (
    <section className="container plp-tiles" aria-label="Shop by">
      {shown.map(([l, f]) => (
        <Link key={l} to={`/shop/${category}?${f}`} className="plp-tile">
          <span>{pics[l] && <img src={img(pics[l], 300, 240)} alt="" loading="lazy" />}</span>
          <b>{l}</b>
        </Link>
      ))}
      <Link to={`/shop/${category}`} className="plp-tile all"><span><em>→</em></span><b>Shop all</b></Link>
    </section>
  );
}

export default function Shop() {
  const { category = 'engagement' } = useParams();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ count: 0, items: [] });
  const [drawer, setDrawer] = useState(false);
  const [title, sub, banner] = META[category] || META.engagement;

  useEffect(() => {
    const q = new URLSearchParams(params);
    if (category === 'sale') q.set('sale', '1');
    else if (category === 'new') q.set('new', '1');
    else if (category === 'diamonds') q.set('category', 'engagement');
    else if (META[category]) q.set('category', category);
    fetch(`/api/products?${q}`).then((r) => r.json()).then(setData).catch(() => {});
  }, [params, category]);

  const toggle = (key, val) => {
    const next = new URLSearchParams(params);
    next.get(key) === val || !val ? next.delete(key) : next.set(key, val);
    setParams(next);
  };
  const active = [...params.entries()].filter(([k]) => k in FILTERS);
  const labelOf = (k, v) => FILTERS[k][1].find(([x]) => x === v)?.[1] || v;

  return (
    <main>
      <section className="plp-banner">
        <img src={img(banner, 1800, 500)} alt="" />
        <div className="container plp-banner-copy">
          <nav className="crumbs light" aria-label="Breadcrumb"><Link to="/">Home</Link> / {title}</nav>
          <h1>{title}</h1>
          <p>{sub}</p>
        </div>
      </section>

      <TileRow category={category} />

      <div className="container shop">
        {category === 'engagement' && (
          <div className="quick-shapes">
            {SHAPES.map((s) => (
              <button key={s} className={params.get('shape') === s ? 'on' : ''} onClick={() => toggle('shape', s)}>
                <ShapeIcon shape={s} size={26} /><span>{s}</span>
              </button>
            ))}
          </div>
        )}

        <div className="shop-head">
          <p className="muted">{data.count} designs</p>
          <div className="shop-tools">
            <button className="btn btn-outline filter-btn" onClick={() => setDrawer(true)}>Filters{active.length ? ` (${active.length})` : ''}</button>
            <select value={params.get('sort') || ''} onChange={(e) => toggle('sort', e.target.value)} aria-label="Sort">
              <option value="">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </div>

        {active.length > 0 && (
          <div className="chips">
            {active.map(([k, v]) => <button key={k} className="chip" onClick={() => toggle(k, v)}>{labelOf(k, v)} ✕</button>)}
            <button className="link" onClick={() => setParams({})}>Clear all</button>
          </div>
        )}

        <div className="shop-grid">
          <div className={`drawer-backdrop ${drawer ? 'open' : ''} only-sm`} onClick={() => setDrawer(false)} />
          <aside className={`filters ${drawer ? 'open' : ''}`}>
            <div className="drawer-head"><strong>Filters</strong><button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close filters">✕</button></div>
            {Object.entries(FILTERS).filter(([key]) => key !== 'style' || ['engagement', 'wedding', 'diamonds'].includes(category)).map(([key, [legend, base]]) => [key, [legend, key === 'style' && category === 'wedding' ? WED_STYLES : base]]).map(([key, [legend, opts]]) => (
              <fieldset key={key} className={key === 'style' ? 'style-filter' : ''}>
                <legend>{legend}</legend>
                {opts.map(([v, label]) => (
                  <label key={v} className="check">
                    <input type="checkbox" checked={params.get(key) === v} onChange={() => toggle(key, v)} /> {key === 'style' && <StyleIcon style={v} />}{label}
                  </label>
                ))}
              </fieldset>
            ))}
            <button className="btn wide drawer-done" onClick={() => setDrawer(false)}>Show {data.count} results</button>
          </aside>
          <div className="product-grid three">
            {data.items.map((p) => <ProductCard key={p.id} p={p} />)}
            {data.items.length === 0 && <p className="muted">No designs match these filters. <button className="link" onClick={() => setParams({})}>Clear filters</button></p>}
          </div>
        </div>
      </div>
    </main>
  );
}
