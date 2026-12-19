import { createContext, useContext, useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { api, token } from './api.jsx';
import Dashboard from './Dashboard.jsx';
import Products from './Products.jsx';
import Orders from './Orders.jsx';
import { Customers, Enquiries, Settings } from './More.jsx';
import Customer from './Customer.jsx';
import Discounts from './Discounts.jsx';
import Buyback from './Buyback.jsx';
import Team from './Team.jsx';
import Content from './Content.jsx';
import Promotions from './Promotions.jsx';
import './admin.css';

const MeCtx = createContext(null);
export const useMe = () => useContext(MeCtx);

const ICONS = {
  dashboard: 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z',
  orders: 'M5 8h14l-1 13H6L5 8Z M9 8V6a3 3 0 0 1 6 0v2',
  products: 'M12 2 3 9l9 13 9-13-9-7Z M3 9h18',
  customers: 'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0Z M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
  enquiries: 'M4 5h16v11H8l-4 4z',
  discounts: 'M20 12 12 20 4 12V4h8z M8 8h.01',
  promotions: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z M15 9a3 3 0 0 1 0 6 M18 6a7 7 0 0 1 0 12',
  buyback: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4',
  content: 'M3 5h18v14H3z M3 15l5-5 4 4 3-3 6 6',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  team: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M2 20c1-3.5 3.6-5 7-5s6 1.5 7 5 M16 4a3 3 0 0 1 0 6 M18 15c2 .6 3.4 2.2 4 5',
};
// [path, label, permission, element, icon]
const SECTIONS = [
  ['', 'Dashboard', 'dashboard', <Dashboard />],
  ['orders', 'Orders', 'orders', <Orders />],
  ['products', 'Products & stock', 'products', <Products />],
  ['customers', 'Customers', 'customers', <Customers />],
  ['enquiries', 'Enquiries & bookings', 'enquiries', <Enquiries />],
  ['promotions', 'Promotions', 'discounts', <Promotions />, 'promotions'],
  ['discounts', 'Discount codes', 'discounts', <Discounts />],
  ['buyback', 'Lifetime Buyback', 'buyback', <Buyback />],
  ['content', 'Homepage slider', 'content', <Content />],
  ['settings', 'Payments & settings', 'settings', <Settings />],
  ['team', 'Team & permissions', 'team', <Team />],
];

const Ico = ({ d }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={d} /></svg>;

function Login({ onIn }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw }) });
    const d = await r.json();
    if (!r.ok) return setErr(d.error);
    sessionStorage.setItem('dia-admin', d.token);
    onIn();
  };
  return (
    <div className="ad-login">
      <form onSubmit={submit}>
        <div className="ad-logo">DIAMORA<small>Admin</small></div>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus autoComplete="username" /></label>
        <label>Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
        {err && <p className="ad-err">{err}</p>}
        <button className="ad-btn primary wide">Sign in</button>
        <p className="ad-hint">Demo logins are listed in the project README.</p>
        <Link to="/" className="ad-link">← Back to store</Link>
      </form>
    </div>
  );
}

function NoAccess() {
  return <div className="card-ad"><h3>No access</h3><p className="ad-muted">Your account doesn’t include this section. Ask the store owner to update your permissions.</p></div>;
}

export default function Admin() {
  const [me, setMe] = useState(null);
  const [authed, setAuthed] = useState(!!token());
  const [menu, setMenu] = useState(false);

  useEffect(() => { if (authed) api('/me').then(setMe).catch(() => setAuthed(false)); }, [authed]);
  if (!authed) return <Login onIn={() => setAuthed(true)} />;
  if (!me) return null;

  const can = (p) => me.user.permissions.includes(p);
  const allowed = SECTIONS.filter(([, , p]) => can(p));
  const logout = () => { sessionStorage.removeItem('dia-admin'); setMe(null); setAuthed(false); };
  const initials = me.user.name.split(' ').map((x) => x[0]).join('').slice(0, 2);

  return (
    <MeCtx.Provider value={{ ...me, can }}>
      <div className="ad">
        <aside className={`ad-side ${menu ? 'open' : ''}`}>
          <div className="ad-logo">DIAMORA<small>Admin</small></div>
          <nav>
            {allowed.map(([to, label, p, , icon]) => (
              <NavLink key={label} to={`/admin/${to}`} end={to === ''} onClick={() => setMenu(false)}><Ico d={ICONS[icon || p]} />{label}</NavLink>
            ))}
          </nav>
          <div className="ad-side-foot">
            {can('team') && /^(localhost|127\.)/.test(location.hostname) && <button className="ad-link" onClick={async () => { if (confirm('Reset all demo data (products, orders, slides, team) to the original sample?')) { await api('/reset-demo', { method: 'POST' }); location.reload(); } }}>Reset demo data</button>}
            <Link className="ad-link" to="/" target="_blank">View store ↗</Link>
          </div>
        </aside>
        {menu && <div className="ad-scrim mobile" onClick={() => setMenu(false)} />}
        <div className="ad-main">
          <header className="ad-top">
            <button className="ad-burger" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
            <span className="ad-muted">DIAMORA PTY LTD</span>
            <span className="ad-env">Demo data</span>
            <div className="ad-user">
              <span className="avatar">{initials}</span>
              <span><b>{me.user.name}</b><small>{me.roles[me.user.role]?.[0] || 'Custom role'}</small></span>
              <button className="ad-link muted" onClick={logout}>Sign out</button>
            </div>
          </header>
          <div className="ad-body">
            <Routes>
              {SECTIONS.map(([path, , p, el]) => (
                <Route key={path || 'home'} {...(path ? { path } : { index: true })} element={can(p) ? el : path === '' && allowed[0] ? <Navigate to={`/admin/${allowed[0][0]}`} replace /> : <NoAccess />} />
              ))}
              <Route path="customers/:email" element={can('customers') ? <Customer /> : <NoAccess />} />
            </Routes>
          </div>
        </div>
      </div>
    </MeCtx.Provider>
  );
}
