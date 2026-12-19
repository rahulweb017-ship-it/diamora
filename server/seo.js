// Page titles, descriptions, sitemap and ready-made HTML, so search engines see real content without running the app.
import { ARTICLES, WED_ARTICLES } from '../client/src/guideArticles.js';
import { BUYBACK_FAQS, BUYBACK_POLICY, STEPS } from '../client/src/buybackContent.js';
import { CATEGORIES, METALS } from './rules.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const aud = (n) => Number(n).toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });
const cut = (s, n = 158) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,.;:—–-]$/, '')}…`);
const SHOP = {
  engagement: 'Certified lab grown and natural diamond engagement rings, handcrafted in solid gold. Prices in AUD including GST.',
  wedding: 'Classic, eternity and men’s wedding rings in solid gold, designed to sit perfectly with your engagement ring.',
  earrings: 'Diamond studs, drops and hoops in solid gold, with free insured delivery across Australia.',
  necklaces: 'Diamond pendants, bar necklaces and fine gold chains, with free insured delivery across Australia.',
  bracelets: 'Diamond tennis bracelets and fine gold bracelets, with free insured delivery across Australia.',
  diamonds: 'Certified lab grown and natural diamonds in every shape, set in solid gold.',
  new: 'The latest DIAMORA diamond jewellery designs.', sale: 'Limited-time offers on selected diamond jewellery. Prices include GST.',
};
const PAGES = {
  '/about': ['About DIAMORA', 'An Australian online jeweller built on certified diamonds, transparent pricing and a promise for life.'],
  '/contact': ['Contact us', 'Questions about a piece, an order or a diamond? Contact the DIAMORA team. We reply within one business day.'],
  '/faq': ['Frequently asked questions', 'Answers about diamonds, delivery, payments, ring sizes, returns, warranty and the Lifetime Buyback.'],
  '/book': ['Book a free consultation', 'Choose a day and time for a free video or phone consultation with a DIAMORA diamond specialist.'],
  '/lifetime-buyback': ['Lifetime Buyback and Exchange', 'Founding Customers can sell back, exchange or upgrade eligible pieces for 60% of the original purchase price excluding GST, for life.'],
  '/design-your-own': ['Design your own ring', 'Choose a setting, diamond and metal, see an estimated price, and send your design to a DIAMORA jeweller.'],
  '/our-craft': ['Our Craft: how your ring is made', 'Follow a DIAMORA ring through nine steps, from first sketch to final polish.'],
  '/engagement-ring-styles': ['Engagement ring styles', 'Compare solitaire, halo, trilogy, side accent and more engagement ring styles.'],
  '/guides/engagement-rings': ['Engagement ring guides', 'Plain-English guides to choosing an engagement ring: budget, shape, style, the 4Cs, metal and size.'],
  '/guides/wedding-rings': ['Wedding ring guides', 'How to choose wedding rings: timing, styles, widths, matching, metals and engraving.'],
  '/education': ['Diamond education', 'The 4Cs explained, lab grown and natural diamonds compared, and how to choose a metal.'],
  '/ring-size-guide': ['Australian ring size guide', 'Find your Australian ring size at home, with a full chart in millimetres and US sizes.'],
  '/policies/returns': ['30-day returns', 'How to return eligible DIAMORA pieces within 30 days.'],
  '/policies/warranty': ['Lifetime warranty', 'What the DIAMORA lifetime manufacturing warranty covers.'],
  '/policies/buyback': ['Lifetime Buyback and Exchange policy', 'The full policy for the DIAMORA Founding Customer Lifetime Buyback: 60% of the price paid, excluding GST.'],
  '/policies/shipping': ['Shipping and delivery', 'Free insured, signature-required delivery on every order within Australia.'],
  '/policies/terms': ['Terms and conditions', 'Terms for purchases from DIAMORA.'],
  '/policies/privacy': ['Privacy policy', 'How DIAMORA collects, uses and protects your personal information.'],
};
const PRIVATE = { '/account': 'My account', '/checkout': 'Checkout', '/wishlist': 'Wishlist', '/search': 'Search', '/track-order': 'Track your order' };
const GUIDE_REDIRECT = { 'engagement-rings': ARTICLES, 'wedding-rings': WED_ARTICLES };
const NAV = [['Engagement rings', '/shop/engagement'], ['Wedding rings', '/shop/wedding'], ['Diamonds', '/shop/diamonds'], ['Earrings', '/shop/earrings'], ['Necklaces', '/shop/necklaces'], ['Bracelets', '/shop/bracelets'], ['Design your own', '/design-your-own'], ['Our Craft', '/our-craft'], ['Lifetime Buyback', '/lifetime-buyback'], ['Book a consultation', '/book'], ['Contact', '/contact']];

const a = (to, t) => `<a href="${esc(to)}">${esc(t)}</a>`;
const ul = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const list = (products) => ul(products.map((p) => `${a(`/product/${p.slug}`, p.name)} ${aud(p.salePrice ?? p.price)}`));
const secs = (rows) => rows.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join('');

export function pageMeta(rawPath, { products, store, site }) {
  let path = String(rawPath).split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  try { path = decodeURI(path); } catch {}
  const done = (title, description, body = '', extra = {}) => ({
    status: 200, path, title: path === '/' || /DIAMORA/.test(title) ? title : `${title} | DIAMORA`, description: cut(description), canonical: site + path, noindex: false, image: '',
    body: `<main class="ssr container"><h1>${esc(title)}</h1><p>${esc(description)}</p>${body}<nav>${NAV.map(([t, to]) => a(to, t)).join(' ')}</nav></main>`, jsonld: null, ...extra,
  });

  if (path === '/') return done('DIAMORA | Australian Diamond Jewellery', 'Certified lab grown and natural diamond engagement rings, wedding rings and fine jewellery. Designed in Australia, with free insured delivery.', `<h2>New and ready to ship</h2>${list(products.filter((p) => p.available === 'ready').slice(0, 12))}`, {
    jsonld: { '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'DIAMORA', legalName: store.storeName, url: site, logo: `${site}/brand/favicon-180.png`, email: store.email },
  });

  let m = path.match(/^\/product\/([^/]+)$/);
  if (m) {
    const p = products.find((x) => x.slug === m[1]);
    if (p) {
      const price = p.salePrice ?? p.price;
      const desc = p.seoDescription || p.description || `${p.name} by DIAMORA.`;
      const img = p.image.startsWith('/') ? site + p.image : p.image;
      const facts = [p.carat > 0 && `${Number(p.carat).toFixed(2)}ct ${p.shape} diamond`, p.style && `Style: ${p.style}`, `Metals: ${p.metals.map((x) => METALS[x] || x).join(', ')}`, p.goldWeight && `Gold weight: ${p.goldWeight}`, p.bandWidth && `Band width: ${p.bandWidth}`].filter(Boolean);
      return done(p.seoTitle || `${p.name}: ${p.style ? `${p.style} ` : ''}${CATEGORIES[p.category] || ''}`.trim(), desc, `<p><img src="${esc(img)}" alt="${esc(p.name)}" width="500"></p><p><strong>${aud(price)}</strong> including GST</p>${ul(facts.map(esc))}<p>${a(`/shop/${p.category}`, `All ${CATEGORIES[p.category] || 'jewellery'}`)}</p>`, {
        image: img,
        jsonld: { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, image: p.gallery.map((g) => (g.startsWith('/') ? site + g : g)), description: desc, brand: { '@type': 'Brand', name: 'DIAMORA' }, offers: { '@type': 'Offer', url: site + path, priceCurrency: 'AUD', price, availability: `https://schema.org/${{ ready: 'InStock', sold: 'SoldOut', made: 'MadeToOrder' }[p.available]}` } },
      });
    }
  }
  m = path.match(/^\/shop\/([^/]+)$/);
  if (m && (Object.hasOwn(CATEGORIES, m[1]) || Object.hasOwn(SHOP, m[1]))) {
    const c = m[1];
    const items = c === 'diamonds' ? products.filter((p) => p.category === 'engagement') : c === 'new' ? products.filter((p) => p.newArrival) : c === 'sale' ? products.filter((p) => p.promo) : products.filter((p) => p.category === c);
    return done({ diamonds: 'Diamonds', new: 'New arrivals', sale: 'Sale' }[c] || CATEGORIES[c], SHOP[c] || `${CATEGORIES[c]} by DIAMORA, with free insured delivery across Australia.`, list(items), { noindex: !items.length });
  }
  m = path.match(/^\/guides\/(engagement-rings|wedding-rings)\/([^/]+)$/);
  if (m) {
    const g = GUIDE_REDIRECT[m[1]].find((x) => x.slug === m[2]);
    if (g) {
      const body = (g.sections || []).map((s) => `${s.h ? `<h2>${esc(s.h)}</h2>` : ''}${(s.p || []).map((t) => `<p>${esc(t)}</p>`).join('')}`).join('');
      return done(g.title, g.excerpt, body, { image: g.img || '' });
    }
  }
  if (Object.hasOwn(PAGES, path)) {
    const [t, d] = PAGES[path];
    const body = path === '/lifetime-buyback' ? `<ol>${STEPS.map(([h, x]) => `<li><b>${esc(h)}</b> ${esc(x)}</li>`).join('')}</ol>${secs(BUYBACK_FAQS)}`
      : path === '/policies/buyback' ? secs(BUYBACK_POLICY)
        : path.startsWith('/guides/') ? ul(GUIDE_REDIRECT[path.slice(8)].map((g) => a(`${path}/${g.slug}`, g.title))) : '';
    return done(t, d, body);
  }
  if (Object.hasOwn(PRIVATE, path)) return done(PRIVATE[path], PRIVATE[path], '', { noindex: true });
  if (/^\/(order|admin)(\/|$)/.test(path)) return done(path.startsWith('/admin') ? 'Admin' : 'Your order', 'DIAMORA', '', { noindex: true });
  return done('Page not found', 'Sorry, we can’t find that page.', '', { status: 404, noindex: true, canonical: '' });
}

export function renderPage(html, m) {
  const head = [
    `<title>${esc(m.title)}</title>`, `<meta name="description" content="${esc(m.description)}" />`,
    m.canonical && `<link rel="canonical" href="${esc(m.canonical)}" />`, m.noindex && '<meta name="robots" content="noindex" />',
    `<meta property="og:title" content="${esc(m.title)}" />`, `<meta property="og:description" content="${esc(m.description)}" />`, '<meta property="og:type" content="website" />', '<meta property="og:site_name" content="DIAMORA" />',
    m.canonical && `<meta property="og:url" content="${esc(m.canonical)}" />`, m.image && `<meta property="og:image" content="${esc(m.image)}" />`,
    m.jsonld && `<script type="application/ld+json">${JSON.stringify(m.jsonld).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n');
  const body = /^\/(admin|order|account|checkout)/.test(m.path) ? '' : m.body;
  return html.replace(/<meta name="description"[^>]*>\n?/, '').replace(/<title>.*?<\/title>/s, () => head).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

export function sitemap({ products, site }) {
  const cats = [...new Set(products.map((p) => p.category))];
  const urls = ['/', ...cats.map((c) => `/shop/${c}`), '/shop/diamonds', ...(products.some((p) => p.newArrival) ? ['/shop/new'] : []), ...(products.some((p) => p.promo) ? ['/shop/sale'] : []), ...Object.keys(PAGES),
    ...ARTICLES.map((g) => `/guides/engagement-rings/${g.slug}`), ...WED_ARTICLES.map((g) => `/guides/wedding-rings/${g.slug}`), ...products.map((p) => `/product/${p.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(urls)].map((u) => `  <url><loc>${esc(site + u)}</loc></url>`).join('\n')}\n</urlset>\n`;
}
export const robots = (site) => `User-agent: *\nDisallow: /admin\nDisallow: /account\nDisallow: /checkout\nDisallow: /order/\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`;
