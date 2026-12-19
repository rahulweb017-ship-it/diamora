// Prices with promotions. The shared rules (purities, stock, buyback maths) live in rules.js.
import { applyPromo, fullPrice, stoneOptions } from './rules.js';
export { stoneOptions, applyPromo };

export function promoLive(x, now = Date.now()) {
  return x.active && (!x.start || new Date(x.start) <= now) && (!x.end || new Date(x.end) >= now);
}
export function promoApplies(x, p, stone) {
  const scopeOk = x.scope === 'all' || (x.scope === 'category' && x.categories?.includes(p.category)) || (x.scope === 'products' && x.products?.includes(p.slug));
  const stoneOk = !x.stone || x.stone === 'any' || x.stone === stone;
  return scopeOk && stoneOk;
}
// Best live promotion for this product + stone at this price.
export function bestPromo(promotions, p, stone, price) {
  const live = promotions.filter((x) => promoLive(x) && promoApplies(x, p, stone));
  return live.sort((a, b) => applyPromo(price, a) - applyPromo(price, b))[0] || null;
}
export function linePrice(promotions, p, stone, purity) {
  const was = fullPrice(p, stone, purity);
  const promo = bestPromo(promotions, p, stone, was);
  return { was, price: applyPromo(was, promo), promo };
}
// Customers see the badge text. The internal promotion name never leaves the admin panel.
export const promoLabel = (x) => x.badge || (x.type === 'percent' ? `${x.value}% off` : `$${x.value} off`);
export const publicPromo = (x) => x && { id: x.id, type: x.type, value: x.value, badge: promoLabel(x), stone: x.stone, end: x.end };
