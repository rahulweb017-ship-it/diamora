// Shop rules shared by the server and the website: metals, purities, prices, stock and buyback maths.
// server/rules.js and client/src/rules.js must stay identical (npm run check:rules).
export const METALS = { yellow: 'Yellow gold', white: 'White gold', rose: 'Rose gold', platinum: 'Platinum', mixed: 'Mixed metal (two-tone)' };
export const GOLD_PURITIES = ['9K', '14K', '18K'];
export const PLATINUM = 'PT950';
export const purityName = (k) => (k === PLATINUM ? 'Platinum 950' : k);
export const metalLine = (metal, purity) => (metal === 'platinum' ? 'Platinum 950' : `${METALS[metal] || metal} · ${purity}`);
// Standard difference from the 14K price, used when a product has no price of its own for that purity.
export const PURITY_ADD = { '9K': -300, '14K': 0, '18K': 450, [PLATINUM]: 450 };

export const CATEGORIES = { engagement: 'Engagement rings', wedding: 'Wedding rings', rings: 'Dress & fashion rings', earrings: 'Earrings', necklaces: 'Necklaces', pendants: 'Pendants', chains: 'Chains', bracelets: 'Bracelets', bangles: 'Bangles', mens: 'Men’s jewellery', sets: 'Jewellery sets' };
export const RING_CATS = ['engagement', 'wedding', 'rings'];
export const SHAPES = ['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant', 'asscher', 'heart'];
const ENG = [['solitaire', 'Solitaire'], ['halo', 'Halo'], ['side-accent', 'Side Accent'], ['unique', 'Unique'], ['toi-et-moi', 'Toi et Moi'], ['trilogy', 'Trilogy'], ['bridal-set', 'Bridal Set'], ['hidden-halo', 'Hidden Halo'], ['cluster', 'Cluster'], ['mens', 'Men’s'], ['gemstone', 'Gemstone']];
export const STYLES = {
  engagement: ENG,
  wedding: [['classic', 'Classic'], ['pave', 'Pavé'], ['eternity', 'Eternity'], ['curved', 'Curved'], ['mens-classic', 'Men’s classic'], ['mens-textured', 'Men’s textured'], ['mens-diamond', 'Men’s diamond']],
  rings: [['stacking', 'Stacking'], ['cocktail', 'Cocktail'], ['signet', 'Signet'], ['eternity', 'Eternity'], ['gemstone', 'Gemstone']],
  earrings: [['studs', 'Studs'], ['drops', 'Drops'], ['hoops', 'Hoops']],
  necklaces: [['pendant', 'Pendant'], ['bar', 'Bar'], ['chain', 'Chain'], ['tennis', 'Tennis']],
  pendants: [['solitaire', 'Solitaire'], ['halo', 'Halo'], ['initial', 'Initial'], ['heart', 'Heart']],
  chains: [['cable', 'Cable'], ['curb', 'Curb'], ['box', 'Box'], ['rope', 'Rope']],
  bracelets: [['tennis', 'Tennis'], ['chain', 'Chain'], ['charm', 'Charm']],
  bangles: [['classic', 'Classic'], ['diamond', 'Diamond set']],
  mens: [['rings', 'Rings'], ['chains', 'Chains'], ['bracelets', 'Bracelets']],
  sets: [['bridal-set', 'Bridal set'], ['matching', 'Matching set']],
};
export const styleKey = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').trim().replace(/\s+/g, '-');

/* ---------- Prices ---------- */
export const stoneOptions = (p) => (p.stoneChoice ? ['lab', 'natural'] : p.origin === 'none' ? [] : [p.origin]);
export const basePrice = (p, stone) => (!p.stoneChoice ? p.price : stone === 'natural' ? p.priceNatural : p.priceLab);
export function purityOptions(p, metal) {
  if (metal === 'platinum') return [PLATINUM];
  const own = (p.purity || []).filter((k) => GOLD_PURITIES.includes(k));
  return own.length ? own : ['14K'];
}
export function defaultPurity(p, metal = p.metal) {
  const o = purityOptions(p, metal);
  return o.includes('14K') ? '14K' : o[0];
}
// A price typed for this purity wins; otherwise the 14K price plus the standard difference.
export const ownPurityPrice = (p, stone, purity) => Number(p.purityPrices?.[p.stoneChoice ? stone : 'one']?.[purity]) || 0;
export const fullPrice = (p, stone, purity) => (purity !== '14K' && ownPurityPrice(p, stone, purity)) || Math.max(1, Number(basePrice(p, stone)) + (PURITY_ADD[purity] ?? 0));
export const applyPromo = (price, x) => (!x ? price : x.type === 'percent' ? Math.round(price * (1 - x.value / 100)) : Math.max(0, price - x.value));

/* ---------- Stock ---------- */
// 'ready' = can ship now, 'sold' = sold out, 'made' = made to order.
// The units in stock are always the product's default stone; the other stone is made to order.
export function availability(p, stone = p.origin) {
  if (p.stock !== 'ready') return 'made';
  if (p.stoneChoice && stone !== p.origin) return 'made';
  if (Number(p.inventory) > 0) return 'ready';
  return p.whenSoldOut === 'made' ? 'made' : 'sold';
}

/* ---------- Photos and videos for each metal ---------- */
export function mediaFor(p, metal) {
  const m = p.metalMedia?.[metal];
  const gallery = m?.gallery?.length ? m.gallery : p.gallery?.length ? p.gallery : [p.image].filter(Boolean);
  const videos = (m && (m.gallery?.length || m.videos?.length) ? m.videos || [] : p.videos || [p.video]).filter(Boolean);
  return { image: gallery[0] || '', gallery, videos };
}

/* ---------- Lifetime Buyback: a percentage of the price paid, excluding GST. All in cents. ---------- */
export const toCents = (n) => Math.round(Number(n || 0) * 100);
export const exGst = (dollars) => Math.round((toCents(dollars) * 10) / 11) / 100;
export const buybackOf = (dollars, percent = 60) => Math.round((toCents(dollars) * 10 * percent) / 1100) / 100;
export const gstOf = (dollars) => Math.round(toCents(dollars) / 11) / 100;

/* ---------- Australian national public holidays ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const isoDay = iso;
function easterSunday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
export function holidays(y) {
  const out = new Set();
  const add = (d) => out.add(iso(d));
  const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const orMonday = (m, d) => { const x = new Date(y, m, d); add(x); if (x.getDay() === 6) add(shift(x, 2)); if (x.getDay() === 0) add(shift(x, 1)); };
  orMonday(0, 1); orMonday(0, 26); // New Year's Day, Australia Day
  const e = easterSunday(y); add(shift(e, -2)); add(shift(e, 1));
  add(new Date(y, 3, 25)); // Anzac Day
  const june = new Date(y, 5, 1); add(shift(june, ((8 - june.getDay()) % 7) + 7)); // King's Birthday (most states)
  const xmas = new Date(y, 11, 25).getDay();
  add(new Date(y, 11, 25)); add(new Date(y, 11, 26));
  if (xmas === 5) add(new Date(y, 11, 28)); // Boxing Day on a Saturday
  if (xmas === 6) { add(new Date(y, 11, 27)); add(new Date(y, 11, 28)); }
  if (xmas === 0) add(new Date(y, 11, 27));
  return out;
}
export const isHoliday = (d) => holidays(d.getFullYear()).has(iso(d));
export const isBusinessDay = (d) => d.getDay() !== 0 && d.getDay() !== 6 && !isHoliday(d);

/* ---------- Ring sizes (Australian / UK letters, BS 6820): one chart for the whole site ---------- */
const US = ['2¾', '3¼', '3¾', '4¼', '4¾', '5¼', '5¾', '6¼', '6¾', '7¼', '7¾', '8¼', '8¾', '9¼', '9¾', '10¼', '10¾', '11¼', '11¾', '12¼', '12½'];
// [letter, inside diameter mm, circumference mm, US size]
export const RING_SIZES = 'FGHIJKLMNOPQRSTUVWXYZ'.split('').map((l, i) => { const c = 43.75 + 1.25 * i; return [l, +(c / Math.PI).toFixed(1), +c.toFixed(2), US[i]]; });
export function sizesFor(p) {
  const all = RING_SIZES.map(([s]) => s);
  const a = Math.max(0, all.indexOf(p.sizeFrom)), b = all.indexOf(p.sizeTo);
  return RING_SIZES.slice(a, (b < a ? all.length - 1 : b) + 1);
}
