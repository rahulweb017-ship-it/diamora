// Mirrors server/pricing.js for display. The server re-prices every order at checkout.
export const PURITY_ADD = { '9K': -300, '14K': 0, '18K': 450 };
export const STONE_NAME = { lab: 'Lab-created', natural: 'Natural' };
export const stoneOptions = (p) => (p.stoneChoice ? ['lab', 'natural'] : p.origin === 'none' ? [] : [p.origin]);
export const basePrice = (p, stone) => (!p.stoneChoice ? p.price : stone === 'natural' ? p.priceNatural : p.priceLab);
const applies = (x, stone) => !x.stone || x.stone === 'any' || x.stone === stone;
export const applyPromo = (price, x) => (!x ? price : x.type === 'percent' ? Math.round(price * (1 - x.value / 100)) : Math.max(0, price - x.value));
export function linePrice(p, stone, purity = '14K') {
  const was = basePrice(p, stone) + (PURITY_ADD[purity] ?? 0);
  const promo = (p.promos || []).filter((x) => applies(x, stone)).sort((a, b) => applyPromo(was, a) - applyPromo(was, b))[0] || null;
  return { was, price: applyPromo(was, promo), promo };
}
export const daysLeft = (end) => (end ? Math.max(0, Math.ceil((new Date(end) - Date.now()) / 86400000)) : null);
