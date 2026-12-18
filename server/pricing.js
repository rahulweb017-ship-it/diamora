// Single source of truth for prices: stone type, gold purity and automatic promotions.
export const PURITY_ADD = { '9K': -300, '14K': 0, '18K': 450 };

export function stoneOptions(p) {
  if (p.stoneChoice) return ['lab', 'natural'];
  return p.origin === 'none' ? [] : [p.origin];
}
export function basePrice(p, stone) {
  if (!p.stoneChoice) return p.price;
  return stone === 'natural' ? p.priceNatural : p.priceLab;
}
export function promoLive(x, now = Date.now()) {
  return x.active && (!x.start || new Date(x.start) <= now) && (!x.end || new Date(x.end) >= now);
}
export function promoApplies(x, p, stone) {
  const scopeOk = x.scope === 'all' || (x.scope === 'category' && x.categories?.includes(p.category)) || (x.scope === 'products' && x.products?.includes(p.slug));
  const stoneOk = !x.stone || x.stone === 'any' || x.stone === stone;
  return scopeOk && stoneOk;
}
export const applyPromo = (price, x) => (!x ? price : x.type === 'percent' ? Math.round(price * (1 - x.value / 100)) : Math.max(0, price - x.value));

// Best live promotion for this product + stone at this price.
export function bestPromo(promotions, p, stone, price) {
  const live = promotions.filter((x) => promoLive(x) && promoApplies(x, p, stone));
  return live.sort((a, b) => applyPromo(price, a) - applyPromo(price, b))[0] || null;
}
export function linePrice(promotions, p, stone, purity) {
  const was = basePrice(p, stone) + (PURITY_ADD[purity] ?? 0);
  const promo = bestPromo(promotions, p, stone, was);
  return { was, price: applyPromo(was, promo), promo };
}
export const publicPromo = (x) => x && { id: x.id, name: x.name, type: x.type, value: x.value, badge: x.badge, stone: x.stone, end: x.end };
