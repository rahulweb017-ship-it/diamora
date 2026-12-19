import { useRef, useState } from 'react';
import { ACCEPT, MAX, preview, upload } from './MediaField.jsx';

// Several images or videos at once. onChange takes an updater: (list) => newList.
export default function MediaList({ label, kind = 'image', items, onChange, onBusy, max = Infinity, hint }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const [job, setJob] = useState(null); // { n, total, pct }
  const [errs, setErrs] = useState([]);
  const [link, setLink] = useState(null); // null = hidden
  const room = max - items.length;
  const noun = kind === 'image' ? 'photo' : 'video';

  const add = (url) => onChange((list) => (list.includes(url) || list.length >= max ? list : [...list, url]));

  const handle = async (fileList) => {
    const files = [...fileList];
    if (!files.length || job) return;
    const problems = [];
    let ok = files.filter((f) => {
      if (!f.type.startsWith(kind)) { problems.push(`${f.name}: not ${kind === 'image' ? 'an image' : 'a video'}`); return false; }
      if (f.size > MAX[kind] * 1048576) { problems.push(`${f.name}: ${(f.size / 1048576).toFixed(1)} MB, the limit is ${MAX[kind]} MB`); return false; }
      return true;
    });
    if (ok.length > room) {
      ok.slice(room).forEach((f) => problems.push(`${f.name}: not added, the limit is ${max} ${noun}s per product`));
      ok = ok.slice(0, room);
    }
    setErrs([...problems]);
    onBusy?.(true);
    // One at a time, so the order chosen is kept and one failure doesn't stop the rest.
    for (let i = 0; i < ok.length; i++) {
      setJob({ n: i + 1, total: ok.length, pct: 0 });
      try {
        const r = await upload(ok[i], (pct) => setJob({ n: i + 1, total: ok.length, pct }));
        if (r.type !== kind) throw new Error(`not ${kind === 'image' ? 'an image' : 'a video'}`);
        add(r.url);
      } catch (e) { problems.push(`${ok[i].name}: ${e.message}`); setErrs([...problems]); }
    }
    setJob(null);
    onBusy?.(false);
  };

  return (
    <div className="fld media-fld media-list">
      <span>{label} <em>{items.length}{max < Infinity ? ` of ${max}` : ''}</em></span>
      {items.length > 0 && (
        <div className="gal-edit">
          {items.map((u, i) => (
            <div key={u} className={`gal-thumb ${kind}`}>
              {kind === 'video' ? <video src={u} muted playsInline controls preload="metadata" /> : <img src={preview(u)} alt={`Photo ${i + 1}`} />}
              <button type="button" aria-label={`Remove ${noun} ${i + 1}`} onClick={() => onChange((list) => list.filter((x) => x !== u))}>✕</button>
              {i === 0
                ? <i className="gal-main">{kind === 'image' ? 'Main' : 'First'}</i>
                : <button type="button" className="gal-set" onClick={() => onChange((list) => [u, ...list.filter((x) => x !== u)])}>{kind === 'image' ? 'Make main' : 'Make first'}</button>}
            </div>
          ))}
        </div>
      )}
      {(room > 0 || job) && (
        <div
          className={`drop ${drag ? 'over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
        >
          <div className="drop-body">
            {job ? (
              <><b>Uploading {job.n} of {job.total}… {job.pct}%</b><div className="bar"><i style={{ width: `${job.pct}%` }} /></div></>
            ) : (
              <>
                <b>Drop {noun}s here, or choose several at once</b>
                <small>{kind === 'image' ? 'JPG, PNG, WebP, AVIF · up to 10 MB each' : 'MP4, MOV, WebM · up to 80 MB each'}</small>
                <div className="drop-btns">
                  <button type="button" className="ad-btn sm" onClick={() => input.current.click()}>Choose {noun}s</button>
                  <button type="button" className="ad-link" onClick={() => setLink(link === null ? '' : null)}>{link === null ? 'Use a link' : 'Hide link'}</button>
                </div>
              </>
            )}
          </div>
          <input ref={input} type="file" multiple accept={ACCEPT[kind]} hidden onChange={(e) => { handle(e.target.files); e.target.value = ''; }} />
        </div>
      )}
      {link !== null && room > 0 && (
        <div className="link-add">
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" aria-label={`${noun} link`} />
          <button type="button" className="ad-btn sm" disabled={!link.trim()} onClick={() => { add(link.trim()); setLink(''); }}>Add</button>
        </div>
      )}
      {errs.map((e) => <p key={e} className="ad-err">{e}</p>)}
      {hint && <small>{hint}</small>}
    </div>
  );
}
