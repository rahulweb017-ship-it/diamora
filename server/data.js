import { readFileSync } from 'node:fs';
// Illustrative sample catalogue only. Specs and prices must be verified before publishing.
// Photos: Unsplash (free licence) placeholders until DIAMORA's own photography is supplied.
const U = (id) => `https://images.unsplash.com/photo-${id}`;

const HAND = U('1600143674013-a690b5d25104');
const BOX = U('1559006864-38a01f201f95');

const rings = [
  ['The Aurora', 'oval', 1.5, 'lab', 2499, 'ready', 'Solitaire', 'E', 'VVS1', '1499899833954-5ecd9439d17f', 'rose'],
  ['The Celeste', 'round', 1.2, 'lab', 2190, 'ready', 'Solitaire', 'F', 'VS1', '1677045419454-e8b201856472', 'white'],
  ['The Elara', 'cushion', 2.0, 'lab', 3450, 'made', 'Halo', 'E', 'VS1', '1586104195538-050b9f74f58e', 'white'],
  ['The Isla', 'pear', 1.0, 'natural', 6890, 'made', 'Halo', 'G', 'VS2', '1605100804567-1ffe942b5cd6', 'white'],
  ['The Maeve', 'cushion', 1.8, 'lab', 2950, 'ready', 'Hidden halo', 'F', 'VVS2', '1589674668791-4889d2bba4c6', 'white'],
  ['The Seraphine', 'pear', 1.3, 'lab', 2380, 'made', 'Cluster', 'E', 'VS1', '1607703829739-c05b7beddf60', 'white'],
  ['The Lumen', 'radiant', 2.2, 'lab', 3790, 'ready', 'Halo', 'D', 'VVS1', '1747116404311-55f8d8944e83', 'white'],
  ['The Wren', 'round', 0.9, 'natural', 5490, 'made', 'Side accent', 'G', 'SI1', '1598560917807-1bae44bd2be8', 'yellow'],
  ['The Rosalie', 'round', 1.1, 'lab', 2290, 'ready', 'Trilogy', 'F', 'VS1', '1605100804763-247f67b3557e', 'rose'],
  ['The Marlowe', 'marquise', 1.0, 'lab', 2690, 'made', 'Unique', 'F', 'VS1', '1773134290548-e86562f13a7f', 'yellow'],
  ['The Duet', 'pear', 1.5, 'lab', 3190, 'made', 'Toi et Moi', 'F', 'VS1', '1589674668791-4889d2bba4c6', 'yellow'],
  ['The Juliet Set', 'round', 1.0, 'lab', 2890, 'ready', 'Bridal set', 'F', 'VS1', '1606800052052-a08af7148866', 'yellow'],
  ['The Atlas', 'round', 0.3, 'lab', 1990, 'made', "Men's", 'G', 'VS2', '1622398925373-3f91b1e275f5', 'white'],
  ['The Verity', 'emerald', 1.5, 'lab', 2690, 'ready', 'Solitaire', 'E', 'VS1', '1677045419454-e8b201856472', 'white'],
  ['The Quinn', 'princess', 1.2, 'lab', 2390, 'made', 'Hidden halo', 'F', 'VS1', '1586104195538-050b9f74f58e', 'yellow'],
  ['The Sapphira', 'oval', 1.2, 'natural', 3290, 'made', 'Gemstone', 'F', 'VS1', '1613945407943-59cd755fd69e', 'white'],
];

const other = [
  ['The Halo Studs', 'earrings', 'round', 1.0, 'lab', 1290, 'ready', '1769151591224-2eee6793b885', 'yellow', 'Studs'],
  ['The Bezel Studs', 'earrings', 'round', 0.8, 'lab', 990, 'ready', '1787520309842-6a8e4b7cdd7f', 'yellow', 'Studs'],
  ['The Cascade Drops', 'earrings', 'pear', 2.4, 'lab', 2890, 'made', '1782224743942-fbe4cdf2ce6b', 'white', 'Drops'],
  ['The Laurel Hoops', 'earrings', 'marquise', 1.6, 'lab', 1990, 'made', '1693212793204-bcea856c75fe', 'white', 'Hoops'],
  ['The Cushion Pendant', 'necklaces', 'cushion', 1.2, 'lab', 1690, 'ready', '1589128777073-263566ae5e4d', 'white', 'Pendant'],
  ['The Baguette Bar', 'necklaces', 'emerald', 0.6, 'lab', 1390, 'made', '1771515411694-57fb626159d1', 'yellow', 'Bar'],
  ['The Fine Link Chain', 'necklaces', 'round', 0, 'none', 590, 'ready', '1771515411694-57fb626159d1', 'yellow', 'Chain'],
  ['The Diamond Station Chain', 'necklaces', 'round', 0.5, 'lab', 1190, 'made', '1589128777073-263566ae5e4d', 'white', 'Chain'],
  ['The Tennis Bracelet', 'bracelets', 'round', 5.0, 'lab', 4290, 'ready', '1705575518997-82a71bcc75a2', 'white', 'Tennis'],
  ['The Classic Band', 'wedding', 'round', 0, 'none', 890, 'ready', '1622398925373-3f91b1e275f5', 'yellow', 'Classic'],
  ['The Pavé Band', 'wedding', 'round', 0.5, 'lab', 1490, 'made', '1562249004-1f7289c19c49', 'white', 'Pave'],
  ['The Infinity Eternity', 'wedding', 'round', 1.5, 'lab', 2490, 'made', '1606800052052-a08af7148866', 'white', 'Eternity'],
  ['The Contour Band', 'wedding', 'round', 0.3, 'lab', 1190, 'ready', '1605100804567-1ffe942b5cd6', 'rose', 'Curved'],
  ['The Harbour Band', 'wedding', 'round', 0, 'none', 1290, 'ready', '1622398925373-3f91b1e275f5', 'yellow', 'Mens Classic'],
  ['The Ridge Band', 'wedding', 'round', 0, 'none', 1390, 'made', '1606800052052-a08af7148866', 'white', 'Mens Textured'],
  ['The Meridian Band', 'wedding', 'round', 0.2, 'lab', 1790, 'made', '1607703829739-c05b7beddf60', 'white', 'Mens Diamond'],
];

const NEW = new Set(['The Duet', 'The Marlowe', 'The Sapphira', 'The Laurel Hoops', 'The Fine Link Chain', 'The Diamond Station Chain', 'The Contour Band']);

// The client's own products (photos, video), named by product code until edited in admin.
const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'));

const slug = (n) => n.toLowerCase().replace(/^the /, '').replace(/\s+/g, '-');

export const products = [
  ...rings.map(([name, shape, carat, origin, price, stock, style, colour, clarity, img, metal], i) => ({
    name, shape, carat, origin, price, stock, style, colour, clarity, metal, newArrival: NEW.has(name),
    category: 'engagement',
    sku: `DIA-ER-${String(i + 1).padStart(4, '0')}`,
    image: U(img),
    gallery: [U(img), HAND, BOX],
    description: `A ${carat.toFixed(2)}ct ${shape} centre diamond — lab grown or natural, your choice — in a refined ${style.toLowerCase()} setting, handcrafted with care.`,
  })),
  ...other.map(([name, category, shape, carat, origin, price, stock, img, metal, style], i) => ({
    name, category, shape, carat, origin, price, stock, metal, newArrival: NEW.has(name),
    style: style || (category === 'wedding' ? 'Band' : 'Fine jewellery'),
    colour: 'F', clarity: 'VS1',
    sku: `DIA-FJ-${String(i + 1).padStart(4, '0')}`,
    image: U(img),
    gallery: [U(img)],
    description: `${name.replace('The ', '')} — timeless DIAMORA fine jewellery${carat ? ` with ${carat.toFixed(2)}ct total ${origin === 'lab' ? 'lab grown' : 'natural'} diamonds` : ''}, crafted in solid gold.`,
  })),
  ...catalog.map((c) => ({
    name: c.name, category: c.category, shape: c.shape, carat: c.carat, origin: c.origin, price: c.price, stock: c.stock,
    style: c.style, metal: c.metal, newArrival: false, colour: 'F', clarity: 'VS1', sku: c.code,
    image: c.image, gallery: c.gallery, video: c.video,
    description: `${c.label} ${c.code}, handcrafted in solid gold with lab grown or natural diamonds. Details to be confirmed.`,
  })),
].map((p, i) => ({
  ...p,
  id: i + 1,
  slug: slug(p.name),
  // Two-tone (mixed metal) is offered on selected designs.
  metals: ['The Seraphine', 'The Marlowe', 'The Juliet Set', 'The Wren', 'The Lumen', 'The Atlas'].includes(p.name) ? ['yellow', 'white', 'rose', 'mixed'] : ['yellow', 'white', 'rose'],
  purity: ['9K', '14K', '18K'],
  dispatch: p.stock === 'ready' ? 'Dispatches in 1–2 business days' : 'Made to order: 3–4 weeks',
  report: p.origin === 'lab' ? 'IGI report' : p.origin === 'natural' ? 'GIA report' : 'Not applicable',
}));
