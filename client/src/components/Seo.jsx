import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Page title and description for every page. The wording comes from the server (server/seo.js), so both always match.
export function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith('/admin')) { document.title = 'DIAMORA Admin'; return; }
    let on = true;
    const tag = (sel, make) => { let el = document.head.querySelector(sel); if (!el) { el = make(); document.head.append(el); } return el; };
    const make = (t, a) => () => Object.assign(document.createElement(t), a);
    fetch(`/api/seo?path=${encodeURIComponent(pathname)}`).then((r) => r.json()).then((m) => {
      if (!on || !m.title) return;
      document.title = m.title;
      tag('meta[name="description"]', make('meta', { name: 'description' })).content = m.description;
      const c = document.head.querySelector('link[rel="canonical"]');
      if (m.canonical) tag('link[rel="canonical"]', make('link', { rel: 'canonical' })).href = m.canonical; else c?.remove();
      const r = document.head.querySelector('meta[name="robots"]');
      if (m.noindex) tag('meta[name="robots"]', make('meta', { name: 'robots' })).content = 'noindex'; else r?.remove();
    }).catch(() => {});
    return () => { on = false; };
  }, [pathname]);
  return null;
}

export function NotFound() {
  return (
    <main className="container nf">
      <p className="eyebrow">Error 404</p>
      <h1 className="page-title">Page not found</h1>
      <p className="muted">The page may have moved, or the link may be wrong. These will get you back on track:</p>
      <div className="nf-links">
        {[['Engagement rings', '/shop/engagement'], ['Wedding rings', '/shop/wedding'], ['Earrings', '/shop/earrings'], ['Necklaces', '/shop/necklaces'], ['Bracelets', '/shop/bracelets'], ['Design your own', '/design-your-own']].map(([l, to]) => <Link key={to} to={to}>{l}<span>→</span></Link>)}
      </div>
      <p><Link to="/" className="btn">Back to home</Link> <Link to="/contact" className="btn btn-outline">Contact us</Link></p>
    </main>
  );
}
