import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Stripe from 'stripe';
import { linePrice, stoneOptions, promoLive, promoApplies, promoLabel, publicPromo } from './pricing.js';
import { availability, buybackOf, defaultPurity, exGst, isHoliday, isoDay, mediaFor, metalLine, purityOptions, RING_CATS, RING_SIZES, CATEGORIES, SHAPES, METALS, GOLD_PURITIES, styleKey, toCents } from './rules.js';
import { mailOn, sendMail } from './mail.js';
import { pageMeta, renderPage, robots, sitemap } from './seo.js';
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
  const { category, shape, origin, metal, stock, maxPrice, sort, q, style, price, certified } = req.query;
  const [pMin, pMax] = String(price || '').split('-').map((n) => (n === '' || n === undefined ? null : Number(n)));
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
      (!stock || (stock === 'ready' ? availability(p) === 'ready' : availability(p) !== 'ready')) &&
      (!certified || isCertified(p)) &&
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

const isCertified = (p) => p.origin !== 'none' && /igi|gia|gcal|hrd/i.test(p.report || '');
// Adds the promotions that apply to each stone option, plus the headline (default stone and purity) sale price.
function decorate(p) {
  const promos = db().promotions.filter((x) => promoLive(x) && stoneOptions(p).concat(p.origin === 'none' ? ['none'] : []).some((st) => promoApplies(x, p, st))).map(publicPromo);
  const def = p.origin;
  const lp = linePrice(db().promotions, p, def, defaultPurity(p));
  return { ...p, promos, promo: publicPromo(lp.promo), salePrice: lp.price, wasPrice: lp.was, available: availability(p) };
}

app.get('/api/promotions/banner', (req, res) => res.json(db().promotions.filter((x) => promoLive(x) && x.banner).map((x) => x.banner)));

// Public store details: the header, footer, contact page, FAQ and invoices all read these.
app.get('/api/store', (req, res) => {
  const { storeName, abn, phone, email, hours, policiesApproved } = db().settings;
  res.json({ storeName, abn, phone, email, hours, policiesApproved, methods: payMethods(), founding: foundingInfo(), mail: mailOn });
});
const payMethods = () => Object.entries(db().settings.payments).filter(([k, v]) => k !== 'mode' && v.enabled).map(([id, v]) => ({ id, label: v.label }));

/* ---------------- Founding Customers (60% Lifetime Buyback) ---------------- */
// Open for the first 12 months after launch. With no launch date saved yet the programme shows as open, so it can be reviewed.
function foundingInfo(at = Date.now()) {
  const f = db().settings.founding;
  const start = f.launchDate ? new Date(`${f.launchDate}T00:00:00+11:00`) : null;
  const end = start ? new Date(start) : null;
  if (end) end.setMonth(end.getMonth() + (Number(f.months) || 12));
  const open = !!f.enabled && (!start || (at >= start.getTime() && at < end.getTime()));
  return { enabled: !!f.enabled, open, percent: Number(f.percent) || 60, months: Number(f.months) || 12, policyVersion: f.policyVersion, start: start?.toISOString() || null, end: end?.toISOString() || null };
}

/* ---------------- Enquiries and bookings ---------------- */
const str = (v, n = 200) => String(v ?? '').trim().slice(0, n);
app.post('/api/enquiries', (req, res) => {
  const { name, email, message, type, phone } = req.body || {};
  if (!str(name) || !EMAIL_RE.test(str(email))) return res.status(400).json({ error: 'Name and a valid email are required' });
  db().enquiries.unshift({ id: `ENQ-${Date.now().toString(36)}`, name: str(name, 80), email: str(email, 120), phone: auPhone(phone) || str(phone, 30), message: str(message, 4000), type: str(type, 30) || 'consultation', status: 'new', at: new Date().toISOString() });
  save();
  res.status(201).json({ ok: true });
});

// 04xx xxx xxx, (02) xxxx xxxx, +61 … → +61xxxxxxxxx. Anything else returns ''.
function auPhone(v) {
  const d = String(v || '').replace(/[^\d+]/g, '').replace(/^\+?61/, '').replace(/^0/, '');
  return /^[23478]\d{8}$/.test(d) ? `+61${d}` : '';
}
// Online store: consultations are by video or phone.
const MEETINGS = { video: 'Video call', phone: 'Phone call' };
const sydneyToday = () => new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney' }).format(new Date())}T12:00:00`);
function bookingDays() {
  const out = [], d = sydneyToday();
  for (let i = 1; i <= 35; i++) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12);
    if (x.getDay() === 0 || isHoliday(x)) continue;
    const last = x.getDay() === 6 ? 15 : 17;
    const taken = new Set(db().enquiries.filter((e) => e.booking?.date === isoDay(x) && e.status !== 'closed').map((e) => e.booking.time));
    const times = [];
    for (let h = 10; h <= last; h++) { const t = `${h}:00`; if (!taken.has(t)) times.push(t); }
    if (times.length) out.push({ date: isoDay(x), times });
  }
  return out;
}
app.get('/api/bookings/times', (req, res) => res.json({ days: bookingDays() }));
app.post('/api/bookings', async (req, res) => {
  const b = req.body || {};
  const name = str(b.name, 80), email = str(b.email, 120), phone = auPhone(b.phone);
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Please enter a valid email' });
  if (!phone) return res.status(400).json({ error: 'Please enter an Australian phone number, for example 0412 345 678' });
  if (!Object.hasOwn(MEETINGS, b.method)) return res.status(400).json({ error: 'Choose a video or phone call' });
  if (!bookingDays().find((d) => d.date === b.date)?.times.includes(b.time)) return res.status(409).json({ error: 'That time has just been taken. Please choose another.' });
  const booking = { method: b.method, date: b.date, time: b.time, topic: str(b.topic, 60) };
  const e = { id: `BOOK-${Date.now().toString(36).toUpperCase()}`, name, email, phone, message: str(b.message, 2000), type: 'booking', booking, status: 'new', at: new Date().toISOString() };
  db().enquiries.unshift(e); save();
  const when = `${new Date(`${b.date}T12:00:00`).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} at ${b.time} (Sydney time)`;
  const emailed = await sendMail({ to: email, replyTo: db().settings.email, subject: `Your DIAMORA consultation: ${when}`, text: `Hi ${name.split(' ')[0]},\n\nThank you for booking with DIAMORA.\n\n${MEETINGS[b.method]}\n${when}\nReference ${e.id}\n\n${b.method === 'video' ? 'We will email you the video link before the call.' : `We will call you on ${phone}.`}\n\nNeed to change the time? Reply to this email.\n\nDIAMORA` });
  sendMail({ to: db().settings.email, replyTo: email, subject: `New consultation booking: ${name}, ${when}`, text: `${name}\n${email}\n${phone}\n${MEETINGS[b.method]}, ${when}\nTopic: ${booking.topic}\n\n${e.message}` });
  res.status(201).json({ id: e.id, when, method: MEETINGS[b.method], emailed });
});

app.get('/api/slides', (req, res) => res.json(db().slides.filter((s) => s.enabled)));

/* ---------------- Public: checkout ---------------- */
app.get('/api/checkout/config', (req, res) => {
  res.json({ mode: stripe ? db().settings.payments.mode : 'demo', stripe: !!stripe, methods: payMethods() });
});

// Why a code can't be used, or '' when it can.
function codeProblem(d, subtotal) {
  if (!d || !d.active) return 'That discount code is not valid.';
  if (d.end && new Date(`${d.end}T23:59:59+11:00`) < new Date()) return 'That discount code has expired.';
  if (d.limit && d.uses >= d.limit) return 'That discount code has been fully used.';
  if (d.minSpend && subtotal < d.minSpend) return `That code needs a minimum spend of $${d.minSpend.toLocaleString('en-AU')}.`;
  return '';
}
const findCode = (code) => db().discounts.find((x) => x.code.toLowerCase() === str(code, 40).toLowerCase());
app.post('/api/discounts/check', (req, res) => {
  const d = findCode(req.body?.code);
  let subtotal = 0;
  try { subtotal = priceOrder(req.body?.items || []).subtotal; } catch {}
  const problem = codeProblem(d, subtotal);
  if (problem) return res.status(404).json({ error: problem });
  res.json({ code: d.code, type: d.type, value: d.value });
});

const userError = (m) => Object.assign(new Error(m), { status: 400 });
function priceOrder(items, code) {
  const products = db().products;
  const founding = foundingInfo();
  const lines = items.map((it) => {
    const p = products.find((x) => x.slug === it.slug && x.status === 'active');
    if (!p) throw userError(`${str(it.name, 80) || 'A piece in your bag'} is no longer available. Please remove it from your bag.`);
    // Server is the source of truth for price: stone, metal, purity and live promotions are re-applied here.
    const opts = stoneOptions(p);
    const stone = opts.length ? (opts.includes(it.stone) ? it.stone : opts[0]) : 'none';
    const metal = p.metals?.includes(it.metal) ? it.metal : p.metal;
    const pur = purityOptions(p, metal);
    const purity = pur.includes(it.purity) ? it.purity : defaultPurity(p, metal);
    const lp = linePrice(db().promotions, p, stone, purity);
    const ring = RING_CATS.includes(p.category);
    const size = ring && RING_SIZES.some(([s]) => s === it.size) ? it.size : '';
    return { slug: p.slug, sku: p.sku, name: p.name, image: mediaFor(p, metal).image, price: lp.price, was: lp.was, promo: lp.promo ? promoLabel(lp.promo) : '', qty: Math.min(20, Math.max(1, Math.floor(Number(it.qty)) || 1)), metal, purity, stone, size, ring };
  });
  // Never sell more than the units in stock.
  const problems = [];
  for (const slug of new Set(lines.map((l) => l.slug))) {
    const p = products.find((x) => x.slug === slug);
    const want = lines.filter((l) => l.slug === slug && availability(p, l.stone) !== 'made').reduce((n, l) => n + l.qty, 0);
    if (want > (p.inventory || 0) && p.whenSoldOut !== 'made') problems.push(p.inventory > 0 ? `Only ${p.inventory} of ${p.name} in stock.` : `${p.name} is sold out.`);
  }
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const d = code ? findCode(code) : null;
  const codeError = code ? codeProblem(d, subtotal) : '';
  const ok = d && !codeError;
  const discount = ok ? Math.round(d.type === 'percent' ? (subtotal * d.value) / 100 : Math.min(d.value, subtotal)) : 0;
  // Share the order discount across the lines, so each piece has the price actually paid for it.
  let left = toCents(discount);
  lines.forEach((l, i) => {
    const full = toCents(l.price * l.qty);
    const share = i === lines.length - 1 ? left : Math.min(left, subtotal ? Math.round((toCents(discount) * full) / toCents(subtotal)) : 0);
    left -= share;
    l.paid = (full - share) / 100;
    if (founding.open) l.buyback = buybackOf(l.paid, founding.percent);
  });
  return { lines, subtotal, discount, total: subtotal - discount, code: ok ? d.code : '', codeError, problems, founding: founding.open ? { percent: founding.percent, policyVersion: founding.policyVersion, buyback: lines.reduce((n, l) => n + toCents(l.buyback), 0) / 100 } : null };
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

    if (!EMAIL_RE.test(customer.email)) return res.status(400).json({ error: 'Please enter a valid email' });
    const priced = priceOrder(items, code);
    if (priced.problems.length) return res.status(409).json({ error: `${priced.problems.join(' ')} Please update your bag.` });
    if (priced.lines.some((l) => l.ring && !l.size)) return res.status(400).json({ error: 'Please choose a ring size for every ring in your bag.' });
    if (code && priced.codeError) return res.status(400).json({ error: priced.codeError });
    const acct = currentCustomer(req);
    const order = {
      id: `DIA-${1001 + db().orders.length}`,
      createdAt: new Date().toISOString(),
      status: 'pending_payment',
      paymentMethod: method,
      paymentRef: '',
      customer: { name: str(customer.name, 80), email: str(customer.email, 120), phone: auPhone(customer.phone) || str(customer.phone, 30) },
      shipping: { address: str(shipping.address), city: str(shipping.city, 80), state: str(shipping.state, 10), postcode: shipping.postcode },
      customerId: acct?.id || null,
      founding: priced.founding ? { percent: priced.founding.percent, policyVersion: priced.founding.policyVersion, enrolledAt: new Date().toISOString() } : null,
      items: priced.lines.map(({ ring, ...l }) => l), subtotal: priced.subtotal, shippingFee: 0, discount: priced.discount, discountCode: priced.code, total: priced.total,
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
        // One line per piece at the price after discounts, so Stripe charges exactly the order total.
        line_items: priced.lines.map((l) => ({ quantity: 1, price_data: { currency: 'aud', unit_amount: toCents(l.paid), product_data: { name: `${l.qty > 1 ? `${l.qty} × ` : ''}${l.name} — ${metalLine(l.metal, l.purity)}${l.size ? ` size ${l.size}` : ''}` } } })),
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
    order.paymentRef = `demo_${crypto.randomBytes(5).toString('hex')}`;
    markPaid(order);
    res.json({ orderId: order.id });
  } catch (e) {
    if (!e.status) console.error(e);
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Payment could not be started. Please try again.' });
  }
});

function markPaid(order) {
  order.status = 'paid';
  // Remember what was taken from stock, so a cancelled order puts exactly that back.
  order.stockTaken = [];
  for (const l of order.items) {
    const p = db().products.find((x) => x.slug === l.slug);
    if (!p || p.stock !== 'ready' || (p.stoneChoice && l.stone !== p.origin)) continue;
    const take = Math.min(p.inventory || 0, l.qty);
    if (take) { p.inventory -= take; order.stockTaken.push({ slug: p.slug, qty: take }); }
  }
  const d = order.discountCode && findCode(order.discountCode);
  if (d) d.uses = (d.uses || 0) + 1;
  save();
  const money = (n) => `$${n.toLocaleString('en-AU', { minimumFractionDigits: 2 })}`;
  sendMail({
    to: order.customer.email, replyTo: db().settings.email, subject: `Your DIAMORA order ${order.id}`,
    text: `Hi ${order.customer.name.split(' ')[0]},\n\nThank you. Your order ${order.id} is confirmed.\n\n${order.items.map((l) => `${l.qty} × ${l.name}, ${metalLine(l.metal, l.purity)}${l.size ? `, size ${l.size}` : ''}: ${money(l.paid)}`).join('\n')}\n\nTotal paid ${money(order.total)} including GST.${order.founding ? `\n\nFounding Customer: your Lifetime Buyback amount for this order is ${money(order.items.reduce((n, l) => n + toCents(l.buyback), 0) / 100)} (${order.founding.percent}% of the price paid, excluding GST). Policy version ${order.founding.policyVersion}. Conditions apply.` : ''}\n\nDIAMORA`,
  });
}
function restock(order) {
  for (const t of order.stockTaken || []) { const p = db().products.find((x) => x.slug === t.slug); if (p) p.inventory = (p.inventory || 0) + t.qty; }
  order.stockTaken = [];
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
    if (s?.payment_status === 'paid' && s.metadata?.orderId === o.id) markPaid(o);
  }
  const { id, createdAt, status, items, subtotal, discount, total, paymentMethod, shipping, customer, founding } = o;
  res.json({ id, createdAt, status, items, subtotal, discount, total, paymentMethod, founding, shipping: { city: shipping.city, state: shipping.state, postcode: shipping.postcode }, firstName: customer.name.split(' ')[0] });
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
    .map(({ id, createdAt, status, items, subtotal, discount, discountCode, total, tracking, founding, customer, shipping, paymentMethod }) => ({ id, createdAt, status, items, subtotal, discount, discountCode, total, tracking, founding, customer, shipping, paymentMethod }));
  const requests = db().buybackRequests.filter((r) => r.customerId === c.id).map(({ internal, ...r }) => r);
  res.json({ customer: pubCustomer(c), orders, requests, statuses: REQ_STATUS });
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

/* ---------------- Buyback, exchange and upgrade requests ---------------- */
const REQ_TYPES = { buyback: 'Buyback', exchange: 'Exchange', upgrade: 'Upgrade' };
const REQ_STATUS = { requested: 'Request received', verified: 'Purchase verified', shipping: 'Insured shipping arranged', inspection: 'In inspection', offer: 'Written offer made', accepted: 'Offer accepted', declined: 'Offer declined', paid: 'Completed', returned: 'Piece returned' };
const REQ_CLOSED = ['paid', 'returned'];
app.post('/api/account/requests', (req, res) => {
  const c = currentCustomer(req);
  if (!c) return res.status(401).json({ error: 'Please sign in' });
  const { orderId, line, type, note } = req.body || {};
  const o = db().orders.find((x) => x.id === orderId && (x.customerId === c.id || x.customer.email.toLowerCase() === c.email));
  const l = o?.items[Number(line)];
  if (!l || !o.founding || ['pending_payment', 'cancelled', 'refunded'].includes(o.status)) return res.status(400).json({ error: 'This piece is not covered by the Lifetime Buyback.' });
  if (!Object.hasOwn(REQ_TYPES, String(type))) return res.status(400).json({ error: 'Choose buyback, exchange or upgrade' });
  const same = db().buybackRequests.filter((r) => r.orderId === o.id && r.line === Number(line));
  if (same.some((r) => !REQ_CLOSED.includes(r.status))) return res.status(409).json({ error: 'There is already an open request for this piece.' });
  if (same.some((r) => r.status === 'paid')) return res.status(409).json({ error: 'This piece has already been bought back or exchanged.' });
  const at = new Date().toISOString();
  const r = { id: `LBB-${Date.now().toString(36).toUpperCase()}`, type, orderId: o.id, line: Number(line), name: l.name, image: l.image, paid: l.paid, amount: l.buyback, percent: o.founding.percent, policyVersion: o.founding.policyVersion, customerId: c.id, customer: { name: c.name, email: c.email, phone: c.phone }, note: str(note, 1000), status: 'requested', offer: null, offerNote: '', history: [{ at, status: 'requested' }], internal: [], at };
  db().buybackRequests.unshift(r); save();
  sendMail({ to: db().settings.email, replyTo: c.email, subject: `${REQ_TYPES[type]} request ${r.id}: ${c.name}`, text: `${REQ_TYPES[type]} of ${l.name} from order ${o.id}\nPrice paid $${l.paid}\nBuyback amount $${l.buyback}\n\n${r.note}` });
  const { internal, ...pub } = r;
  res.status(201).json(pub);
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
    // Same numbers as the order pipeline and the Orders tabs: every open order, not only this period.
    toFulfil: statusCounts.paid || 0, inWorkshop: statusCounts.processing || 0,
    newRequests: db().buybackRequests.filter((r) => r.status === 'requested').length,
    lowStock: products.filter((p) => p.status === 'active' && p.stock === 'ready' && p.inventory <= 2).map((p) => ({ slug: p.slug, name: p.name, inventory: p.inventory })),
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
// Checks and tidies a whole product before it is saved. Returns a message when something is wrong.
function checkProduct(p) {
  const num = (k) => { p[k] = Number(p[k]) || 0; };
  ['price', 'carat', 'inventory'].forEach(num);
  p.inventory = Math.max(0, Math.floor(p.inventory));
  for (const k of ['name', 'sku', 'style', 'report', 'description', 'goldWeight', 'bandWidth', 'seoTitle', 'seoDescription', 'sizeFrom', 'sizeTo']) if (p[k] !== undefined) p[k] = String(p[k] ?? '').trim();
  if (!p.name) return 'Enter a product name';
  if (!p.sku) return 'Enter a SKU';
  if (!Object.hasOwn(CATEGORIES, p.category)) return 'Choose a category';
  if (!['lab', 'natural', 'none'].includes(p.origin)) return 'Choose the stone type';
  if (p.origin === 'none') p.stoneChoice = false;
  if (p.stoneChoice) { num('priceLab'); num('priceNatural'); if (!(p.priceLab > 0 && p.priceNatural > 0)) return 'Enter the Lab Grown price and the Natural price'; p.price = p.origin === 'natural' ? p.priceNatural : p.priceLab; }
  if (!(p.price > 0)) return 'Enter a price';
  if (!['ready', 'made'].includes(p.stock)) return 'Choose the availability';
  if (!['active', 'draft', 'archived'].includes(p.status)) return 'Choose a status';
  p.metals = cleanList(p.metals || []).filter((m) => Object.hasOwn(METALS, m));
  if (!p.metals.length) return 'Tick at least one metal';
  if (!p.metals.includes(p.metal)) p.metal = p.metals[0];
  p.purity = GOLD_PURITIES.filter((k) => (p.purity || []).includes(k));
  if (!p.purity.length && p.metals.some((m) => m !== 'platinum')) return 'Tick at least one gold purity';
  if (p.origin !== 'none' && p.carat > 0 && !SHAPES.includes(p.shape)) return 'Choose the diamond shape';
  const prices = {};
  for (const stone of ['one', 'lab', 'natural']) {
    const r = Object.fromEntries(Object.entries(p.purityPrices?.[stone] || {}).filter(([k, v]) => ['9K', '18K', 'PT950'].includes(k) && Number(v) > 0).map(([k, v]) => [k, Number(v)]));
    if (Object.keys(r).length) prices[stone] = r;
  }
  p.purityPrices = prices;
  const media = {};
  for (const m of p.metals) {
    const x = p.metalMedia?.[m]; if (!x) continue;
    const gallery = cleanList(x.gallery || []), videos = cleanList(x.videos || []);
    if (videos.length > MAX_VIDEOS) return `${METALS[m]}: up to ${MAX_VIDEOS} videos for each metal`;
    if (gallery.length || videos.length) media[m] = { gallery, videos };
  }
  p.metalMedia = media;
  if (!['soldout', 'made'].includes(p.whenSoldOut)) p.whenSoldOut = 'soldout';
  return '';
}
const skuTaken = (sku, slug) => db().products.find((x) => x.slug !== slug && x.sku && x.sku.trim().toLowerCase() === String(sku || '').trim().toLowerCase());
const dispatchText = (p) => (p.stock === 'ready' ? 'Dispatches in 1–2 business days' : 'Made to order: 3–4 weeks');
// Use the main photo of a metal when no general photo was added.
const firstPhoto = (p) => p.image || p.metalMedia?.[p.metal]?.gallery[0] || Object.values(p.metalMedia || {}).find((m) => m.gallery[0])?.gallery[0] || '';
const NEEDS_PHOTO = 'Add at least one photo before making the product active, or save it as a draft';

admin.post('/products', need('products'), (req, res) => {
  if (tooManyVideos(req.body)) return res.status(400).json({ error: `A product can have up to ${MAX_VIDEOS} videos` });
  const np = { status: 'draft', ...req.body, id: Math.max(Date.now(), ...db().products.map((x) => (Number(x.id) || 0) + 1)) };
  const problem = checkProduct(np);
  if (problem) return res.status(400).json({ error: problem });
  const dup = skuTaken(np.sku, null);
  if (dup) return res.status(400).json({ error: `SKU ${np.sku} is already used by “${dup.name}”. Every product needs its own SKU.` });
  const clean = (v) => v.toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  np.slug = clean(np.name) || clean(np.sku);
  if (db().products.some((x) => x.slug === np.slug)) return res.status(400).json({ error: 'A product with this name already exists' });
  np.image = firstPhoto(np);
  if (np.status === 'active' && !np.image) return res.status(400).json({ error: NEEDS_PHOTO });
  syncMedia(np, req.body);
  np.dispatch = dispatchText(np);
  db().products.unshift(np); log(req.user, `Added product ${np.name}`); save(); res.status(201).json(np);
});
admin.put('/products/:slug', need('products'), (req, res) => {
  const i = db().products.findIndex((x) => x.slug === req.params.slug);
  if (i < 0) return res.status(404).json({ error: 'Not found' });
  const old = db().products[i], body = req.body || {};
  // Small changes from the product list: stock count or status only.
  if (Object.keys(body).every((k) => ['inventory', 'status'].includes(k))) {
    if (body.status === 'active' && !old.image) return res.status(400).json({ error: NEEDS_PHOTO });
    if (body.inventory !== undefined) old.inventory = Math.max(0, Math.floor(Number(body.inventory)) || 0);
    if (['active', 'draft', 'archived'].includes(body.status) && body.status !== old.status) { old.status = body.status; log(req.user, `${body.status === 'archived' ? 'Archived' : body.status === 'draft' ? 'Moved to drafts:' : 'Published'} ${old.name}`); }
    save(); return res.json(old);
  }
  if (tooManyVideos(body)) return res.status(400).json({ error: `A product can have up to ${MAX_VIDEOS} videos` });
  const p = { ...old, ...body, slug: old.slug, id: old.id };
  const problem = checkProduct(p);
  if (problem) return res.status(400).json({ error: problem });
  const dup = p.sku !== old.sku && skuTaken(p.sku, old.slug);
  if (dup) return res.status(400).json({ error: `SKU ${p.sku} is already used by “${dup.name}”. Every product needs its own SKU.` });
  p.image = firstPhoto(p);
  if (p.status === 'active' && !p.image) return res.status(400).json({ error: NEEDS_PHOTO });
  syncMedia(p, body);
  p.dispatch = dispatchText(p);
  db().products[i] = p;
  log(req.user, `Edited ${p.name}`); save(); res.json(p);
});
admin.delete('/products/:slug', need('products'), (req, res) => {
  const p = db().products.find((x) => x.slug === req.params.slug);
  if (!p) return res.status(404).json({ error: 'Not found' });
  db().products = db().products.filter((x) => x !== p);
  // Remembered, so a client product that is deleted is not added again when the server restarts.
  db().deletedSkus = [...new Set([...db().deletedSkus, p.sku, p.slug.toUpperCase()].filter(Boolean))];
  log(req.user, `Deleted product ${p.name}`); save();
  res.json({ ok: true });
});

admin.get('/orders', need('orders'), (req, res) => res.json(db().orders));
admin.put('/orders/:id', need('orders'), (req, res) => {
  const o = db().orders.find((x) => x.id === req.params.id);
  if (!o) return res.status(404).json({ error: 'Not found' });
  const { status, tracking, note } = req.body;
  if (status && status !== o.status) {
    const FLOW = ['paid', 'processing', 'shipped', 'delivered'];
    const ok = (FLOW.includes(o.status) && FLOW.includes(status)) || (o.status === 'pending_payment' && status === 'cancelled');
    if (!ok) return res.status(400).json({ error: `An order that is ${o.status.replace('_', ' ')} can’t be changed to ${String(status).replace('_', ' ')}` });
  }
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
  if (['pending_payment', 'cancelled', 'refunded'].includes(o.status)) return res.status(400).json({ error: 'This order has no payment to refund' });
  if (stripe && o.paymentRef.startsWith('cs_')) {
    const s = await stripe.checkout.sessions.retrieve(o.paymentRef);
    if (s.payment_intent) await stripe.refunds.create({ payment_intent: s.payment_intent });
  }
  const cancel = !!req.body?.cancel;
  if (cancel) restock(o);
  o.status = cancel ? 'cancelled' : 'refunded';
  log(req.user, `${cancel ? 'Cancelled and refunded' : 'Refunded'} ${o.id}`);
  o.notes.push({ at: new Date().toISOString(), text: `${cancel ? 'Order cancelled. ' : ''}Refunded ${o.total} AUD${stripe ? ' via Stripe' : ' (demo)'}` });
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

admin.get('/customers/:email', need('customers'), (req, res) => {
  const email = req.params.email.toLowerCase();
  const orders = db().orders.filter((o) => o.customer.email.toLowerCase() === email);
  const acct = db().customers.find((c) => c.email === email);
  const enquiries = db().enquiries.filter((e) => e.email.toLowerCase() === email);
  if (!orders.length && !acct && !enquiries.length) return res.status(404).json({ error: 'Customer not found' });
  const last = orders[0];
  res.json({
    name: acct?.name || last?.customer.name || enquiries[0].name, email, phone: acct?.phone || last?.customer.phone || enquiries[0]?.phone || '',
    address: acct?.address?.address ? acct.address : last?.shipping || null, registered: !!acct, joined: acct?.createdAt || null, marketing: !!acct?.marketing,
    orders, enquiries, requests: db().buybackRequests.filter((r) => r.customer.email.toLowerCase() === email),
  });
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
const cleanCode = (b) => ({
  type: b.type === 'fixed' ? 'fixed' : 'percent', value: Math.max(0, Number(b.value) || 0),
  end: /^\d{4}-\d{2}-\d{2}$/.test(b.end || '') ? b.end : '', minSpend: Math.max(0, Number(b.minSpend) || 0), limit: Math.max(0, Math.floor(Number(b.limit) || 0)),
  active: b.active !== false,
});
const codeInputError = (code, d) => (!/^[A-Z0-9_-]{2,30}$/.test(code) ? 'Use 2 to 30 letters or numbers for the code' : !d.value ? 'Enter the discount value' : d.type === 'percent' && d.value > 90 ? 'Percentage must be 90 or less' : '');
admin.post('/discounts', need('discounts'), (req, res) => {
  const code = str(req.body?.code, 30).toUpperCase(), d = cleanCode(req.body || {});
  const problem = codeInputError(code, d);
  if (problem) return res.status(400).json({ error: problem });
  if (findCode(code)) return res.status(400).json({ error: 'Code already exists' });
  const n = { code, ...d, uses: 0 };
  db().discounts.push(n); log(req.user, `Created code ${code}`); save(); res.status(201).json(n);
});
admin.put('/discounts/:code', need('discounts'), (req, res) => {
  const d = db().discounts.find((x) => x.code === req.params.code);
  if (!d) return res.status(404).json({ error: 'Not found' });
  const code = str(req.body?.code ?? d.code, 30).toUpperCase(), n = cleanCode({ ...d, ...req.body });
  const problem = codeInputError(code, n);
  if (problem) return res.status(400).json({ error: problem });
  if (code !== d.code && findCode(code)) return res.status(400).json({ error: 'Code already exists' });
  Object.assign(d, n, { code }); log(req.user, `Updated code ${code}`); save(); res.json(d);
});
admin.delete('/discounts/:code', need('discounts'), (req, res) => {
  db().discounts = db().discounts.filter((x) => x.code !== req.params.code);
  log(req.user, `Deleted code ${req.params.code}`); save(); res.json({ ok: true });
});

// Australian Business Number check digits (ABR method).
function abnOk(v) {
  const d = String(v).replace(/\s/g, '');
  if (!/^\d{11}$/.test(d)) return false;
  const w = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  return [...d].reduce((n, c, i) => n + (Number(c) - (i === 0 ? 1 : 0)) * w[i], 0) % 89 === 0;
}
const adminSettings = () => ({ ...db().settings, stripeConnected: !!stripe, mailOn });
admin.get('/settings', need('settings'), (req, res) => res.json(adminSettings()));
admin.put('/settings', need('settings'), (req, res) => {
  const { stripeConnected, mailOn: _m, ...rest } = req.body;
  if (rest.abn) {
    if (!abnOk(rest.abn)) return res.status(400).json({ error: 'That ABN is not valid. Check the 11 digits.' });
    rest.abn = rest.abn.replace(/\s/g, '').replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4');
  }
  if (rest.founding) {
    const f = rest.founding;
    rest.founding = { enabled: !!f.enabled, launchDate: /^\d{4}-\d{2}-\d{2}$/.test(f.launchDate || '') ? f.launchDate : '', months: Math.max(1, Number(f.months) || 12), percent: Math.min(100, Math.max(1, Number(f.percent) || 60)), policyVersion: str(f.policyVersion, 40) || 'Draft 1' };
  }
  db().settings = { ...db().settings, ...rest }; log(req.user, 'Updated store settings'); save(); res.json(adminSettings());
});

/* Lifetime Buyback: calculator history and customer requests */
admin.get('/buyback', need('buyback'), (req, res) => res.json({ percent: foundingInfo().percent, history: db().buybackHistory, requests: db().buybackRequests, types: REQ_TYPES, statuses: REQ_STATUS }));
admin.post('/buyback', need('buyback'), (req, res) => {
  const price = toCents(req.body?.price) / 100;
  if (!(price > 0 && price < 1e7)) return res.status(400).json({ error: 'Enter the price the customer paid' });
  const { percent } = foundingInfo();
  const h = { id: `C${Date.now().toString(36).toUpperCase()}`, price, exGst: exGst(price), percent, amount: buybackOf(price, percent), ref: str(req.body.ref, 120), note: str(req.body.note, 500), by: req.user.name, at: new Date().toISOString() };
  db().buybackHistory = [h, ...db().buybackHistory].slice(0, 500); save(); res.status(201).json(h);
});
admin.delete('/buyback/:id', need('buyback'), (req, res) => { db().buybackHistory = db().buybackHistory.filter((h) => h.id !== req.params.id); save(); res.json({ ok: true }); });
admin.put('/buyback/requests/:id', need('buyback'), (req, res) => {
  const r = db().buybackRequests.find((x) => x.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Not found' });
  const { status, offer, offerNote, note } = req.body || {};
  const at = new Date().toISOString();
  if (offer !== undefined) {
    if (!(Number(offer) > 0)) return res.status(400).json({ error: 'Enter the offer amount' });
    const n = toCents(offer) / 100;
    if (n !== r.amount && !str(offerNote)) return res.status(400).json({ error: 'Explain in writing why the offer is different from the buyback amount' });
    r.offer = n; r.offerNote = str(offerNote, 1000);
  }
  if (status && status !== r.status) {
    if (!Object.hasOwn(REQ_STATUS, String(status))) return res.status(400).json({ error: 'Unknown status' });
    if (['offer', 'accepted', 'paid'].includes(status) && r.offer === null) return res.status(400).json({ error: 'Save the offer amount first' });
    r.status = status; r.history.push({ at, status }); log(req.user, `${r.id}: ${REQ_STATUS[status]}`);
    sendMail({ to: r.customer.email, replyTo: db().settings.email, subject: `Your DIAMORA ${REQ_TYPES[r.type].toLowerCase()} request ${r.id}`, text: `Hi ${r.customer.name.split(' ')[0]},\n\nYour ${REQ_TYPES[r.type].toLowerCase()} request for ${r.name} is now: ${REQ_STATUS[status]}.${status === 'offer' ? `\n\nOur offer is $${r.offer}.${r.offerNote ? ` ${r.offerNote}` : ''}` : ''}\n\nDIAMORA` });
  }
  if (str(note)) r.internal.push({ at, by: req.user.name, text: str(note, 1000) });
  save(); res.json(r);
});

// Sample data can only be reset on a developer's own computer, never on the live website.
admin.post('/reset-demo', need('team'), (req, res) => { if (!/localhost|127\.0\.0\.1/.test(CLIENT_URL)) return res.status(403).json({ error: 'Not available on the live website' }); reset(); res.json({ ok: true }); });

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

/* ---------------- Search engines: page titles, sitemap and pages with real content ---------------- */
const SITE = CLIENT_URL.replace(/\/$/, '');
const DIST = path.join(import.meta.dirname, '..', 'client', 'dist');
const siteData = () => ({ products: db().products.filter((p) => p.status === 'active').map(decorate), store: db().settings, founding: foundingInfo(), site: SITE });
app.get('/api/seo', (req, res) => { const { body, jsonld, ...m } = pageMeta(String(req.query.path || '/'), siteData()); res.json(m); });
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(sitemap(siteData())));
app.get('/robots.txt', (req, res) => res.type('text/plain').send(robots(SITE)));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(express.static(DIST, { index: false, redirect: false }));
app.get('*', (req, res, next) => {
  fs.readFile(path.join(DIST, 'index.html'), 'utf8', (e, html) => {
    if (e) return next();
    const m = pageMeta(req.path, siteData());
    res.status(m.status).set('Cache-Control', 'no-cache').type('html').send(renderPage(html, m));
  });
});
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'File is too large (max 80 MB for video, 10 MB for images)' });
  next(err);
});


const PORT = process.env.API_PORT || 4000;
app.listen(PORT, () => console.log(`DIAMORA API on http://localhost:${PORT} — payments: ${stripe ? 'Stripe' : 'demo mode'}`));
