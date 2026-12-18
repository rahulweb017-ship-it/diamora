import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [data, setData] = useState({ count: 0, items: [] });
  useEffect(() => {
    fetch(`/api/products?q=${encodeURIComponent(q)}`).then((r) => r.json()).then(setData).catch(() => {});
  }, [q]);
  return (
    <main className="container shop">
      <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / Search</nav>
      <h1 className="page-title">Results for “{q}”</h1>
      <p className="muted">{data.count} {data.count === 1 ? 'piece' : 'pieces'} found</p>
      <div className="product-grid" style={{ marginTop: 24 }}>
        {data.items.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {data.count === 0 && <p>Try a shape like “oval”, a style like “halo”, or <Link className="link" to="/shop/engagement">browse engagement rings</Link>.</p>}
    </main>
  );
}
