// Prices for display. The server works out every price again at checkout (server/pricing.js).
import { applyPromo, fullPrice, stoneOptions } from './rules.js';
export { stoneOptions, applyPromo };
export const STONE_NAME = { lab: 'Lab Grown', natural: 'Natural' };
const applies = (x, stone) => !x.stone || x.stone === 'any' || x.stone === stone;
export function linePrice(p, stone, purity) {
  const was = fullPrice(p, stone, purity);
  const promo = (p.promos || []).filter((x) => applies(x, stone)).sort((a, b) => applyPromo(was, a) - applyPromo(was, b))[0] || null;
  return { was, price: applyPromo(was, promo), promo };
}
export const daysLeft = (end) => (end ? Math.max(0, Math.ceil((new Date(end) - Date.now()) / 86400000)) : null);
