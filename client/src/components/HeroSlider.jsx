import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { img } from '../images.js';

const src = (u, w, h) => (u?.includes('unsplash') ? img(u, w, h) : u);
const DELAY = 6500;

function Cta({ c, cls }) {
  if (!c?.label) return null;
  return c.link?.startsWith('/') && !c.link.includes('#') ? <Link to={c.link} className={cls}>{c.label}</Link> : <a href={c.link || '#'} className={cls}>{c.label}</a>;
}

export default function HeroSlider() {
  const [slides, setSlides] = useState([]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);

  useEffect(() => { fetch('/api/slides').then((r) => r.json()).then(setSlides).catch(() => {}); }, []);
  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), DELAY);
    return () => clearTimeout(t);
  }, [i, slides.length, paused]);

  if (!slides.length) return <section className="hero hero-skel" aria-hidden="true" />;
  const go = (n) => setI((n + slides.length) % slides.length);

  return (
    <section
      className="hero slider" aria-roledescription="carousel" aria-label="Featured"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1)); }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }}
    >
      {slides.map((s, k) => (
        <div key={s.id} className={`slide ${k === i ? 'on' : ''}`} aria-hidden={k !== i} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${slides.length}`}>
          <div className="hero-copy">
            {s.eyebrow && <p className="eyebrow">{s.eyebrow}</p>}
            <h1>{s.title}</h1>
            {s.text && <p className="lead">{s.text}</p>}
            <div className="btn-row">
              <Cta c={s.cta1} cls="btn" />
              <Cta c={s.cta2} cls="btn btn-outline" />
            </div>
          </div>
          <div className="hero-media">
            {s.video
              ? (k === i && <video src={s.video} poster={src(s.image, 1200, 1300)} autoPlay muted loop playsInline />)
              : s.image && <img src={src(s.image, 1200, 1300)} alt="" fetchpriority={k === 0 ? 'high' : 'auto'} loading={k === 0 ? 'eager' : 'lazy'} />}
          </div>
        </div>
      ))}

      {slides.length > 1 && (
        <div className="slider-ui">
          <button className="sl-arrow" onClick={() => go(i - 1)} aria-label="Previous slide">‹</button>
          <div className="sl-dots">
            {slides.map((s, k) => (
              <button key={s.id} className={k === i ? 'on' : ''} onClick={() => go(k)} aria-label={`Go to slide ${k + 1}`}>
                <i style={k === i && !paused ? { animationDuration: `${DELAY}ms` } : undefined} />
              </button>
            ))}
          </div>
          <button className="sl-arrow" onClick={() => go(i + 1)} aria-label="Next slide">›</button>
          <span className="sl-count">{String(i + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
        </div>
      )}
    </section>
  );
}
