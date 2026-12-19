import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ARTICLES, ENG_CATS, WED_ARTICLES, WED_CATS } from '../guideArticles.js';
import { IMG, img } from '../images.js';
import { ShapeIcon, StyleIcon } from '../components/Icons.jsx';

const ENG = '/shop/engagement';
const WED = '/shop/wedding';

// Content for each guide. Images reuse the site's existing photography.
const GUIDES = {
  'engagement-rings': {
    eyebrow: 'Engagement Ring Guidance',
    title: 'Choosing the ring, step by step',
    lead: 'Everything you need to choose an engagement ring with confidence — from setting your budget to finding the right size, without the jargon.',
    hero: IMG.hand,
    toc: ['Budget', 'Shape', 'Style', 'The 4Cs', 'Lab or natural', 'Metal', 'Ring size', 'Our promise'],
    sections: [
      { id: 'budget', title: 'Start with a budget you’re comfortable with', image: IMG.heroRing,
        body: ['There’s no “rule” for how much to spend — the old three-months-salary line was an advertising slogan. Decide on a figure that feels right, then let us show you the best ring within it.',
          'Your money goes furthest on cut quality and a stone just under the popular carat marks (for example 0.90ct instead of 1.00ct looks almost identical but costs noticeably less).'],
        tips: ['Prioritise cut over carat', 'Consider lab grown to go bigger for the same budget', 'Afterpay lets you spread the cost over 4 payments'],
        cta: ['Shop under $2,500', `${ENG}?price=0-2500`] },
      { id: 'shape', title: 'Pick a diamond shape', shapes: true,
        body: ['Shape is the outline of the diamond and has the biggest effect on the ring’s personality. Round is the most brilliant and classic; oval and pear look larger for their carat weight and lengthen the finger; emerald and radiant feel elegant and modern.'] },
      { id: 'style', title: 'Choose a setting style', styles: true,
        body: ['The setting is everything around the centre stone. A solitaire puts all the focus on the diamond; a halo frames it with small diamonds for extra sparkle; trilogy and side-accent designs add stones along the band.'] },
      { id: 'the-4cs', title: 'Understand the 4Cs', image: IMG.loose,
        grid: [['Cut', 'How well the diamond returns light. The single most important C — choose Excellent or Ideal.'],
          ['Colour', 'Graded D (colourless) to Z. G–H looks colourless once set and offers great value.'],
          ['Clarity', 'Tiny natural marks inside the stone. VS1–VS2 is “eye-clean” and the sweet spot.'],
          ['Carat', 'The weight of the diamond, not its size. Two 1ct stones can look different depending on cut.']],
        cta: ['Read the full diamond guide', '/education'] },
      { id: 'lab-or-natural', title: 'Lab Grown or Natural?', image: IMG.looseShapes,
        body: ['Both are real diamonds — chemically, physically and optically identical. Natural diamonds formed deep in the earth over billions of years; lab grown diamonds are grown in weeks using the same carbon. Lab Grown stones typically cost 50–70% less for the same size and quality.',
          'Every DIAMORA stone is clearly labelled, and certified stones come with an independent IGI or GIA report.'],
        cta: ['Compare side by side', '/education#lab-vs-natural'] },
      { id: 'metal', title: 'Choose the metal', metals: true,
        body: ['All our rings are solid gold. 18K has the richest colour; 14K is a great balance of colour and durability for everyday wear; 9K is the most affordable. White gold is rhodium plated for a bright finish and can be re-plated over the years.'] },
      { id: 'ring-size', title: 'Find the right ring size', image: IMG.bands,
        body: ['Australia uses letter sizes (H to T are most common). If it’s a surprise, borrow a ring they wear on that finger, or ask a friend or family member. A slightly larger size is easier to adjust than a smaller one.'],
        tips: ['Measure at the end of the day, when fingers are largest', 'Wide bands need a half size larger', 'One free resize within 60 days'],
        cta: ['Use the ring size guide', '/ring-size-guide'] },
      { id: 'our-promise', title: 'Buy with peace of mind', image: IMG.box,
        body: ['Every engagement ring comes with a lifetime manufacturing warranty. Eligible pieces can be returned within 30 days, and Founding Customers receive the Lifetime Buyback: 60% of the price paid, excluding GST. Insured express delivery is free across Australia, discreetly packaged.'],
        cta: ['See our policies', '/policies/warranty'] },
    ],
    end: { title: 'Ready to find the one?', text: 'Browse the collection or book a free video consultation with our diamond specialists.', links: [['Shop engagement rings', ENG], ['Book a consultation', '/book']] },
  },
  'wedding-rings': {
    eyebrow: 'Wedding Ring Guidance',
    title: 'Finding bands you’ll wear forever',
    lead: 'Wedding rings are worn every single day. Here’s how to choose a style, width and fit that matches your engagement ring — and your life.',
    hero: IMG.bandsRoses,
    toc: ['When to buy', 'Matching', 'Women’s styles', 'Men’s styles', 'Width & fit', 'Metal', 'Engraving', 'Care'],
    sections: [
      { id: 'when-to-buy', title: 'When to buy', image: IMG.couple,
        body: ['Start looking three to four months before the wedding. Made-to-order bands take 3–4 weeks to craft, and leaving time for engraving or a resize keeps things stress-free.'],
        tips: ['Ready-to-ship bands dispatch in 1–2 days', 'Order engraving at least 5 weeks ahead'] },
      { id: 'matching', title: 'Matching your engagement ring', image: IMG.cat.Wedding,
        body: ['Most people want their wedding band to sit flush against the engagement ring. Low-set solitaires pair best with a curved or contour band; halo and side-accent rings often suit a straight pavé band. Bring your engagement ring in, or tell us the style, and we’ll suggest perfect matches.'],
        cta: ['Shop wedding rings', WED] },
      { id: 'womens-styles', title: 'Women’s styles',
        grid: [['Classic band', 'A simple polished band — timeless and pairs with anything.'],
          ['Pavé band', 'Small diamonds set along the top for extra sparkle.'],
          ['Eternity ring', 'Diamonds all the way around. Beautiful, but can’t be resized easily.'],
          ['Curved / contour', 'Shaped to sit snugly around your engagement ring’s centre stone.']] },
      { id: 'mens-styles', title: 'Men’s styles', image: IMG.bands,
        grid: [['Classic court', 'Rounded inside and out — the most comfortable everyday fit.'],
          ['Flat / modern', 'Clean, flat profile with sharp edges.'],
          ['Textured', 'Brushed, hammered or milgrain finishes that hide wear.'],
          ['Diamond set', 'One or more diamonds set flush into the band.']] },
      { id: 'width-fit', title: 'Width and comfort fit',
        body: ['Women’s bands are usually 1.5–3mm wide; men’s 4–6mm. A comfort-fit band is rounded on the inside so it slides over the knuckle easily — ideal if you’ve never worn a ring before.'],
        tips: ['Wider bands fit tighter — go up half a size above 5mm', 'Match widths to finger length: slim fingers suit narrower bands'],
        cta: ['Check your ring size', '/ring-size-guide'] },
      { id: 'metal', title: 'Choose the metal', metals: true,
        body: ['For the neatest look, match the metal of your engagement ring so they wear evenly over time. Mixing metals is also a modern, deliberate choice. All bands are solid 9K, 14K or 18K gold.'] },
      { id: 'engraving', title: 'Engraving', image: IMG.box,
        body: ['A date, initials or a few words inside the band make it truly yours. Keep it to around 20 characters for a classic font so every letter stays crisp.'] },
      { id: 'care', title: 'Caring for your bands', image: IMG.gift,
        body: ['Clean at home with warm water, a drop of mild dish soap and a soft toothbrush. Take rings off for the gym, gardening and swimming in chlorine. Bring them in once a year for a free check and polish — it’s part of our lifetime warranty, subject to terms.'] },
    ],
    end: { title: 'Find your matching bands', text: 'Shop the collection, or ask our team to pair a band with your engagement ring.', links: [['Shop wedding rings', WED], ['Contact us', '/contact']] },
  },
};

export const GUIDE_LINKS = [['Engagement Ring Guidance', '/guides/engagement-rings'], ['Wedding Ring Guidance', '/guides/wedding-rings']];
const HUBS = {
  'engagement-rings': { name: 'Engagement Ring Guidance', list: ARTICLES, cats: ENG_CATS, step: 'engagement-rings', shop: ['Shop engagement rings', '/shop/engagement'],
    lead: 'Honest, practical advice from our jewellers — on styles, diamonds, metals, sizing and care — so you can choose with confidence.' },
  'wedding-rings': { name: 'Wedding Ring Guidance', list: WED_ARTICLES, cats: WED_CATS, step: 'wedding-rings', shop: ['Shop wedding rings', '/shop/wedding'],
    lead: 'Everything you both need to choose wedding bands — timing, styles, matching your engagement ring, fit, engraving and care.' },
};
const fmt = (d) => new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Guide({ guideKey }) {
  const { slug: param } = useParams();
  const slug = guideKey || param;
  const g = GUIDES[slug];
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  if (!g) return <main className="info"><div className="container info-body"><h1>Page not found</h1><Link to="/" className="link">Back to home</Link></div></main>;

  return (
    <main className="info guide">
      <section className="info-hero has-img">
        <img src={img(g.hero, 1800, 700)} alt="" />
        <div className="container"><span className="eyebrow">{g.eyebrow}</span><h1>{g.title}</h1><p className="lead">{g.lead}</p></div>
      </section>

      <nav className="guide-toc"><div className="container">
        {g.toc.map((t, i) => <a key={t} href={`#${g.sections[i].id}`}><i>{String(i + 1).padStart(2, '0')}</i>{t}</a>)}
      </div></nav>

      <div className="container">
        {g.sections.map((s, i) => (
          <section key={s.id} id={s.id} className={`guide-sec ${s.image ? 'has-img' : ''} ${i % 2 ? 'flip' : ''}`}>
            {s.image && <div className="guide-img"><img src={img(s.image, 900, 700)} alt="" loading="lazy" /></div>}
            <div className="guide-txt">
              <span className="guide-num">{String(i + 1).padStart(2, '0')}</span>
              <h2>{s.title}</h2>
              {s.body?.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
              {s.shapes && (
                <div className="guide-icons">
                  {['round', 'oval', 'emerald', 'pear', 'princess', 'cushion', 'marquise', 'radiant'].map((k) => (
                    <Link key={k} to={`${ENG}?shape=${k}`}><ShapeIcon shape={k} size={34} /><span>{k}</span></Link>
                  ))}
                </div>
              )}
              {s.styles && (
                <div className="guide-icons">
                  {[['solitaire', 'Solitaire'], ['halo', 'Halo'], ['hidden-halo', 'Hidden halo'], ['side-accent', 'Side accent'], ['trilogy', 'Trilogy'], ['cluster', 'Cluster'], ['unique', 'Unique'], ['bridal-set', 'Bridal set']].map(([k, l]) => (
                    <Link key={k} to={`${ENG}?style=${k}`}><StyleIcon style={k} size={40} /><span>{l}</span></Link>
                  ))}
                </div>
              )}
              {s.metals && (
                <div className="guide-metals">
                  {[['y', 'Yellow gold', 'Warm and traditional'], ['w', 'White gold', 'Bright and modern'], ['r', 'Rose gold', 'Soft and romantic']].map(([k, l, d]) => (
                    <div key={k}><i className={`sw ${k}`} /><b>{l}</b><small>{d}</small></div>
                  ))}
                </div>
              )}
              {s.grid && <div className="guide-grid">{s.grid.map(([h, t]) => <div key={h}><b>{h}</b><p>{t}</p></div>)}</div>}
              {s.tips && <ul className="guide-tips">{s.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
              {s.cta && <Link to={s.cta[1]} className="link">{s.cta[0]} →</Link>}
            </div>
          </section>
        ))}
      </div>

      <section className="guide-end">
        <div className="container">
          <h2>{g.end.title}</h2><p>{g.end.text}</p>
          <div>{g.end.links.map(([l, to], i) => <Link key={l} to={to} className={`btn ${i ? 'btn-outline' : ''}`}>{l}</Link>)}</div>
          <p className="guide-other">Also read: {GUIDE_LINKS.map(([l, to]) => <Link key={to} to={to} className="link">{l}</Link>)}</p>
        </div>
      </section>
    </main>
  );
}

/* ---------- Engagement ring guidance hub ---------- */
function Card({ a, big, hub }) {
  return (
    <Link to={`/guides/${hub}/${a.slug}`} className={`art-card ${big ? 'big' : ''}`}>
      <span className="art-img"><img src={img(a.img, big ? 1100 : 600, big ? 700 : 420)} alt="" loading="lazy" /></span>
      <span className="art-meta">{a.cat} · {fmt(a.date)} · {a.mins} min read</span>
      <b>{a.title}</b>
      <small>{a.excerpt}</small>
    </Link>
  );
}

export function GuideHub({ hub }) {
  const H = HUBS[hub];
  const [cat, setCat] = useState('All');
  useEffect(() => { window.scrollTo(0, 0); setCat('All'); }, [hub]);
  const list = H.list.filter((a) => cat === 'All' || a.cat === cat);
  const [lead, ...rest] = cat === 'All' ? list : [null, ...list];
  return (
    <main className="info guide hub">
      <section className="info-hero">
        <div className="container"><span className="eyebrow">Education</span><h1>{H.name}</h1>
          <p className="lead">{H.lead}</p></div>
      </section>
      <div className="container">
        <div className="hub-cats">{H.cats.map((c) => <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
        {lead && <Card a={lead} big hub={hub} />}
        <div className="art-grid">{rest.map((a) => <Card key={a.slug} a={a} hub={hub} />)}</div>
        <p className="hub-other">Also see: {Object.entries(HUBS).filter(([k]) => k !== hub).map(([k, o]) => <Link key={k} to={`/guides/${k}`} className="link">{o.name}</Link>)}</p>
      </div>
      <section className="guide-end">
        <div className="container"><h2>Still have questions?</h2><p>Our jewellers are happy to help by video call, phone or email.</p>
          <div><Link to="/book" className="btn">Book a consultation</Link><Link to={H.shop[1]} className="btn btn-outline">{H.shop[0]}</Link></div></div>
      </section>
    </main>
  );
}

export function GuideArticle({ hub }) {
  const H = HUBS[hub];
  const HUB = `/guides/${hub}`;
  const { article: slug } = useParams();
  const a = H.list.find((x) => x.slug === slug);
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  if (a?.stepGuide) return <Guide guideKey={H.step} />;
  if (!a) return <main className="info"><div className="container info-body"><h1>Article not found</h1><Link to={HUB} className="link">All guidance</Link></div></main>;
  const others = H.list.filter((x) => x.slug !== a.slug);
  const more = others.filter((x) => x.cat === a.cat).concat(others.filter((x) => x.cat !== a.cat)).slice(0, 3);
  const to = (t) => (t.startsWith('/') ? t : `${HUB}/${t}`);
  return (
    <main className="info guide article">
      <div className="container art-head">
        <Link to={HUB} className="art-back">← {H.name}</Link>
        <span className="art-meta">{a.cat} · {fmt(a.date)} · {a.mins} min read</span>
        <h1>{a.title}</h1>
        <p className="lead">{a.excerpt}</p>
      </div>
      <div className="container"><img className="art-cover" src={img(a.img, 1600, 760)} alt="" /></div>
      <article className="container art-body">
        {a.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p?.map((t) => <p key={t.slice(0, 24)}>{t}</p>)}
            {s.list && <dl className="art-list">{s.list.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            {s.tips && <ul className="guide-tips">{s.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
            {s.cta && <Link to={to(s.cta[1])} className="link">{s.cta[0]} →</Link>}
          </section>
        ))}
        <aside className="art-help"><b>Need personal advice?</b><span>Talk to a DIAMORA jeweller — no pressure, no obligation.</span><Link to="/book" className="btn">Book a consultation</Link></aside>
      </article>
      <section className="container art-more">
        <h2>Keep reading</h2>
        <div className="art-grid">{more.map((m) => <Card key={m.slug} a={m} hub={hub} />)}</div>
      </section>
    </main>
  );
}
