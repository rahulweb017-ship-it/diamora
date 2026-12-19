import { createContext, useContext, useEffect, useState } from 'react';

// Bag + wishlist kept in localStorage for the sample. Swap for a real cart API / Shopify later.
const Ctx = createContext(null);
// Saved product cards (wishlist, recently viewed) get today's price and photo; removed products drop out.
export const freshCards = (list) => fetch('/api/products').then((r) => r.json()).then(({ items }) => list.map((c) => items.find((p) => p.slug === c.slug)).filter(Boolean)).catch(() => list);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export function StoreProvider({ children }) {
  const [bag, setBag] = useState(() => load('dia-bag', []));
  const [wish, setWish] = useState(() => load('dia-wish', []));
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [custToken, setCustToken] = useState(() => localStorage.getItem('dia-cust') || '');
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    if (!custToken) { setCustomer(null); return; }
    fetch('/api/account', { headers: { Authorization: `Bearer ${custToken}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => setCustomer(d.customer))
      .catch(() => { localStorage.removeItem('dia-cust'); setCustToken(''); });
  }, [custToken]);
  const signIn = (token, c) => { localStorage.setItem('dia-cust', token); setCustomer(c); setCustToken(token); };
  const signOut = () => { fetch('/api/account/logout', { method: 'POST', headers: { Authorization: `Bearer ${custToken}` } }); localStorage.removeItem('dia-cust'); setCustToken(''); setCustomer(null); };

  useEffect(() => localStorage.setItem('dia-bag', JSON.stringify(bag)), [bag]);
  useEffect(() => localStorage.setItem('dia-wish', JSON.stringify(wish)), [wish]);
  useEffect(() => { if (wish.length) freshCards(wish).then(setWish); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2400); return () => clearTimeout(t); }, [toast]);

  const addToBag = (item) => {
    const key = `${item.slug}-${item.stone || ''}-${item.metal}-${item.purity}-${item.size || ''}`;
    setBag((b) => (b.some((x) => x.key === key) ? b.map((x) => (x.key === key ? { ...x, qty: x.qty + 1 } : x)) : [...b, { ...item, key, qty: 1 }]));
    setBagOpen(true);
  };
  const removeFromBag = (key) => setBag((b) => b.filter((x) => x.key !== key));
  const clearBag = () => setBag([]);
  const setQty = (key, qty) => setBag((b) => b.map((x) => (x.key === key ? { ...x, qty: Math.max(1, qty) } : x)));

  const isWished = (slug) => wish.some((w) => w.slug === slug);
  const toggleWish = (p) => {
    const on = isWished(p.slug);
    setWish((w) => (on ? w.filter((x) => x.slug !== p.slug) : [...w, p]));
    setToast(on ? 'Removed from wishlist' : `${p.name} saved to wishlist`);
  };

  const bagCount = bag.reduce((n, x) => n + x.qty, 0);
  const subtotal = bag.reduce((n, x) => n + x.price * x.qty, 0);

  return (
    <Ctx.Provider value={{ bag, bagCount, subtotal, addToBag, removeFromBag, setQty, clearBag, bagOpen, setBagOpen, wish, isWished, toggleWish, toast, setToast, customer, custToken, signIn, signOut, setCustomer }}>
      {children}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
