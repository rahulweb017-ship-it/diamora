// Engagement ring guidance articles (original DIAMORA copy — draft for client review).
const U = (id) => `https://images.unsplash.com/photo-${id}`;
const P = {
  ring1: U('1605100804763-247f67b3557e'), ring2: U('1605100804567-1ffe942b5cd6'), ring3: U('1589674668791-4889d2bba4c6'),
  ring4: U('1607703829739-c05b7beddf60'), ring5: U('1598560917807-1bae44bd2be8'), ring6: U('1586104195538-050b9f74f58e'),
  hand: U('1600143674013-a690b5d25104'), loose: U('1599707367072-cd6ada2bc375'), shapes: U('1721919850259-2a15f09caeb2'),
  bands: U('1606800052052-a08af7148866'), couple: U('1529634806980-85c3dd6d34ac'), box: U('1512163143273-bde0e3cc7407'),
  gold: U('1622398925373-3f91b1e275f5'), marquise: U('1773134290548-e86562f13a7f'), hero: U('1499899833954-5ecd9439d17f'),
};

export const ENG_CATS = ['All', 'Getting started', 'Settings & styles', 'Diamonds', 'Metals', 'Sizing & care'];

export const ARTICLES = [
  { slug: 'how-to-choose-an-engagement-ring', cat: 'Getting started', date: '2026-12-10', mins: 9, img: P.hand, featured: true, stepGuide: true,
    title: 'How to Choose an Engagement Ring: The Step-by-Step Guide',
    excerpt: 'Budget, shape, setting, the 4Cs, metal and size — everything in the order you’ll actually decide it.' },

  { slug: 'engagement-ring-basics', cat: 'Getting started', date: '2026-12-02', mins: 5, img: P.ring1,
    title: 'Engagement Ring Basics: The Words You’ll Hear',
    excerpt: 'Head, shank, claws, gallery — a plain-English glossary before you start shopping.',
    sections: [
      { h: 'The parts of a ring', p: ['Every engagement ring has the same anatomy. The centre stone sits in the head (the part that holds it), which is attached to the band, also called the shank. Small metal tips called claws or prongs grip the diamond.'],
        list: [['Head', 'The setting that holds the centre stone'], ['Shank', 'The band that wraps around the finger'], ['Claws', 'Metal tips holding the stone — usually 4 or 6'], ['Gallery', 'The side profile under the stone, often decorated'], ['Shoulders', 'Where the band meets the head; sometimes set with diamonds']] },
      { h: 'Setting versus style', p: ['“Setting” describes how the stone is held — claws, bezel or pavé. “Style” is the overall look — solitaire, halo, trilogy. You’ll often choose a style first, then fine-tune the setting.'] },
      { h: 'Where to begin', p: ['Start with what they already wear. Do they prefer gold or silver tones? Delicate or bold pieces? Those two answers narrow the choice more than anything else.'], cta: ['Read the step-by-step guide', 'how-to-choose-an-engagement-ring'] },
    ] },

  { slug: 'how-much-to-spend', cat: 'Getting started', date: '2026-11-20', mins: 6, img: P.box,
    title: 'How Much Should You Spend on an Engagement Ring?',
    excerpt: 'Forget the “three months’ salary” rule. Here’s how to set a budget that feels right — and stretch it further.',
    sections: [
      { h: 'There is no rule', p: ['The famous salary guideline started as an advertising campaign, not advice. The right budget is the one you can spend comfortably without stress — many Australian couples spend between $2,000 and $6,000.'] },
      { h: 'Where your money goes', p: ['The centre diamond is usually 60–80% of the price. Its cut, colour, clarity and carat all affect cost, and carat has the steepest curve: prices jump at 0.50ct, 1.00ct and 1.50ct.'],
        tips: ['Choose 0.90ct instead of 1.00ct — the difference is invisible, the saving is not', 'Prioritise cut grade; it drives sparkle more than anything else', 'G–H colour looks white once set', 'Lab Grown diamonds cost much less for the same size'] },
      { h: 'Spreading the cost', p: ['Afterpay lets you pay in four interest-free instalments. For larger pieces, talk to us about a lay-by arrangement.'], cta: ['Shop under $2,500', '/shop/engagement?price=0-2500'] },
    ] },

  { slug: 'engagement-ring-setting-styles', cat: 'Settings & styles', date: '2026-11-12', mins: 7, img: P.ring2, featured: true,
    title: 'Engagement Ring Setting Styles: The Complete Guide',
    excerpt: 'Solitaire, halo, hidden halo, trilogy, side accent and more — how each looks and who it suits.',
    sections: [
      { h: 'Solitaire', p: ['A single diamond on a plain band. It shows off the centre stone, suits every shape, and pairs easily with any wedding band.'], cta: ['Shop solitaire', '/shop/engagement?style=solitaire'] },
      { h: 'Halo', p: ['A ring of small diamonds surrounds the centre stone, making it look up to half a carat larger and adding extra sparkle.'], cta: ['Shop halo', '/shop/engagement?style=halo'] },
      { h: 'Hidden halo', p: ['The halo sits underneath the centre stone, visible only from the side. Clean from above, with a secret sparkle in profile.'], cta: ['Shop hidden halo', '/shop/engagement?style=hidden-halo'] },
      { h: 'Trilogy', p: ['Three stones side by side, traditionally representing past, present and future. Side stones can match the centre shape or contrast it.'], cta: ['Shop trilogy', '/shop/engagement?style=trilogy'] },
      { h: 'Side accent', p: ['Small diamonds set into the band (pavé or channel) add sparkle along the finger without competing with the centre stone.'], cta: ['Shop side accent', '/shop/engagement?style=side-accent'] },
      { h: 'Unique & cluster', p: ['Toi et moi, east-west, cluster and vintage-inspired designs for anyone who wants something less expected.'], cta: ['Shop unique', '/shop/engagement?style=unique'] },
    ] },

  { slug: 'hidden-halo-engagement-rings', cat: 'Settings & styles', date: '2026-10-28', mins: 4, img: P.ring3,
    title: 'Hidden Halo Rings: The Detail Only You Know About',
    excerpt: 'A subtle row of diamonds beneath the centre stone — why this setting is so popular right now.',
    sections: [
      { h: 'What is a hidden halo?', p: ['Instead of framing the diamond from above, a hidden halo wraps a thin row of small diamonds around the base of the head. From the top the ring looks like a clean solitaire; from the side it catches the light.'] },
      { h: 'Why people love it', tips: ['Keeps a minimal look from above', 'Adds sparkle when the hand moves', 'Works beautifully with oval, pear and round shapes', 'Usually only a small price increase over a solitaire'] },
      { h: 'Things to know', p: ['The halo diamonds sit close to the band, so choose a curved or slightly spaced wedding band if you want both rings to sit flush.'], cta: ['Shop hidden halo rings', '/shop/engagement?style=hidden-halo'] },
    ] },

  { slug: 'high-set-vs-low-set', cat: 'Settings & styles', date: '2026-10-14', mins: 4, img: P.ring4,
    title: 'High-Set vs Low-Set: Choosing the Right Profile',
    excerpt: 'How high the diamond sits changes the look, the sparkle and how practical the ring is day to day.',
    sections: [
      { h: 'High-set', p: ['The diamond sits well above the band. More light enters the stone and it looks dramatic — and a straight wedding band can sit right underneath.'], tips: ['Maximum light and visibility', 'More likely to catch on clothing and gloves'] },
      { h: 'Low-set', p: ['The diamond sits close to the finger. It’s protected and comfortable — ideal for active lifestyles, healthcare workers and anyone who works with their hands.'], tips: ['Snag-free and secure', 'Often needs a curved band to sit flush'] },
      { h: 'Our advice', p: ['If unsure, choose a medium profile. Tell us about their lifestyle and we’ll recommend a height during your consultation.'], cta: ['Book a consultation', '/book'] },
    ] },

  { slug: 'claws-and-prongs', cat: 'Settings & styles', date: '2026-09-30', mins: 4, img: P.ring5,
    title: 'Claws Explained: 4 vs 6, Round vs Pointed',
    excerpt: 'The small details that hold your diamond — and quietly change the whole look of a ring.',
    sections: [
      { h: 'Four or six claws?', p: ['Four claws show more of the diamond and make round stones look slightly square. Six claws are more secure and keep the outline perfectly round.'] },
      { h: 'Claw shapes', list: [['Round', 'Classic and smooth to the touch'], ['Pointed / eagle', 'Elegant and nearly invisible — great on pears and marquise'], ['Double', 'Two thin claws in each position for a delicate look'], ['Compass', 'Set at north, south, east and west for a modern twist']] },
      { h: 'Looking after claws', p: ['Claws wear down over years of everyday wear. Bring your ring in once a year — we’ll check every claw for free as part of our lifetime warranty, subject to terms.'] },
    ] },

  { slug: 'lab-grown-vs-natural-diamonds', cat: 'Diamonds', date: '2026-09-18', mins: 6, img: P.shapes, featured: true,
    title: 'Lab Grown vs Natural Diamonds, Explained',
    excerpt: 'Both are real diamonds. Here’s what’s actually different — origin, price and value over time.',
    sections: [
      { h: 'Are lab diamonds real?', p: ['Yes. A lab grown diamond is pure carbon with the same crystal structure, hardness and sparkle as a natural one. Even experts need specialist equipment to tell them apart.'] },
      { h: 'How they differ', list: [['Origin', 'Natural: formed underground over billions of years. Lab: grown in weeks.'], ['Price', 'Lab Grown usually costs 50–70% less for the same specs.'], ['Rarity', 'Natural diamonds are finite; lab diamonds are not.'], ['Resale', 'Natural diamonds generally hold value better.']] },
      { h: 'How to choose', p: ['If size and sparkle for your budget matter most, lab grown makes sense. If rarity and heritage matter, choose natural. Every DIAMORA stone is clearly labelled, and both are included in our Founding Customer Lifetime Buyback.'], cta: ['Compare side by side', '/education#lab-vs-natural'] },
    ] },

  { slug: 'diamond-shapes-for-your-hand', cat: 'Diamonds', date: '2026-09-02', mins: 5, img: P.marquise,
    title: 'The Most Flattering Diamond Shape for Your Hand',
    excerpt: 'Long, slender, petite or wide fingers — which shapes look best, and why.',
    sections: [
      { h: 'Elongated shapes', p: ['Oval, pear, marquise and emerald cuts draw the eye along the finger, making hands look longer and slimmer. They also look larger than a round of the same carat.'] },
      { h: 'By finger type', list: [['Petite fingers', 'Oval or pear in a delicate band'], ['Long, slim fingers', 'Almost anything — round, cushion and emerald look striking'], ['Wider fingers', 'Elongated shapes with a slightly thicker band for balance'], ['Short fingers', 'Oval, pear or marquise set vertically']] },
      { h: 'Try before you decide', p: ['Shape is personal — the best test is seeing a few on a hand. Browse our on-hand photos, or book a video consultation and we’ll show you shapes side by side.'], cta: ['Shop by shape', '/shop/engagement'] },
    ] },

  { slug: 'best-metal-for-engagement-rings', cat: 'Metals', date: '2026-08-21', mins: 5, img: P.gold, featured: true,
    title: 'Yellow, White or Rose Gold: Choosing the Metal',
    excerpt: 'Colour, durability and upkeep compared — plus how to match skin tone and wedding bands.',
    sections: [
      { h: 'Yellow gold', p: ['Warm, classic and low-maintenance. It makes slightly warmer diamonds look whiter and suits warm and olive skin tones.'] },
      { h: 'White gold', p: ['Bright and modern. It is plated with rhodium for a mirror-white finish, which should be refreshed every one to two years.'] },
      { h: 'Rose gold', p: ['Soft pink from a touch of copper. Romantic, flattering on most skin tones and very durable.'] },
      { h: 'Matching your wedding band', p: ['Choose the same metal and karat for your engagement ring and wedding band so they wear evenly against each other.'], cta: ['Read the karat guide', '9k-14k-18k-gold'] },
    ] },

  { slug: '9k-14k-18k-gold', cat: 'Metals', date: '2026-08-05', mins: 4, img: P.bands,
    title: '9K, 14K and 18K Gold: What’s the Difference?',
    excerpt: 'Purity, colour, strength and price — how to pick the right karat for everyday wear.',
    sections: [
      { h: 'What karat means', p: ['Karat measures how much pure gold is in the metal. Pure gold (24K) is too soft for rings, so it is mixed with other metals for strength.'],
        list: [['9K', '37.5% gold — most affordable, pale colour, very hard-wearing'], ['14K', '58.5% gold — great balance of colour, strength and price'], ['18K', '75% gold — richest colour, luxurious weight, slightly softer']] },
      { h: 'Which should you choose?', p: ['For an engagement ring worn every day, 14K or 18K is ideal. Choose 18K for the deepest yellow tone, or 14K for extra toughness.'] },
    ] },

  { slug: 'find-your-ring-size', cat: 'Sizing & care', date: '2026-07-22', mins: 5, img: P.couple, featured: true,
    title: 'How to Find a Ring Size (Even for a Surprise)',
    excerpt: 'Australian sizes explained, three ways to measure at home, and tricks for a secret proposal.',
    sections: [
      { h: 'Australian ring sizes', p: ['Australia uses letter sizes from about F to Z. Most women’s engagement rings are between J and O; men’s bands are usually between R and V.'] },
      { h: 'Measuring at home', tips: ['Wrap a strip of paper around the finger, mark the overlap and measure in millimetres', 'Measure in the evening when fingers are largest', 'Make sure it slides over the knuckle', 'Use our calculator to convert to a size'], cta: ['Open the size calculator', '/ring-size-guide'] },
      { h: 'For a surprise', p: ['Borrow a ring they already wear on that finger and trace the inside, or ask a close friend. If unsure, go half a size larger — sizing down is easier than sizing up. One free resize is included within 30 days.'] },
    ] },

  { slug: 'clean-your-engagement-ring', cat: 'Sizing & care', date: '2026-07-08', mins: 3, img: P.ring6,
    title: 'How to Clean Your Engagement Ring at Home',
    excerpt: 'A five-minute routine to bring back the sparkle — and what never to use.',
    sections: [
      { h: 'The gentle method', tips: ['Soak for 20 minutes in warm water with a drop of mild dish soap', 'Brush gently with a soft toothbrush, especially under the diamond', 'Rinse under warm water (with the plug in!)', 'Dry with a lint-free cloth'] },
      { h: 'What to avoid', p: ['Skip bleach, chlorine, toothpaste and abrasive powders — they can scratch gold and damage plating. Take your ring off for swimming, gardening and the gym.'] },
      { h: 'Professional care', p: ['Bring your ring in for a complimentary clean and claw check every year.'], cta: ['Contact us', '/contact'] },
    ] },

  { slug: 'which-finger-engagement-ring', cat: 'Getting started', date: '2026-06-24', mins: 3, img: P.hero,
    title: 'Which Finger Does an Engagement Ring Go On?',
    excerpt: 'The tradition behind the fourth finger — and how to wear your rings together after the wedding.',
    sections: [
      { h: 'The fourth finger, left hand', p: ['In Australia the engagement ring is worn on the ring finger of the left hand — the fourth finger, next to the little finger. The tradition goes back to the idea of a vein running directly to the heart.'] },
      { h: 'After the wedding', p: ['Many people wear the wedding band first, closest to the heart, with the engagement ring on top. Others swap it to the right hand or wear only the band day to day. There’s no wrong answer.'], cta: ['Wedding ring guidance', '/guides/wedding-rings'] },
    ] },
];



export const WED_CATS = ['All', 'Planning', 'Styles', 'Matching', 'Metals & fit', 'Care & personalising'];

export const WED_ARTICLES = [
  { slug: 'how-to-choose-wedding-rings', cat: 'Planning', date: '2026-12-08', mins: 8, img: P.bands, featured: true, stepGuide: true,
    title: 'How to Choose Wedding Rings: The Complete Guide',
    excerpt: 'Timing, styles, matching, width, metal, engraving and care — everything for both of you in one place.' },

  { slug: 'when-to-buy-wedding-rings', cat: 'Planning', date: '2026-11-26', mins: 4, img: P.couple,
    title: 'When Should You Buy Your Wedding Rings?',
    excerpt: 'A simple timeline so your bands arrive sized, engraved and stress-free before the big day.',
    sections: [
      { h: 'The ideal timeline', list: [['4 months before', 'Start browsing and try on styles together'], ['3 months before', 'Order made-to-order or custom bands'], ['6 weeks before', 'Final sizing check and engraving'], ['2 weeks before', 'Collect, try on, and store safely']] },
      { h: 'Running short on time?', p: ['Our ready-to-ship bands dispatch in 1–2 business days with free insured express delivery across Australia. Engraving adds a few extra days.'], cta: ['Shop wedding rings', '/shop/wedding'] },
    ] },

  { slug: 'wedding-ring-budget', cat: 'Planning', date: '2026-11-10', mins: 4, img: P.box,
    title: 'How Much Do Wedding Rings Cost?',
    excerpt: 'What drives the price of a band — and where it’s worth spending a little more.',
    sections: [
      { h: 'What affects the price', list: [['Metal & karat', '18K costs more than 14K or 9K because it contains more gold'], ['Width & weight', 'Wider, heavier bands use more metal'], ['Diamonds', 'Pavé and eternity bands cost more than plain bands'], ['Finish', 'Hand-finished textures add craftsmanship time']] },
      { h: 'Where to spend', p: ['Your wedding band is worn every single day, so prioritise comfort and durability: a solid, comfort-fit band in 14K or 18K will last decades. Many couples choose a plain band for one partner and a diamond band for the other.'] },
    ] },

  { slug: 'womens-wedding-ring-styles', cat: 'Styles', date: '2026-10-30', mins: 5, img: P.ring2, featured: true,
    title: 'Women’s Wedding Ring Styles, Explained',
    excerpt: 'Classic, pavé, eternity, curved and stacking bands — how each looks and what it pairs with.',
    sections: [
      { h: 'Classic plain band', p: ['A simple polished band. It never dates, sits neatly beside any engagement ring and is easy to resize.'] },
      { h: 'Pavé & half-eternity', p: ['Small diamonds set across the top of the band add sparkle where it’s seen, while the plain underside keeps it comfortable and resizable.'] },
      { h: 'Full eternity', p: ['Diamonds all the way around — the most sparkle, but very difficult to resize, so get the size exactly right.'] },
      { h: 'Curved & contour', p: ['Shaped to hug the centre stone of your engagement ring so the two sit flush. Ideal for low-set and halo rings.'], cta: ['Shop wedding rings', '/shop/wedding'] },
    ] },

  { slug: 'mens-wedding-band-guide', cat: 'Styles', date: '2026-10-16', mins: 5, img: P.gold,
    title: 'The Men’s Wedding Band Guide',
    excerpt: 'Profiles, widths and finishes — finding a band he’ll forget he’s wearing.',
    sections: [
      { h: 'Profiles', list: [['Court', 'Rounded inside and out — the most comfortable'], ['Flat', 'Clean, modern lines with crisp edges'], ['D-shape', 'Flat inside, rounded outside — a classic look'], ['Bevelled', 'Angled edges that catch the light']] },
      { h: 'Width', p: ['Most men choose between 4mm and 6mm. Larger hands suit wider bands; if he has never worn a ring, start at 4–5mm in a comfort fit.'] },
      { h: 'Finishes', p: ['Polished is classic, brushed or satin hides everyday scratches, and hammered textures add character. Finishes can be refreshed at any time.'], cta: ['Shop men’s styles', '/shop/engagement?style=mens'] },
    ] },

  { slug: 'pave-vs-plain-bands', cat: 'Styles', date: '2026-09-25', mins: 4, img: P.ring5,
    title: 'Pavé vs Plain Bands: Which Is Right for You?',
    excerpt: 'Sparkle versus simplicity — the pros, cons and practical differences.',
    sections: [
      { h: 'Plain bands', tips: ['Timeless and understated', 'Lets the engagement ring shine', 'Easy to resize and engrave', 'Lowest upkeep'] },
      { h: 'Pavé bands', tips: ['Adds sparkle and visual width', 'Looks beautiful stacked', 'Small stones need an annual check', 'Limited resizing for full eternity styles'] },
      { h: 'Our tip', p: ['If your engagement ring already has a halo or diamond band, a plain band keeps the look balanced. With a simple solitaire, a pavé band adds lovely contrast.'] },
    ] },

  { slug: 'matching-band-to-engagement-ring', cat: 'Matching', date: '2026-09-10', mins: 5, img: P.ring1, featured: true,
    title: 'How to Match a Band to Your Engagement Ring',
    excerpt: 'Flush fit, gaps, curved bands and stacking — getting the pair to sit perfectly together.',
    sections: [
      { h: 'Check the setting height', p: ['If the centre stone sits high, a straight band will slide underneath and sit flush. If it is low-set or has a hidden halo, you’ll likely need a curved or notched band.'] },
      { h: 'Match the details', tips: ['Same metal colour and karat, so they wear evenly', 'Similar width, or slightly thinner than the engagement band', 'Echo details — pavé with pavé, milgrain with milgrain'] },
      { h: 'Let us do it', p: ['Send us a photo of your engagement ring, or bring it in, and we’ll recommend or custom-make a perfect match.'], cta: ['Contact us', '/contact'] },
    ] },

  { slug: 'his-and-hers-bands', cat: 'Matching', date: '2026-08-28', mins: 3, img: P.hero,
    title: 'Should Your Wedding Bands Match?',
    excerpt: 'Matching sets, complementary pairs and completely different rings — all are right.',
    sections: [
      { h: 'Three approaches', list: [['Matching', 'Same metal and finish in different widths'], ['Complementary', 'Same metal, different details — e.g. pavé and brushed'], ['Individual', 'Each partner chooses what they love']] },
      { h: 'A subtle connection', p: ['Many couples link different rings with a shared engraving — the wedding date or a private phrase inside both bands.'], cta: ['Read about engraving', 'engraving-ideas'] },
    ] },

  { slug: 'width-and-comfort-fit', cat: 'Metals & fit', date: '2026-08-12', mins: 4, img: P.ring4,
    title: 'Band Width & Comfort Fit Explained',
    excerpt: 'Why a 6mm band fits tighter than a 2mm one, and how to choose the right size.',
    sections: [
      { h: 'Typical widths', list: [['1.5–2.5mm', 'Delicate; ideal for stacking'], ['3–4mm', 'Balanced everyday width'], ['5–6mm', 'Bold; popular for men'], ['7mm +', 'Statement bands']] },
      { h: 'Comfort fit', p: ['A comfort-fit band is rounded on the inside, so it slides over the knuckle easily and feels lighter on the finger.'] },
      { h: 'Sizing wider bands', p: ['Wider bands cover more of the finger and feel tighter. Go up half a size for anything over 5mm.'], cta: ['Find your ring size', '/ring-size-guide'] },
    ] },

  { slug: 'gold-for-wedding-bands', cat: 'Metals & fit', date: '2026-07-30', mins: 4, img: P.bands,
    title: 'Choosing Gold for a Band You’ll Wear Every Day',
    excerpt: 'Yellow, white or rose — and 9K, 14K or 18K — for a ring that lasts a lifetime.',
    sections: [
      { h: 'Colour', p: ['Match your engagement ring for an even look, or mix metals deliberately for a modern stack. Yellow and rose gold need no re-plating; white gold should be re-rhodium plated every one to two years.'] },
      { h: 'Karat', p: ['14K is tougher and resists scratches; 18K has a richer colour and a weightier feel. Avoid mixing karats in one stack — the harder metal slowly wears the softer one.'], cta: ['9K, 14K and 18K compared', '/guides/engagement-rings/9k-14k-18k-gold'] },
    ] },

  { slug: 'engraving-ideas', cat: 'Care & personalising', date: '2026-07-15', mins: 3, img: P.ring6,
    title: 'Wedding Ring Engraving Ideas',
    excerpt: 'Dates, initials, coordinates and private words — making your band truly yours.',
    sections: [
      { h: 'Popular ideas', tips: ['Your wedding date', 'Both initials with a heart or ampersand', 'The coordinates of where you met', 'A word or phrase only you two understand', 'Each other’s handwriting'] },
      { h: 'Practical tips', p: ['Keep it to about 20 characters in a classic font. Narrow bands fit fewer letters. Allow a few extra days for engraving, and double-check spelling before ordering.'] },
    ] },

  { slug: 'caring-for-wedding-bands', cat: 'Care & personalising', date: '2026-06-30', mins: 3, img: P.ring3,
    title: 'Caring for Your Wedding Bands',
    excerpt: 'Simple habits to keep your rings looking new for decades.',
    sections: [
      { h: 'Everyday habits', tips: ['Remove for the gym, gardening and cleaning', 'Avoid chlorine pools and spas', 'Put on rings after lotions and perfume', 'Store each ring separately to avoid scratches'] },
      { h: 'Cleaning', p: ['Soak in warm water with a drop of mild dish soap, brush gently with a soft toothbrush, rinse and pat dry.'], cta: ['Full cleaning guide', '/guides/engagement-rings/clean-your-engagement-ring'] },
      { h: 'Annual check', p: ['Bring your bands in once a year for a free polish and inspection, part of our lifetime warranty, subject to terms.'] },
    ] },
];
