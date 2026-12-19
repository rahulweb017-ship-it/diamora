import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Stripe from 'stripe';
import { linePrice, stoneOptions, promoLive, promoApplies, publicPromo } from './pricing.js';
import { load, save, reset, log, PERMISSIONS, ROLES, hashPassword, checkPassword } from './db.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Uploaded media (local disk for the demo; production would use S3/Cloudinary + CDN)
const UPLOADS = path.join(import.meta.dirname, 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });
app.use('/uploads', express.static(UPLOADS, { maxAge: '30d', setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff') }));

const db = () => load();
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || '';
const stripe = STRIPE_KEY ? new Stripe(STRIPE_KEY) : null;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const sessions = new Map(); // token -> user id (in memory; use a session store / JWT in production)

/* ---------------- Public: catalogue ---------------- */
app.get('/api/products', (req, res) => {
  const { category, shape, origin, metal, stock, maxPrice, sort, q, style, price } = req.query;
  const [pMin, pMax] = String(price || '').split('-').map((n) => (n === '' || n === undefined ? null : Number(n)));
  const styleKey = (s) => String(s || '').toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-');
  const terms = (q || '').toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (p) => `${p.name} ${p.category} ${p.shape} ${p.style} ${p.origin === 'lab' ? 'lab grown lab-grown labgrown lab-created lab' : p.origin} ${p.metal} gold diamond ring`.toLowerCase();
  let list = db().products.filter(
    (p) =>
      p.status === 'active' &&
      terms.every((t) => hay(p).includes(t.replace(/s$/, ''))) &&
      (!category || p.category === category) &&
      (!shape || p.shape === shape) &&
      (!style || styleKey(p.style) === style) &&
      (!origin || p.origin === origin || (p.stoneChoice && origin !== 'none')) &&
      (!metal || p.metals.includes(metal)) &&
      (!stock || p.stock === stock) &&
      (!maxPrice || p.price <= Number(maxPrice)) &&
      (!price || ((pMin == null || p.price >= pMin) && (pMax == null || p.price < pMax)))
  );
  list = list.map(decorate);
  if (req.query.sale) list = list.filter((p) => p.promo);
  if (req.query.new) list = list.filter((p) => p.newArrival);
  if (sort === 'price-asc') list = [...list].sort((a, b) => a.salePrice - b.salePrice);
  if (sort === 'price-desc') list = [...list].sort((a, b) => b.salePrice - a.salePrice);
  res.json({ count: list.length, items: list });
});

app.get('/api/products/:slug', (req, res) => {
  const p = db().products.find((x) => x.slug === req.params.slug && x.status === 'active');
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(decorate(p));
});

// Adds the promotions that apply to each stone option, plus the headline (default stone, 14K) sale price.
function decorate(p) {
  const promos = db().promotions.filter((x) => promoLive(x) && stoneOptions(p).concat(p.origin === 'none' ? ['none'] : []).some((st) => promoApplies(x, p, st))).map(publicPromo);
  const def = p.origin === 'none' ? 'none' : p.stoneChoice ? p.origin : p.origin;
  const lp = linePrice(db().promotions, p, def, '14K');
  return { ...p, promos, promo: publicPromo(lp.promo), salePrice: lp.price, wasPrice: lp.was };
}

app.get('/api/promotions/banner', (req, res) => res.json(db().promotions.filter((x) => promoLive(x) && x.banner).map((x) => x.banner)));

app.post('/api/enquiries', (req, res) => {
  const { name, email, message, type } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
  db().enquiries.unshift({ id: `ENQ-${Date.now().toString(36)}`, name, email, message: message || '', type: type || 'consultation', status: 'new', at: new Date().toISOString() });
  save();
  res.status(201).json({ ok: true });
});

app.get('/api/slides', (req, res) => res.json(db().slides.filter((s) => s.enabled)));

/* ---------------- Public: checkout ---------------- */
app.get('/api/checkout/config', (req, res) => {
  const { payments } = db().settings;
  const methods = Object.entries(payments).filter(([k, v]) => k !== 'mode' && v.enabled).map(([id, v]) => ({ id, label: v.label }));
  res.json({ mode: stripe ? payments.mode : 'demo', stripe: !!stripe, methods });
});

app.post('/api/discounts/check', (req, res) => {
  const d = db().discounts.find((x) => x.active && x.code.toLowerCase() === String(req.body?.code || '').toLowerCase());
  if (!d) return res.status(404).json({ error: 'Code not valid' });
  res.json(d);
});

function priceOrder(items, code) {
  const products = db().products;
  const lines = items.map((it) => {
    const p = products.find((x) => x.slug === it.slug);
    if (!p) throw new Error(`Unknown product ${it.slug}`);
    // Server is the source of truth for price: stone, purity and live promotions are re-applied here.
    const opts = stoneOptions(p);
    const stone = opts.length ? (opts.includes(it.stone) ? it.stone : opts[0]) : 'none';
    const purity = p.purity?.includes(it.purity) ? it.purity : '14K';
    const lp = linePrice(db().promotions, p, stone, purity);
    return { slug: p.slug, name: p.name, image: p.image, price: lp.price, was: lp.was, promo: lp.promo?.name || '', qty: Math.max(1, Number(it.qty) || 1), metal: it.metal, purity, stone, size: it.size || '' };
  });
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const d = code && db().discounts.find((x) => x.active && x.code.toLowerCase() === code.toLowerCase());
  const discount = d ? Math.round(d.type === 'percent' ? (subtotal * d.value) / 100 : Math.min(d.value, subtotal)) : 0;
  return { lines, subtotal, discount, total: subtotal - discount, code: d?.code || '' };
}

// Live quote so the checkout always shows what will actually be charged (promotions can start/end).
app.post('/api/checkout/quote', (req, res) => {
  try { res.json(priceOrder(req.body?.items || [], req.body?.code || '')); } catch (e) { res.status(400).json({ error: e.message }); }
});

app.post('/api/checkout', async (req, res) => {
  try {
    const { items = [], customer = {}, shipping = {}, method = 'card', code = '' } = req.body || {};
    if (!items.length) return res.status(400).json({ error: 'Your bag is empty' });
    if (!customer.name || !customer.email) return res.status(400).json({ error: 'Name and email are required' });
    if (!/^\d{4}$/.test(shipping.postcode || '')) return res.status(400).json({ error: 'Enter a valid 4-digit Australian postcode' });

    const priced = priceOrder(items, code);
    const acct = currentCustomer(req);
    const order = {
      id: `DIA-${1001 + db().orders.length}`,
      createdAt: new Date().toISOString(),
      status: 'pending_payment',
      paymentMethod: method,
      paymentRef: '',
      customer, shipping, customerId: acct?.id || null,
      items: priced.lines, subtotal: priced.subtotal, shippingFee: 0, discount: priced.discount, discountCode: priced.code, total: priced.total,
      tracking: '', notes: [],
    };
    db().orders.unshift(order);
    save();

    if (stripe) {
      // Real Stripe Checkout (test or live keys). Afterpay/Clearpay, Apple Pay & Google Pay are
      // turned on in the Stripe dashboard and appear automatically for AUD.
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        currency: 'aud',
        customer_email: customer.email,
        line_items: priced.lines.map((l) => ({ quantity: l.qty, price_data: { currency: 'aud', unit_amount: l.price * 100, product_data: { name: `${l.name} — ${l.metal} ${l.purity}${l.size ? ` size ${l.size}` : ''}` } } })),
        discounts: undefined,
        shipping_address_collection: { allowed_countries: ['AU'] },
        metadata: { orderId: order.id },
        success_url: `${CLIENT_URL}/order/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${CLIENT_URL}/checkout`,
      });
      order.paymentRef = session.id;
      save();
      return res.json({ redirect: session.url, orderId: order.id });
    }

    // Demo mode (no Stripe key yet): simulate a successful test payment.
    order.status = 'paid';
    order.paymentRef = `demo_${crypto.randomBytes(5).toString('hex')}`;
    reduceStock(order);
    save();
    res.json({ orderId: order.id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

function reduceStock(order) {
  for (const l of order.items) {
    const p = db().products.find((x) => x.slug === l.slug);
    if (p && p.stock === 'ready' && (!p.stoneChoice || l.stone === p.origin)) p.inventory = Math.max(0, (p.inventory || 0) - l.qty);
  }
}

// Guest order tracking: needs both the order number and the checkout email.
app.post('/api/orders/track', (req, res) => {
  const id = String(req.body?.id || '').trim().toUpperCase(), email = String(req.body?.email || '').trim().toLowerCase();
  const o = db().orders.find((x) => x.id === id && x.customer.email.toLowerCase() === email);
  if (!o) return res.status(404).json({ error: 'We couldn’t find an order with that number and email.' });
  const { createdAt, status, items, total, tracking } = o;
  res.json({ id: o.id, createdAt, status, total, tracking, items: items.map(({ name, metal, purity, size, stone }) => ({ name, metal, purity, size, stone })) });
});

app.get('/api/orders/:id', async (req, res) => {
  const o = db().orders.find((x) => x.id === req.params.id);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (stripe && o.status === 'pending_payment' && req.query.session_id) {
    const s = await stripe.checkout.sessions.retrieve(req.query.session_id).catch(() => null);
    if (s?.payment_status === 'paid' && s.metadata?.orderId === o.id) { o.status = 'paid'; reduceStock(o); save(); }
  }
  const { id, createdAt, status, items, subtotal, discount, total, paymentMethod, shipping, customer } = o;
  res.json({ id, createdAt, status, items, subtotal, discount, total, paymentMethod, shipping: { city: shipping.city, state: shipping.state, postcode: shipping.postcode }, firstName: customer.name.split(' ')[0] });
});

/* ---------------- Customer accounts ---------------- */
// Demo: tokens in memory, passwords scrypt-hashed. Production adds email verification,
// password reset emails and login rate-limiting (or uses Shopify customer accounts).
const custSessions = new Map();
const pubCustomer = ({ password, ...c }) => c;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function currentCustomer(req) {
  const id = custSessions.get((req.headers.authorization || '').replace('Bearer ', ''));
  return id ? db().customers.find((c) => c.id === id) : null;
}
function custToken(c) { const t = crypto.randomBytes(24).toString('hex'); custSessions.set(t, c.id); return t; }

app.post('/api/account/register', (req, res) => {
  const { name = '', email = '', password = '', marketing = false } = req.body || {};
  if (name.trim().length < 2) return res.status(400).json({ error: 'Please enter your name' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Please enter a valid email' });
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  if (db().customers.some((c) => c.email === email.trim().toLowerCase())) return res.status(400).json({ error: 'An account with this email already exists — try signing in' });
  const c = { id: `c${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}`, name: name.trim(), email: email.trim().toLowerCase(), password: hashPassword(password), phone: '', address: {}, marketing: !!marketing, createdAt: new Date().toISOString() };
  db().customers.push(c); save();
  res.status(201).json({ token: custToken(c), customer: pubCustomer(c) });
});
app.post('/api/account/login', (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const c = db().customers.find((x) => x.email === email.trim().toLowerCase());
  if (!c || !checkPassword(password, c.password)) return res.status(401).json({ error: 'Incorrect email or password' });
  res.json({ token: custToken(c), customer: pubCustomer(c) });
});
app.post('/api/account/logout', (req, res) => { custSessions.delete((req.headers.authorization || '').replace('Bearer ', '')); res.json({ ok: true }); });
app.get('/api/account', (req, res) => {
  const c = currentCustomer(req);
  if (!c) return res.status(401).json({ error: 'Please sign in' });
  const orders = db().orders.filter((o) => o.customerId === c.id || o.customer.email.toLowerCase() === c.email)
    .map(({ id, createdAt, status, items, total, tracking }) => ({ id, createdAt, status, items, total, tracking }));
  res.json({ customer: pubCustomer(c), orders });
});
app.put('/api/account', (req, res) => {
  const c = currentCustomer(req);
  if (!c) return res.status(401).json({ error: 'Please sign in' });
  const { name, phone, address, marketing } = req.body || {};
  if (name) c.name = String(name).slice(0, 80);
  if (phone !== undefined) c.phone = String(phone).slice(0, 30);
  if (address) c.address = { address: address.address || '', city: address.city || '', state: address.state || '', postcode: address.postcode || '' };
  if (typeof marketing === 'boolean') c.marketing = marketing;
  save(); res.json(pubCustomer(c));
});

/* ---------------- Admin ---------------- */
const publicUser = ({ password, ...u }) => u;
app.post('/api/admin/login', (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const u = db().users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || !checkPassword(password, u.password)) return res.status(401).json({ error: 'Incorrect email or password' });
  if (!u.active) return res.status(403).json({ error: 'This account has been disabled' });
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, u.id);
  u.lastLogin = new Date().toISOString(); log(u, 'Signed in'); save();
  res.json({ token, user: publicUser(u) });
});

const admin = express.Router();
admin.use((req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const u = db().users.find((x) => x.id === sessions.get(token));
  if (!u || !u.active) return res.status(401).json({ error: 'Please log in' });
  req.user = u; next();
});
// Permission gate: every admin route declares what it needs; the server enforces it.
const need = (perm) => (req, res, next) => (req.user.permissions.includes(perm) ? next() : res.status(403).json({ error: `You don't have access to ${PERMISSIONS[perm]}` }));
admin.get('/me', (req, res) => res.json({ user: publicUser(req.user), permissions: PERMISSIONS, roles: ROLES }));

admin.get('/stats', need('dashboard'), (req, res) => {
  const { orders: all, products, enquiries } = db();
  const range = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const since = Date.now() - range * 86400000;
  const isPaid = (o) => !['pending_payment', 'cancelled', 'refunded'].includes(o.status);
  const orders = all.filter((o) => new Date(o.createdAt) >= since);
  const paid = orders.filter(isPaid);
  const prev = all.filter((o) => isPaid(o) && new Date(o.createdAt) < since && new Date(o.createdAt) >= since - range * 86400000);
  const days = [...Array(range)].map((_, i) => {
    const d = new Date(Date.now() - (range - 1 - i) * 86400000).toISOString().slice(0, 10);
    const day = paid.filter((o) => o.createdAt.slice(0, 10) === d);
    return { date: d, revenue: day.reduce((n, o) => n + o.total, 0), orders: day.length };
  });
  const revenue = paid.reduce((n, o) => n + o.total, 0);
  const prevRevenue = prev.reduce((n, o) => n + o.total, 0);
  const sumBy = (keyFn) => { const m = {}; paid.forEach((o) => o.items.forEach((l) => { const k = keyFn(o, l); m[k] = (m[k] || 0) + l.price * l.qty; })); return m; };
  const catOf = (slug) => products.find((p) => p.slug === slug)?.category || 'other';
  const statusCounts = all.reduce((m, o) => ({ ...m, [o.status]: (m[o.status] || 0) + 1 }), {});
  const bySlug = {};
  paid.forEach((o) => o.items.forEach((l) => { bySlug[l.slug] = bySlug[l.slug] || { name: l.name, image: l.image, qty: 0, revenue: 0 }; bySlug[l.slug].qty += l.qty; bySlug[l.slug].revenue += l.price * l.qty; }));
  const byMethod = {};
  paid.forEach((o) => { byMethod[o.paymentMethod] = (byMethod[o.paymentMethod] || 0) + o.total; });
  res.json({
    range, revenue, prevRevenue, prevOrders: prev.length, orders: paid.length, aov: paid.length ? Math.round(revenue / paid.length) : 0,
    gst: Math.round(revenue / 11),
    refunds: orders.filter((o) => o.status === 'refunded').reduce((n, o) => n + o.total, 0),
    customers: new Set(orders.map((o) => o.customer.email)).size,
    byCategory: sumBy((o, l) => catOf(l.slug)), byState: sumBy((o) => o.shipping.state), statusCounts,
    stockValue: products.filter((p) => p.status === 'active' && p.stock === 'ready').reduce((n, p) => n + p.price * (p.inventory || 0), 0),
    activity: db().activity.slice(0, 8),
    toFulfil: orders.filter((o) => ['paid', 'processing'].includes(o.status)).length,
    lowStock: products.filter((p) => p.stock === 'ready' && p.inventory <= 2).map((p) => ({ slug: p.slug, name: p.name, inventory: p.inventory })),
    newEnquiries: enquiries.filter((e) => e.status === 'new').length,
    days, top: Object.values(bySlug).sort((a, b) => b.revenue - a.revenue).slice(0, 5), byMethod,
    recent: orders.slice(0, 6),
  });
});

admin.get('/products', need('products'), (req, res) => res.json(db().products));
// A product has a list of photos (first = main) and up to 3 videos. image and video mirror the first of each.
const MAX_VIDEOS = 3;
const cleanList = (a) => [...new Set(a.filter((u) => typeof u === 'string' && u.trim()))];
const tooManyVideos = (b) => Array.isArray(b.videos) && cleanList(b.videos).length > MAX_VIDEOS;
function syncMedia(p, body) {
  p.gallery = cleanList([p.image, ...(Array.isArray(p.gallery) ? p.gallery : [])]);
  if (Array.isArray(body.videos)) p.videos = cleanList(body.videos);
  else if (body.video !== undefined || !Array.isArray(p.videos)) p.videos = cleanList([p.video]);
  p.video = p.videos[0] || '';
}
admin.post('/products', need('products'), (req, res) => {
  const p = req.body;
  if (tooManyVideos(p)) return res.status(400).json({ error: `A product can have up to ${MAX_VIDEOS} videos` });
  if (!p.name || !(p.price || (p.stoneChoice && p.priceLab && p.priceNatural))) return res.status(400).json({ error: 'Name and price are required' });
  const slug = (p.slug || p.name).toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (db().products.some((x) => x.slug === slug)) return res.status(400).json({ error: 'A product with this name already exists' });
  const np = { id: Date.now(), metals: ['yellow', 'white', 'rose'], purity: ['9K', '14K', '18K'], gallery: [p.image], status: 'active', inventory: 0, carat: 0, ...p, slug, price: Number(p.price), carat: Number(p.carat || 0), inventory: Number(p.inventory || 0) };
  syncStonePrices(np);
  syncMedia(np, p);
  np.dispatch = np.stock === 'ready' ? 'Dispatches in 1–2 business days' : 'Made to order: 3–4 weeks';
  db().products.unshift(np); log(req.user, `Added product ${np.name}`); save(); res.status(201).json(np);
});
// When both stone types are offered, the listing price follows the product's default stone.
function syncStonePrices(p) {
  if (p.origin === 'none') p.stoneChoice = false;
  if (!p.stoneChoice) return;
  p.priceLab = Number(p.priceLab) || p.price; p.priceNatural = Number(p.priceNatural) || p.price;
  p.price = p.origin === 'natural' ? p.priceNatural : p.priceLab;
}
admin.put('/products/:slug', need('products'), (req, res) => {
  const p = db().products.find((x) => x.slug === req.params.slug);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (tooManyVideos(req.body)) return res.status(400).json({ error: `A product can have up to ${MAX_VIDEOS} videos` });
  Object.assign(p, req.body, { slug: p.slug, price: Number(req.body.price ?? p.price), carat: Number(req.body.carat ?? p.carat), inventory: Number(req.body.inventory ?? p.inventory) });
  syncStonePrices(p);
  syncMedia(p, req.body);
  p.dispatch = p.stock === 'ready' ? 'Dispatches in 1–2 business days' : 'Made to order: 3–4 weeks';
  log(req.user, `Edited ${p.name}`); save(); res.json(p);
});
admin.delete('/products/:slug', need('products'), (req, res) => {
  const p = db().products.find((x) => x.slug === req.params.slug);
  if (p) { p.status = 'archived'; save(); }
  res.json({ ok: true });
});

admin.get('/orders', need('orders'), (req, res) => res.json(db().orders));
admin.put('/orders/:id', need('orders'), (req, res) => {
  const o = db().orders.find((x) => x.id === req.params.id);
  if (!o) return res.status(404).json({ error: 'Not found' });
  const { status, tracking, note } = req.body;
  if (status && status !== o.status) o.notes.push({ at: new Date().toISOString(), text: `Status changed to ${status.replace('_', ' ')}` });
  if (status) o.status = status;
  log(req.user, `${o.id}: ${status ? `status → ${status.replace('_', ' ')}` : note ? 'added a note' : 'updated tracking'}`);
  if (tracking !== undefined) o.tracking = tracking;
  if (note) o.notes.push({ at: new Date().toISOString(), text: note });
  save(); res.json(o);
});
admin.post('/orders/:id/refund', need('orders'), async (req, res) => {
  const o = db().orders.find((x) => x.id === req.params.id);
  if (!o) return res.status(404).json({ error: 'Not found' });
  if (stripe && o.paymentRef.startsWith('cs_')) {
    const s = await stripe.checkout.sessions.retrieve(o.paymentRef);
    if (s.payment_intent) await stripe.refunds.create({ payment_intent: s.payment_intent });
  }
  o.status = 'refunded';
  log(req.user, `Refunded ${o.id}`);
  o.notes.push({ at: new Date().toISOString(), text: `Refunded ${o.total} AUD${stripe ? ' via Stripe' : ' (demo)'}` });
  save(); res.json(o);
});

admin.get('/customers', need('customers'), (req, res) => {
  const map = {};
  for (const o of db().orders) {
    const c = (map[o.customer.email] = map[o.customer.email] || { ...o.customer, city: o.shipping.city, state: o.shipping.state, orders: 0, spent: 0, last: o.createdAt });
    if (!['pending_payment', 'cancelled', 'refunded'].includes(o.status)) { c.orders++; c.spent += o.total; }
    if (o.createdAt > c.last) c.last = o.createdAt;
  }
  for (const a of db().customers) {
    const c = (map[a.email] = map[a.email] || { name: a.name, email: a.email, city: a.address?.city || '', state: a.address?.state || '', orders: 0, spent: 0, last: null });
    Object.assign(c, { registered: true, joined: a.createdAt, marketing: a.marketing });
  }
  res.json(Object.values(map).sort((a, b) => b.spent - a.spent));
});

/* promotions */
const cleanPromo = (b, old = {}) => ({
  ...old,
  name: String(b.name ?? old.name ?? '').slice(0, 80), type: b.type === 'fixed' ? 'fixed' : 'percent',
  value: Math.max(0, Number(b.value ?? old.value) || 0), scope: ['all', 'category', 'products'].includes(b.scope) ? b.scope : 'all',
  categories: Array.isArray(b.categories) ? b.categories : [], products: Array.isArray(b.products) ? b.products : [],
  stone: ['any', 'lab', 'natural'].includes(b.stone) ? b.stone : 'any', start: b.start || null, end: b.end || null,
  active: b.active !== false, badge: String(b.badge || '').slice(0, 30), banner: String(b.banner || '').slice(0, 120),
});
admin.get('/promotions', need('discounts'), (req, res) => res.json(db().promotions));
admin.post('/promotions', need('discounts'), (req, res) => {
  const x = { id: `pr${Date.now().toString(36)}`, ...cleanPromo(req.body || {}) };
  if (!x.name || !x.value) return res.status(400).json({ error: 'Give the promotion a name and a discount' });
  if (x.type === 'percent' && x.value > 90) return res.status(400).json({ error: 'Percentage must be 90 or less' });
  db().promotions.unshift(x); log(req.user, `Created promotion “${x.name}”`); save(); res.status(201).json(x);
});
admin.put('/promotions/:id', need('discounts'), (req, res) => {
  const i = db().promotions.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Not found' });
  db().promotions[i] = cleanPromo({ ...db().promotions[i], ...req.body }, db().promotions[i]);
  log(req.user, `Updated promotion “${db().promotions[i].name}”`); save(); res.json(db().promotions[i]);
});
admin.delete('/promotions/:id', need('discounts'), (req, res) => {
  const x = db().promotions.find((p) => p.id === req.params.id);
  db().promotions = db().promotions.filter((p) => p.id !== req.params.id);
  if (x) log(req.user, `Deleted promotion “${x.name}”`); save(); res.json({ ok: true });
});

admin.get('/enquiries', need('enquiries'), (req, res) => res.json(db().enquiries));
admin.put('/enquiries/:id', need('enquiries'), (req, res) => {
  const e = db().enquiries.find((x) => x.id === req.params.id);
  if (!e) return res.status(404).json({ error: 'Not found' });
  Object.assign(e, { status: req.body.status ?? e.status }); save(); res.json(e);
});

admin.get('/discounts', need('discounts'), (req, res) => res.json(db().discounts));
admin.post('/discounts', need('discounts'), (req, res) => {
  const { code, type, value } = req.body;
  if (!code || !value) return res.status(400).json({ error: 'Code and value are required' });
  if (db().discounts.some((d) => d.code.toLowerCase() === code.toLowerCase())) return res.status(400).json({ error: 'Code already exists' });
  const d = { code: code.toUpperCase(), type: type === 'fixed' ? 'fixed' : 'percent', value: Number(value), active: true, uses: 0 };
  db().discounts.push(d); save(); res.status(201).json(d);
});
admin.put('/discounts/:code', need('discounts'), (req, res) => {
  const d = db().discounts.find((x) => x.code === req.params.code);
  if (!d) return res.status(404).json({ error: 'Not found' });
  d.active = !!req.body.active; save(); res.json(d);
});

admin.get('/settings', need('settings'), (req, res) => res.json({ ...db().settings, stripeConnected: !!stripe }));
admin.put('/settings', need('settings'), (req, res) => {
  const { stripeConnected, ...rest } = req.body;
  db().settings = { ...db().settings, ...rest }; save(); res.json({ ...db().settings, stripeConnected: !!stripe });
});

admin.post('/buyback', need('buyback'), (req, res) => {
  const { goldGrams = 0, purity = '14K', diamondPrice = 0 } = req.body;
  const b = db().settings.buyback;
  const goldValue = Number(goldGrams) * (b.goldPricePerGram[purity] || 0);
  const gold = Math.round((goldValue * b.goldPercent) / 100);
  const diamond = Math.round((Number(diamondPrice) * b.diamondPercent) / 100);
  res.json({ gold, diamond, total: gold + diamond, rates: b, at: new Date().toISOString() });
});

admin.post('/reset-demo', need('team'), (req, res) => { reset(); res.json({ ok: true }); });

/* buyback rates (separate from settings so sales staff can use the calculator) */
admin.get('/buyback/rates', need('buyback'), (req, res) => res.json(db().settings.buyback));
admin.put('/buyback/rates', need('buyback'), (req, res) => { db().settings.buyback = { ...db().settings.buyback, ...req.body, updatedAt: new Date().toISOString() }; log(req.user, 'Updated buyback rates'); save(); res.json(db().settings.buyback); });

/* homepage slider */
admin.get('/slides', need('content'), (req, res) => res.json(db().slides));
admin.put('/slides', need('content'), (req, res) => {
  if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Expected a list of slides' });
  db().slides = req.body.map((x, i) => ({ id: x.id || `s${Date.now()}${i}`, enabled: x.enabled !== false, image: x.image || '', video: x.video || '', eyebrow: x.eyebrow || '', title: x.title || '', text: x.text || '', cta1: x.cta1 || { label: '', link: '' }, cta2: x.cta2 || { label: '', link: '' } }));
  log(req.user, 'Updated the homepage slider'); save(); res.json(db().slides);
});

/* team & permissions */
admin.get('/team', need('team'), (req, res) => res.json(db().users.map(publicUser)));
admin.post('/team', need('team'), (req, res) => {
  const { name, email, password, role = 'sales', permissions } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and a temporary password are required' });
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  if (db().users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return res.status(400).json({ error: 'That email already has an account' });
  if (role === 'owner' && req.user.role !== 'owner') return res.status(403).json({ error: 'Only an owner can add another owner' });
  const perms = role === 'owner' ? ROLES.owner[1] : (permissions || ROLES[role]?.[1] || []).filter((p) => p in PERMISSIONS);
  const u = { id: `u${Date.now().toString(36)}`, name, email: email.toLowerCase(), role, permissions: perms, active: true, password: hashPassword(password), lastLogin: null };
  db().users.push(u); log(req.user, `Added team member ${name} (${ROLES[role]?.[0] || role})`); save();
  res.status(201).json(publicUser(u));
});
admin.put('/team/:id', need('team'), (req, res) => {
  const u = db().users.find((x) => x.id === req.params.id);
  if (!u) return res.status(404).json({ error: 'Not found' });
  const { name, role, permissions, active, password } = req.body;
  const owners = db().users.filter((x) => x.role === 'owner' && x.active);
  if (u.role === 'owner' && owners.length === 1 && ((role && role !== 'owner') || active === false)) return res.status(400).json({ error: 'The store needs at least one active owner' });
  if ((role === 'owner' || u.role === 'owner') && req.user.role !== 'owner') return res.status(403).json({ error: 'Only an owner can change owner accounts' });
  if (name) u.name = name;
  if (role) u.role = role;
  if (Array.isArray(permissions)) u.permissions = u.role === 'owner' ? ROLES.owner[1] : permissions.filter((p) => p in PERMISSIONS);
  if (typeof active === 'boolean') u.active = active;
  if (password) { if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' }); u.password = hashPassword(password); }
  if (active === false) for (const [t, id] of sessions) if (id === u.id) sessions.delete(t);
  log(req.user, `Updated ${u.name}'s access`); save(); res.json(publicUser(u));
});

// File type is decided from the file's own bytes, never from its name or the browser's claim.
function sniff(b) {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['image', 'jpg'];
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ['image', 'png'];
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return ['image', 'webp'];
  if (b.toString('ascii', 4, 8) === 'ftyp') return b.toString('ascii', 8, 12).startsWith('avif') ? ['image', 'avif'] : ['video', 'mp4'];
  if (b.readUInt32BE(0) === 0x1a45dfa3) return ['video', 'webm'];
  return null;
}
const LIMITS = { image: 10 * 1024 * 1024, video: 80 * 1024 * 1024 };
admin.post('/upload',
  (req, res, next) => (req.user.permissions.some((p) => p === 'products' || p === 'content') ? next() : res.status(403).json({ error: 'You don’t have access to upload media' })),
  express.raw({ type: () => true, limit: LIMITS.video }),
  (req, res) => {
    const kind = sniff(req.body || Buffer.alloc(0));
    if (!kind) return res.status(400).json({ error: 'Unsupported file. Use JPG, PNG, WebP or AVIF images, or MP4/MOV/WebM video.' });
    if (req.body.length > LIMITS[kind[0]]) return res.status(413).json({ error: `${kind[0] === 'image' ? 'Images' : 'Videos'} must be under ${LIMITS[kind[0]] / 1048576} MB` });
    const name = `${Date.now().toString(36)}-${crypto.randomBytes(5).toString('hex')}.${kind[1]}`;
    fs.writeFileSync(path.join(UPLOADS, name), req.body);
    log(req.user, `Uploaded ${kind[0] === 'image' ? 'an image' : 'a video'}`); save();
    res.status(201).json({ url: `/uploads/${name}`, type: kind[0], size: req.body.length });
  });
app.use('/api/admin', admin);
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'File is too large (max 80 MB for video, 10 MB for images)' });
  next(err);
});


const PORT = process.env.API_PORT || 4000;
app.listen(PORT, () => console.log(`DIAMORA API on http://localhost:${PORT} — payments: ${stripe ? 'Stripe' : 'demo mode'}`));
