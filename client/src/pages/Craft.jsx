import { Link } from 'react-router-dom';

// "Our Craft": how a DIAMORA piece is made. Each step has a media slot.
// To use your own photo or video, set media to { type: 'image' | 'video', src: '/uploads/craft/....' }.
// Steps left as { type: 'slot' } show a neat placeholder naming the shot to take.
const STEPS = [
  {
    n: '01', title: 'Design & sketch',
    lead: 'Every piece begins as an idea on paper.',
    text: 'Our designers sketch each ring by hand, balancing proportion, comfort and how the diamond will catch the light. For a custom piece, this is where your story, inspiration photos and budget become a first drawing.',
    facts: ['Hand sketches and design notes', 'Your ideas shape custom pieces'],
    media: { type: 'slot', shot: 'Designer sketching a ring by hand' },
  },
  {
    n: '02', title: 'CAD modelling',
    lead: 'The sketch becomes a precise 3D model.',
    text: 'Using computer-aided design (CAD), every measurement is set to a fraction of a millimetre: band width and thickness, claw positions and the exact seat for each diamond. You see realistic renders of your ring before anything is made.',
    facts: ['Measured to fractions of a millimetre', 'Renders to approve before production'],
    media: { type: 'image', src: '/uploads/catalog/MJR2605204/3.jpg', alt: 'Render of a DIAMORA diamond band' },
  },
  {
    n: '03', title: '3D printing the model',
    lead: 'A resin model, true to the final ring.',
    text: 'The approved design is printed in a high-resolution casting resin. This model is an exact copy of your ring and is checked by hand for detail and fit before it moves on.',
    facts: ['High-resolution resin print', 'Checked by hand before casting'],
    media: { type: 'slot', shot: '3D printer building ring models, close-up of a finished resin model' },
  },
  {
    n: '04', title: 'Lost-wax casting',
    lead: 'An age-old technique, made precise.',
    text: 'Models are set on a "tree", encased in plaster and heated until they burn away, leaving a perfect hollow mould. Molten solid gold is then poured in. Once cooled, the plaster is broken away to reveal the raw metal ring.',
    facts: ['Solid 9K, 14K or 18K gold', 'Traditional lost-wax method'],
    media: { type: 'slot', shot: 'Casting tree, molten gold being poured, raw casting revealed' },
  },
  {
    n: '05', title: 'Filing & shaping',
    lead: 'Where the craftsmanship shows.',
    text: 'Our jewellers cut each ring from the tree, then file, shape and size it by hand. Every edge is softened and every surface is refined so the ring sits comfortably on the finger.',
    facts: ['Hand-finished by a jeweller', 'Sized to your Australian ring size'],
    media: { type: 'slot', shot: 'Jeweller filing a ring at the bench, ring on a mandrel' },
  },
  {
    n: '06', title: 'Diamond setting',
    lead: 'The most delicate step of all.',
    text: 'Under magnification, a master setter secures each diamond, shaping the claws or pavé beads around the stone so it is held safely and shows as much light as possible.',
    facts: ['Set under magnification', 'Every stone checked for security'],
    media: { type: 'slot', shot: 'Setter working under a microscope, claws closing over a diamond' },
  },
  {
    n: '07', title: 'Polishing & finishing',
    lead: 'The final brilliance.',
    text: 'Each ring is polished in stages until it gleams. White gold pieces are rhodium plated for a bright white finish. Engraving is added at this stage.',
    facts: ['Multi-stage polish', 'Rhodium finish on white gold'],
    media: { type: 'slot', shot: 'Polishing wheel, before-and-after shine, engraving' },
  },
  {
    n: '08', title: 'Quality check & certification',
    lead: 'Inspected before it is yours.',
    text: 'Every piece is inspected for finish, stone security, sizing and metal quality. Centre diamonds are matched to their certificate from an independent laboratory.',
    facts: ['Inspected piece by piece', 'Certified centre diamonds'],
    media: { type: 'slot', shot: 'Loupe inspection, checking a diamond against its certificate' },
  },
  {
    n: '09', title: 'Ready for you',
    lead: 'Packaged, insured and delivered.',
    text: 'Your ring is presented in a DIAMORA box and delivered with free insured shipping across Australia, backed by our lifetime manufacturing warranty and, for Founding Customers, the Lifetime Buyback.',
    facts: ['Free insured delivery', 'Lifetime manufacturing warranty'],
    media: { type: 'video', src: '/uploads/catalog/MJR2605206/video.mp4', poster: '/uploads/catalog/MJR2605206/1.jpg' },
  },
];

function Media({ m, title }) {
  if (m.type === 'image') return <img src={m.src} alt={m.alt || title} loading="lazy" />;
  if (m.type === 'video') return <video src={m.src} poster={m.poster} autoPlay muted loop playsInline preload="metadata" aria-label={title} />;
  return (
    <div className="craft-slot" aria-hidden="true">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="3" y="6" width="18" height="13" rx="2" /><circle cx="12" cy="12.5" r="3.5" /><path d="M8 6l1.5-2h5L16 6" /></svg>
      <b>{title}</b>
      <small>Photo or video coming soon</small>
    </div>
  );
}

export default function Craft() {
  return (
    <main className="craft">
      <section className="craft-hero">
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / Our Craft</nav>
          <p className="eyebrow">How it’s made</p>
          <h1>From sketch to sparkle</h1>
          <p>Every DIAMORA piece passes through skilled hands at every stage. Follow a ring through the nine steps that turn an idea into something you’ll wear for a lifetime.</p>
          <div className="craft-jump">
            {STEPS.map((s) => <a key={s.n} href={`#step-${s.n}`}><i>{s.n}</i>{s.title}</a>)}
          </div>
        </div>
      </section>

      <section className="craft-stats">
        <div className="container">
          {[['9', 'steps from sketch to sparkle'], ['3–4 wks', 'to make a made-to-order ring'], ['Every stage', 'checked before the next begins'], ['Certified', 'lab grown & natural centre diamonds']].map(([b, t]) => (
            <div key={t}><b>{b}</b><span>{t}</span></div>
          ))}
        </div>
      </section>

      <section className="container craft-steps">
        {STEPS.map((s, i) => (
          <article key={s.n} id={`step-${s.n}`} className={`craft-step ${i % 2 ? 'flip' : ''}`}>
            <div className="craft-media"><Media m={s.media} title={s.title} /></div>
            <div className="craft-copy">
              <span className="craft-n">{s.n}</span>
              <h2>{s.title}</h2>
              <p className="craft-lead">{s.lead}</p>
              <p>{s.text}</p>
              <ul>{s.facts.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          </article>
        ))}
      </section>

      <section className="craft-quality">
        <div className="container">
          <div>
            <p className="eyebrow">Our quality promise</p>
            <h2>Checked at every step, not just the last one</h2>
            <p>A ring only moves forward once the person at each stage is happy with it. Small issues are caught early, so what reaches you is right first time.</p>
          </div>
          <ol>
            {['Design approved before modelling', 'CAD measurements checked', 'Model inspected before casting', 'Casting checked for porosity', 'Size and finish checked by hand', 'Every stone tested for security', 'Final inspection & certificate match'].map((g, i) => <li key={g}><i>{i + 1}</i>{g}</li>)}
          </ol>
        </div>
      </section>

      <section className="container craft-faq">
        <h2>Questions about how it’s made</h2>
        {[
          ['How long does it take to make my ring?', 'Ready to Ship pieces dispatch in 1–2 business days. Made-to-order and custom rings take around 3–4 weeks from approved design to dispatch.'],
          ['Can I see my ring before it is made?', 'Yes. For custom designs we share CAD renders for your approval before anything is cast, and you can ask for changes at that stage.'],
          ['Is my ring solid gold?', 'Yes. Every DIAMORA ring is cast in solid 9K, 14K or 18K gold, never plated base metal. White gold is finished with rhodium for a bright white colour.'],
          ['Are lab grown diamonds set the same way?', 'Exactly the same. Lab grown and natural diamonds are the same material, so they are cut, set and polished by the same hands and checks.'],
        ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="craft-end">
        <div className="container">
          <h2>Start your own piece</h2>
          <p>Choose a ring from our collection, or design your own and follow it through every step.</p>
          <div className="craft-ctas">
            <Link to="/design-your-own" className="btn">Design your own</Link>
            <Link to="/shop/engagement" className="btn ghost">Shop engagement rings</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
