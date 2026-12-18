// Unsplash (free licence) sample photography. Replace with DIAMORA's own photos before launch.
const U = (id) => `https://images.unsplash.com/photo-${id}`;

export const IMG = {
  hero: U('1611652022419-a9419f74343d'),
  heroRing: U('1499899833954-5ecd9439d17f'),
  hand: U('1600143674013-a690b5d25104'),
  handNecklace: U('1762505464446-c0760d740aee'),
  necklaceModel: U('1761569105762-c54a69466d06'),
  bands: U('1606800052052-a08af7148866'),
  bandsRoses: U('1515934751635-c81c6bc9a2d8'),
  loose: U('1599707367072-cd6ada2bc375'),
  looseShapes: U('1721919850259-2a15f09caeb2'),
  gift: U('1613945407943-59cd755fd69e'),
  couple: U('1529634806980-85c3dd6d34ac'),
  bw: U('1773134290548-e86562f13a7f'),
  box: U('1512163143273-bde0e3cc7407'),
  cat: {
    Engagement: U('1605100804763-247f67b3557e'),
    Wedding: U('1622398925373-3f91b1e275f5'),
    Earrings: U('1787520309842-6a8e4b7cdd7f'),
    Necklaces: U('1762505464446-c0760d740aee'),
    Bracelets: U('1705575518997-82a71bcc75a2'),
    'Loose Diamonds': U('1721919850259-2a15f09caeb2'),
  },
};

export const img = (src, w = 800, h) => `${src}?w=${w}${h ? `&h=${h}` : ''}&fit=crop&q=80&auto=format`;
