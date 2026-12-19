// Tiny JSON-file database for the demo. Swap for Postgres / Shopify Admin API in the full build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { buybackOf } from './rules.js';
import { products as seedProducts } from './data.js';

export const PERMISSIONS = {
  dashboard: 'Dashboard & reports', orders: 'Orders & refunds', products: 'Products & stock', customers: 'Customers',
  enquiries: 'Enquiries', discounts: 'Discount codes', buyback: 'Buyback calculator', content: 'Homepage & content',
  settings: 'Payments & settings', team: 'Team & permissions',
};
export const ROLES = {
  owner: ['Owner', Object.keys(PERMISSIONS)],
  manager: ['Store manager', ['dashboard', 'orders', 'products', 'customers', 'enquiries', 'discounts', 'buyback', 'content']],
  fulfilment: ['Fulfilment', ['orders', 'products']],
  sales: ['Sales consultant', ['dashboard', 'customers', 'enquiries', 'buyback']],
  content: ['Content editor', ['products', 'content']],
};
export function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return `${salt}:${crypto.scryptSync(pw, salt, 32).toString('hex')}`;
}
export function checkPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  const a = Buffer.from(hash, 'hex'), b = crypto.scryptSync(pw, salt, 32);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const U = (id) => `https://images.unsplash.com/photo-${id}`;
const seedSlides = () => [
  { id: 's1', enabled: true, image: U('1611652022419-a9419f74343d'), video: '', eyebrow: 'The DIAMORA Collection', title: 'Brilliance, made to be kept forever.', text: 'Certified diamonds, honest pricing and a lifetime buyback promise. Designed in Australia, crafted for a lifetime.', cta1: { label: 'Shop Engagement Rings', link: '/shop/engagement' }, cta2: { label: 'Shop Ready to Ship', link: '/shop/engagement?stock=ready' } },
  { id: 's2', enabled: true, image: U('1613945407943-59cd755fd69e'), video: '', eyebrow: 'The Gift Edit', title: 'Give something brilliant this Christmas.', text: 'Order by 20 December for insured express delivery before Christmas.', cta1: { label: 'Shop Gifts', link: '/shop/earrings' }, cta2: { label: 'Book a consultation', link: '/#consult' } },
  { id: 's3', enabled: true, image: U('1529634806980-85c3dd6d34ac'), video: 'https://videos.pexels.com/video-files/8246471/8246471-hd_1920_1080_25fps.mp4', eyebrow: 'Design Your Own', title: 'A ring that is entirely yours.', text: 'Work one-on-one with our designers — from diamond to CAD to your finger.', cta1: { label: 'Start designing', link: '/#consult' }, cta2: { label: 'Browse settings', link: '/shop/engagement' } },
];
// Diamond pieces can be bought as lab grown or natural. Natural is priced from the lab price
// (illustrative ~2.4x for the sample; the client sets real prices per product in admin).
const r10 = (n) => Math.round(n / 10) * 10;
function withStones(p) {
  if (p.origin === 'none') return { ...p, stoneChoice: false };
  const priceLab = p.origin === 'lab' ? p.price : r10(p.price * 0.42);
  const priceNatural = p.origin === 'natural' ? p.price : r10(p.price * 2.4);
  return { ...p, stoneChoice: true, priceLab, priceNatural };
}
const day = 86400000;
const seedPromotions = () => [
  { id: 'pr1', name: 'Summer Sale', type: 'percent', value: 15, scope: 'category', categories: ['earrings', 'necklaces'], products: [], stone: 'any', start: new Date(Date.now() - 3 * day).toISOString(), end: new Date(Date.now() + 14 * day).toISOString(), active: true, badge: 'Summer Sale −15%', banner: 'Summer Sale — 15% off earrings & necklaces' },
  { id: 'pr2', name: 'Lab Grown engagement week', type: 'fixed', value: 250, scope: 'category', categories: ['engagement'], products: [], stone: 'lab', start: new Date(Date.now() + 20 * day).toISOString(), end: new Date(Date.now() + 27 * day).toISOString(), active: true, badge: '$250 off', banner: '$250 off lab grown engagement rings this week' },
];
const seedUsers = () => [
  { id: 'u1', name: 'Store Owner', email: 'owner@diamora.com.au', role: 'owner', permissions: ROLES.owner[1], active: true, password: hashPassword(process.env.ADMIN_PASSWORD || 'diamora-admin'), lastLogin: null },
  { id: 'u2', name: 'Fulfilment Team', email: 'dispatch@diamora.com.au', role: 'fulfilment', permissions: ROLES.fulfilment[1], active: true, password: hashPassword(process.env.STAFF_PASSWORD || 'dispatch-demo'), lastLogin: null },
];

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'db.json');

const FIRST = ['Olivia', 'Jack', 'Charlotte', 'Noah', 'Amelia', 'William', 'Isla', 'Henry', 'Mia', 'Lucas', 'Ava', 'Leo', 'Grace', 'Oliver', 'Chloe'];
const LAST = ['Taylor', 'Nguyen', 'Smith', 'Wilson', 'Brown', 'Patel', 'Martin', 'Kelly', 'Walker', 'Chen'];
const CITIES = [['Sydney', 'NSW', '2000'], ['Melbourne', 'VIC', '3000'], ['Brisbane', 'QLD', '4000'], ['Perth', 'WA', '6000'], ['Adelaide', 'SA', '5000'], ['Hobart', 'TAS', '7000'], ['Canberra', 'ACT', '2600'], ['Gold Coast', 'QLD', '4217']];
const STATUSES = ['paid', 'processing', 'shipped', 'delivered', 'delivered', 'delivered'];
const METHODS = ['card', 'card', 'card', 'afterpay', 'apple_pay', 'google_pay', 'paypal'];

// Deterministic pseudo-random so the demo data is the same every reset.
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const pick = (a) => a[Math.floor(rnd() * a.length)];

function demoOrders(products) {
  const orders = [];
  const now = Date.now();
  for (let i = 0; i < 90; i++) {
    const p = pick(products);
    const first = pick(FIRST), last = pick(LAST), [city, state, postcode] = pick(CITIES);
    const daysAgo = Math.floor(Math.pow(rnd(), 1.25) * 90); // more recent orders, gentle growth curve
    const status = daysAgo < 2 ? 'paid' : daysAgo < 5 ? pick(['processing', 'shipped']) : pick(STATUSES);
    const qty = rnd() > 0.85 ? 2 : 1;
    orders.push({
      id: `DIA-${String(1001 + i)}`,
      createdAt: new Date(now - daysAgo * 86400000 - Math.floor(rnd() * 80000000)).toISOString(),
      status,
      paymentMethod: pick(METHODS),
      paymentRef: `demo_${Math.floor(rnd() * 1e9).toString(36)}`,
      customer: { name: `${first} ${last}`, email: `${first}.${last}@example.com`.toLowerCase(), phone: '04' + String(Math.floor(rnd() * 1e8)).padStart(8, '0') },
      shipping: { address: `${Math.floor(rnd() * 200) + 1} Example St`, city, state, postcode },
      items: [{ slug: p.slug, name: p.name, image: p.image, price: p.price, qty, metal: p.metal, purity: '14K', size: p.category === 'engagement' ? pick(['K', 'L', 'M', 'N']) : '' }],
      subtotal: p.price * qty, shippingFee: 0, discount: 0, total: p.price * qty,
      tracking: ['shipped', 'delivered'].includes(status) ? `AP${Math.floor(rnd() * 1e9)}AU` : '',
      notes: [],
      demo: true,
    });
  }
  orders.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).forEach((o, i) => { o.id = `DIA-${1001 + i}`; });
  return orders.reverse();
}

// A demo shopper account linked to some sample orders, so the client can see "My account" with history.
function demoCustomer(orders) {
  const o = orders.find((x) => x.status === 'delivered') || orders[0];
  const email = 'customer@example.com';
  orders.filter((x) => x.customer.email === o.customer.email).forEach((x) => { x.customer = { ...x.customer, email }; });
  return { id: 'cdemo', name: o.customer.name, email, password: hashPassword('customer-demo'), phone: '0400 000 000', address: { address: '1 Demo Street', city: o.shipping.city, state: o.shipping.state, postcode: o.shipping.postcode }, marketing: true, createdAt: new Date(Date.now() - 120 * 86400000).toISOString() };
}
function fresh() {
  const products = seedProducts.map((p, i) => ({ ...withStones(p), inventory: p.stock === 'ready' ? 2 + (i % 5) : 0, status: 'active', video: p.video || (i === 0 || i === 1 ? 'https://videos.pexels.com/video-files/8246471/8246471-hd_1920_1080_25fps.mp4' : '') }));
  const orders = demoOrders(products);
  return {
    products,
    orders,
    enquiries: [
      { id: 'ENQ-1', name: 'Sophie Walker', email: 'sophie@example.com', message: 'Looking for a 2ct oval in yellow gold, budget around $4k.', type: 'consultation', status: 'new', at: new Date(Date.now() - 3600e3 * 5).toISOString() },
      { id: 'ENQ-2', name: 'Daniel Chen', email: 'daniel@example.com', message: 'Can you remodel my grandmother\'s ring into a pendant?', type: 'custom', status: 'contacted', at: new Date(Date.now() - 86400e3 * 2).toISOString() },
    ],
    users: seedUsers(),
    customers: [demoCustomer(orders)],
    promotions: seedPromotions(),
    slides: seedSlides(),
    activity: [],
    discounts: [
      { code: 'WELCOME10', type: 'percent', value: 10, active: true, uses: 4 },
      { code: 'XMAS200', type: 'fixed', value: 200, active: true, uses: 2 },
    ],
    settings: {
      storeName: 'DIAMORA PTY LTD', abn: '', email: 'hello@diamora.com.au', phone: '1300 000 000',
      currency: 'AUD', gstRate: 10, pricesIncludeGst: true,
      freeShippingThreshold: 0, expressShippingFee: 0,
      payments: {
        mode: 'test',
        stripe: { enabled: true, label: 'Card (Visa, Mastercard, Amex)' },
        apple_pay: { enabled: true, label: 'Apple Pay' },
        google_pay: { enabled: true, label: 'Google Pay' },
        afterpay: { enabled: true, label: 'Afterpay — 4 interest-free payments' },
        paypal: { enabled: true, label: 'PayPal' },
        zip: { enabled: false, label: 'Zip Pay' },
      },
    },
  };
}

// The client's photos and videos sorted by metal colour (made from the original folders).
let METAL_MEDIA = {};
try { METAL_MEDIA = JSON.parse(fs.readFileSync(path.join(path.dirname(FILE), 'catalog-media.json'), 'utf8')); } catch {}
const withMetalMedia = (p) => {
  const own = METAL_MEDIA[String(p.slug).toUpperCase()];
  // Only when the photos are still the imported ones: photos chosen in the admin panel are never replaced.
  if (p.metalMedia || !own || !(p.gallery || []).every((g) => g.startsWith('/uploads/catalog/'))) return p;
  return { ...p, metalMedia: own };
};

const defaultFounding = () => ({ enabled: true, launchDate: '', months: 12, percent: 60, policyVersion: 'Draft 1' });
const DEFAULT_HOURS = 'Mon–Fri 10am–6pm · Sat 10am–4pm (Sydney time)';

// Sample orders only: fill in the details that real orders save (stone type, ring size, price paid, buyback).
function completeDemoOrder(o, products, i) {
  if (!o.demo || o.items.every((l) => l.paid !== undefined)) return false;
  for (const l of o.items) {
    const p = products.find((x) => x.slug === l.slug);
    l.stone = l.stone || p?.origin || 'lab';
    if (!l.size && ['engagement', 'wedding'].includes(p?.category)) l.size = 'KLMNOP'[i % 6];
    l.was = l.was ?? l.price;
    l.paid = l.price * l.qty;
    l.buyback = buybackOf(l.paid);
  }
  o.founding = { percent: 60, policyVersion: 'Sample', enrolledAt: o.createdAt };
  return true;
}

let db;
export function load() {
  if (db) return db;
  try { db = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { db = fresh(); save(); }
  // migrate older demo files
  let changed = false;
  if (!db.users) { db.users = seedUsers(); changed = true; }
  if (!db.slides) { db.slides = seedSlides(); changed = true; }
  if (!db.activity) { db.activity = []; changed = true; }
  if (!db.customers) { db.customers = []; changed = true; }
  if (!db.promotions) { db.promotions = seedPromotions(); changed = true; }
  if (db.products.some((p) => p.stoneChoice === undefined)) { db.products = db.products.map(withStones); changed = true; }
  // Add the client's own products (codes from catalog.json) that are not in the store yet.
  // Existing products and admin edits are never touched.
  if (!db.deletedSkus) { db.deletedSkus = []; changed = true; }
  const have = new Set([...db.products.map((p) => p.sku), ...db.products.map((p) => p.slug.toUpperCase()), ...db.deletedSkus]);
  let nextId = Math.max(0, ...db.products.map((p) => Number(p.id) || 0)) + 1;
  const add = seedProducts.filter((p) => /^MJR/.test(p.sku) && !have.has(p.sku));
  if (add.length) {
    db.products.push(...add.map((p) => ({ ...withStones(p), id: nextId++, inventory: 0, status: 'active', video: p.video || '' })));
    changed = true;
  }
  for (const [i, p] of db.products.entries()) { const n = withMetalMedia(p); if (n !== p) { db.products[i] = n; changed = true; } }
  for (const k of ['buybackRequests', 'buybackHistory']) if (!db[k]) { db[k] = []; changed = true; }
  const S = db.settings;
  if (!S.founding) { S.founding = defaultFounding(); changed = true; }
  if (!S.hours) { S.hours = DEFAULT_HOURS; changed = true; }
  if (!S.policiesApproved) { S.policiesApproved = {}; changed = true; }
  if (S.buyback) { delete S.buyback; changed = true; } // old gold-weight rates
  db.orders.forEach((o, i) => { if (completeDemoOrder(o, db.products, i)) changed = true; });
  // The consultation form is now its own booking page.
  for (const x of db.slides) for (const c of [x.cta1, x.cta2]) if (c?.link === '/#consult') { c.link = /design/i.test(c.label) ? '/design-your-own' : '/book'; changed = true; }
  if (changed) save();
  return db;
}
export function log(user, text) {
  db.activity.unshift({ at: new Date().toISOString(), user: user?.name || 'System', text });
  db.activity = db.activity.slice(0, 200);
}
export function save() { fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); }
export function reset() { db = fresh(); save(); db = undefined; return load(); }
