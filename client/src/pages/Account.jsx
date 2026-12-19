import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { aud } from '../components/ProductCard.jsx';
import { img } from '../images.js';
import { metalLine } from '../rules.js';
import Privileges from './Privileges.jsx';

const STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
const STATUS = { paid: 'Confirmed', processing: 'Being crafted', shipped: 'Shipped', delivered: 'Delivered', refunded: 'Refunded', pending_payment: 'Awaiting payment', cancelled: 'Cancelled' };
const post = (url, body, token) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) }).then(async (r) => ({ ok: r.ok, d: await r.json() }));

function AuthForms() {
  const { signIn } = useStore();
  const [mode, setMode] = useState('join');
  const [f, setF] = useState({ name: '', email: '', password: '', marketing: false });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [params] = useSearchParams();
  const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const { ok, d } = await post(mode === 'join' ? '/api/account/register' : '/api/account/login', f).catch(() => ({ ok: false, d: { error: 'Something went wrong. Please try again.' } }));
    setBusy(false);
    if (!ok) return setErr(d.error);
    signIn(d.token, d.customer);
    if (params.get('next')) nav(params.get('next'));
  };

  return (
    <main className="container shop account-auth">
      <div className="auth-card">
        <div className="auth-tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'join'} className={mode === 'join' ? 'on' : ''} onClick={() => { setMode('join'); setErr(''); }}>Create account</button>
          <button role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'on' : ''} onClick={() => { setMode('in'); setErr(''); }}>Sign in</button>
        </div>
        <form onSubmit={submit} className="auth-form">
          <h1 className="page-title">{mode === 'join' ? 'Join DIAMORA' : 'Welcome back'}</h1>
          <p className="muted">{mode === 'join' ? 'Track orders, save your wishlist and check out faster.' : 'Sign in to see your orders and saved details.'}</p>
          {mode === 'join' && <label>Full name<input required value={f.name} onChange={set('name')} autoComplete="name" /></label>}
          <label>Email<input required type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
          <label>Password<input required type="password" minLength={mode === 'join' ? 8 : undefined} value={f.password} onChange={set('password')} autoComplete={mode === 'join' ? 'new-password' : 'current-password'} />{mode === 'join' && <small className="muted">At least 8 characters</small>}</label>
          {mode === 'join' && <label className="check"><input type="checkbox" checked={f.marketing} onChange={set('marketing')} /> Email me new collections and private offers (unsubscribe anytime)</label>}
          {err && <p className="form-err">{err}</p>}
          <button className="btn wide" disabled={busy}>{busy ? 'Please wait…' : mode === 'join' ? 'Create account' : 'Sign in'}</button>
          {mode === 'join' && <p className="muted small">By creating an account you agree to our Terms and Privacy Policy.</p>}
        </form>
        <ul className="auth-perks">
          <li>✦ Order tracking & history</li><li>✦ Saved addresses for faster checkout</li><li>✦ Members-only previews and offers</li><li>✦ Your Lifetime Buyback amounts and requests</li>
        </ul>
      </div>
    </main>
  );
}

function Dashboard() {
  const { customer, custToken, signOut, setCustomer, wish } = useStore();
  const [orders, setOrders] = useState(null);
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'orders';
  const setTab = (t) => setParams(t === 'orders' ? {} : { tab: t });
  const [requests, setRequests] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [f, setF] = useState({ name: customer.name, phone: customer.phone || '', marketing: customer.marketing, ...{ address: '', city: '', state: 'NSW', postcode: '', ...customer.address } });
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetch('/api/account', { headers: { Authorization: `Bearer ${custToken}` } }).then((r) => r.json()).then((d) => { setOrders(d.orders || []); setRequests(d.requests || []); setStatuses(d.statuses || {}); }); }, [custToken]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = async (e) => {
    e.preventDefault();
    const r = await fetch('/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${custToken}` }, body: JSON.stringify({ name: f.name, phone: f.phone, marketing: f.marketing, address: { address: f.address, city: f.city, state: f.state, postcode: f.postcode } }) });
    if (r.ok) { setCustomer(await r.json()); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  };

  return (
    <main className="container shop account">
      <div className="acct-head">
        <div><p className="eyebrow">My account</p><h1 className="page-title">Hello, {customer.name.split(' ')[0]}</h1></div>
        <button className="btn btn-outline" onClick={signOut}>Sign out</button>
      </div>
      <div className="acct-tabs">
        {[['orders', 'Orders'], ['privileges', 'My Lifetime Privileges'], ['details', 'Details & address'], ['wishlist', `Wishlist (${wish.length})`]].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'orders' && (orders === null ? <p className="muted">Loading…</p> : orders.length === 0 ? (
        <div className="acct-empty"><p>No orders yet.</p><Link to="/shop/engagement" className="btn">Start shopping</Link></div>
      ) : orders.map((o) => (
        <div key={o.id} className="acct-order">
          <div className="ao-head"><b>{o.id}</b><span className="muted">{new Date(o.createdAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}</span><span className={`ao-status s-${o.status}`}>{STATUS[o.status] || o.status}</span><b className="ao-total">{aud(o.total)}</b></div>
          {o.items.map((l, i) => (
            <div key={i} className="ao-line"><img src={img(l.image, 120, 120)} alt="" /><span>{l.name}<small>{l.stone ? `${l.stone === 'lab' ? 'Lab Grown' : 'Natural'} · ` : ''}{metalLine(l.metal, l.purity)}{l.size ? ` · Size ${l.size}` : ''}</small></span></div>
          ))}
          {o.tracking && <p className="small">Tracking: <b>{o.tracking}</b></p>}
        </div>
      )))}

      {tab === 'privileges' && (orders === null ? <p className="muted">Loading…</p> : <Privileges orders={orders} requests={requests} statuses={statuses} token={custToken} onRequest={(r) => setRequests([r, ...requests])} />)}

      {tab === 'details' && (
        <form className="acct-form" onSubmit={save}>
          <label>Full name<input value={f.name} onChange={set('name')} /></label>
          <label>Email<input value={customer.email} disabled /></label>
          <label>Phone<input value={f.phone} onChange={set('phone')} autoComplete="tel" /></label>
          <label className="full">Street address<input value={f.address} onChange={set('address')} autoComplete="street-address" /></label>
          <label>Suburb<input value={f.city} onChange={set('city')} /></label>
          <label>State<select value={f.state} onChange={set('state')}>{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Postcode<input value={f.postcode} onChange={set('postcode')} inputMode="numeric" maxLength={4} /></label>
          <label className="check full"><input type="checkbox" checked={!!f.marketing} onChange={set('marketing')} /> Email me new collections and private offers</label>
          <div className="full"><button className="btn">{saved ? '✓ Saved' : 'Save details'}</button></div>
        </form>
      )}

      {tab === 'wishlist' && (wish.length ? <p><Link to="/wishlist" className="btn">View {wish.length} saved pieces</Link></p> : <p className="muted">Tap ♡ on any piece to save it here.</p>)}
    </main>
  );
}

export default function Account() {
  const { customer, custToken } = useStore();
  if (custToken && !customer) return <main className="container shop"><p className="muted">Loading…</p></main>;
  return customer ? <Dashboard /> : <AuthForms />;
}
