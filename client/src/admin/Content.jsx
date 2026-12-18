import { useEffect, useState } from 'react';
import { api } from './api.jsx';
import MediaField from './MediaField.jsx';

const blank = () => ({ id: `s${Date.now()}`, enabled: true, image: '', video: '', eyebrow: '', title: 'New slide', text: '', cta1: { label: 'Shop now', link: '/shop/engagement' }, cta2: { label: '', link: '' } });
const thumb = (u) => (u?.includes('unsplash') ? `${u}?w=700&h=400&fit=crop` : u);

export default function Content() {
  const [slides, setSlides] = useState(null);
  const [sel, setSel] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { api('/slides').then(setSlides); }, []);
  if (!slides) return null;
  const s = slides[sel];

  const update = (patch) => { setSlides(slides.map((x, i) => (i === sel ? { ...x, ...patch } : x))); setDirty(true); };
  const move = (i, d) => {
    const j = i + d; if (j < 0 || j >= slides.length) return;
    const n = [...slides]; [n[i], n[j]] = [n[j], n[i]]; setSlides(n); setSel(j); setDirty(true);
  };
  const remove = (i) => { if (!confirm('Delete this slide?')) return; const n = slides.filter((_, k) => k !== i); setSlides(n); setSel(Math.max(0, i - 1)); setDirty(true); };
  const add = () => { setSlides([...slides, blank()]); setSel(slides.length); setDirty(true); };
  const publish = async () => { const n = await api('/slides', { method: 'PUT', body: slides }); setSlides(n); setDirty(false); setMsg('Published — the homepage is updated.'); setTimeout(() => setMsg(''), 2500); };

  return (
    <>
      <div className="ad-head">
        <div><h1>Homepage slider</h1><p className="ad-muted">Edit the hero banners at the top of the homepage. Changes go live when you publish.</p></div>
        <div className="row-gap">
          {msg && <span className="badge green">{msg}</span>}
          <a className="ad-btn" href="/" target="_blank" rel="noreferrer">Preview store ↗</a>
          <button className="ad-btn primary" disabled={!dirty} onClick={publish}>{dirty ? 'Publish changes' : 'Published'}</button>
        </div>
      </div>

      <div className="slides-layout">
        <div className="slide-list">
          {slides.map((x, i) => (
            <div key={x.id} className={`slide-item ${i === sel ? 'on' : ''} ${x.enabled ? '' : 'off'}`} onClick={() => setSel(i)}>
              <div className="slide-thumb">{x.image ? <img src={thumb(x.image)} alt="" /> : <span>No image</span>}{x.video && <i>▶ video</i>}</div>
              <div className="slide-meta">
                <b>{i + 1}. {x.title || 'Untitled'}</b>
                <small>{x.enabled ? 'Visible' : 'Hidden'}</small>
              </div>
              <div className="slide-ctrl" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                <button onClick={() => move(i, 1)} disabled={i === slides.length - 1} aria-label="Move down">↓</button>
              </div>
            </div>
          ))}
          <button className="ad-btn wide" onClick={add}>+ Add slide</button>
        </div>

        {s ? (
          <div className="card-ad slide-edit">
            <div className="slide-preview">
              {s.video ? <video src={s.video} poster={thumb(s.image)} autoPlay muted loop playsInline /> : s.image ? <img src={thumb(s.image)} alt="" /> : null}
              <div className="sp-copy">
                <small>{s.eyebrow}</small>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                <div>{s.cta1?.label && <span className="sp-btn">{s.cta1.label}</span>}{s.cta2?.label && <span className="sp-btn ghost">{s.cta2.label}</span>}</div>
              </div>
            </div>

            <div className="row-between">
              <label className="check-ad"><input type="checkbox" checked={s.enabled} onChange={(e) => update({ enabled: e.target.checked })} /> Show this slide on the homepage</label>
              <button className="ad-link muted" onClick={() => remove(sel)}>Delete slide</button>
            </div>
            <div className="ed-grid">
              <label className="fld"><span>Small heading</span><input value={s.eyebrow} onChange={(e) => update({ eyebrow: e.target.value })} placeholder="The DIAMORA Collection" /></label>
              <label className="fld"><span>Main heading</span><input value={s.title} onChange={(e) => update({ title: e.target.value })} /></label>
            </div>
            <label className="fld"><span>Text</span><textarea rows="2" value={s.text} onChange={(e) => update({ text: e.target.value })} /></label>
            <div className="ed-grid">
              <MediaField label="Background image" kind="image" value={s.image} onChange={(u) => update({ image: u })} hint="Wide or portrait, at least 1600px. Also used while a video loads." />
              <MediaField label="Background video (optional)" kind="video" value={s.video} onChange={(u) => update({ video: u })} hint="Plays muted on loop. Keep it short (5–15 s) for fast loading." />
            </div>
            <div className="ed-grid">
              <label className="fld"><span>Button 1 text</span><input value={s.cta1.label} onChange={(e) => update({ cta1: { ...s.cta1, label: e.target.value } })} /></label>
              <label className="fld"><span>Button 1 link</span><input value={s.cta1.link} onChange={(e) => update({ cta1: { ...s.cta1, link: e.target.value } })} placeholder="/shop/engagement" /></label>
              <label className="fld"><span>Button 2 text (optional)</span><input value={s.cta2.label} onChange={(e) => update({ cta2: { ...s.cta2, label: e.target.value } })} /></label>
              <label className="fld"><span>Button 2 link</span><input value={s.cta2.link} onChange={(e) => update({ cta2: { ...s.cta2, link: e.target.value } })} /></label>
            </div>
          </div>
        ) : <div className="card-ad"><p className="ad-muted">No slides. Add one to show a banner on the homepage.</p></div>}
      </div>
    </>
  );
}
