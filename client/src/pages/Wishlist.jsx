import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { useStore } from '../store.jsx';

export default function Wishlist() {
  const { wish } = useStore();
  return (
    <main className="container shop">
      <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / Wishlist</nav>
      <h1 className="page-title">Your Wishlist</h1>
      {wish.length ? (
        <div className="product-grid" style={{ marginTop: 24 }}>{wish.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      ) : (
        <div className="empty">
          <p className="muted">Tap the ♡ on any piece to save it here.</p>
          <Link to="/shop/engagement" className="btn">Explore engagement rings</Link>
        </div>
      )}
    </main>
  );
}
