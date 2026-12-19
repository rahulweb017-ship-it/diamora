import { useRef, useState } from 'react';
import { token } from './api.jsx';

export const ACCEPT = { image: 'image/jpeg,image/png,image/webp,image/avif', video: 'video/mp4,video/quicktime,video/webm' };
export const MAX = { image: 10, video: 80 };
export const preview = (u) => (u?.includes('unsplash') ? `${u}?w=400&h=400&fit=crop` : u);

// Upload with progress (XHR, since fetch has no upload progress).
export function upload(file, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', '/api/admin/upload');
    x.setRequestHeader('Authorization', `Bearer ${token()}`);
    x.setRequestHeader('Content-Type', 'application/octet-stream');
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText); } catch { /* not JSON */ } x.status < 300 ? resolve(d) : reject(new Error(d.error || `Upload failed (${x.status})`)); };
    x.onerror = () => reject(new Error('Upload failed — check your connection'));
    x.send(file);
  });
}

export default function MediaField({ label, kind = 'image', value, onChange, hint }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const [pct, setPct] = useState(null);
  const [err, setErr] = useState('');
  const [showUrl, setShowUrl] = useState(false);

  const handle = async (file) => {
    if (!file) return;
    setErr('');
    if (!file.type.startsWith(kind)) return setErr(`Please choose ${kind === 'image' ? 'an image' : 'a video'} file.`);
    if (file.size > MAX[kind] * 1048576) return setErr(`File is ${(file.size / 1048576).toFixed(1)} MB — the limit is ${MAX[kind]} MB.`);
    setPct(0);
    try { const r = await upload(file, setPct); onChange(r.url); } catch (e) { setErr(e.message); }
    setPct(null);
  };

  return (
    <div className="fld media-fld">
      <span>{label}</span>
      <div
        className={`drop ${drag ? 'over' : ''} ${value ? 'has' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
      >
        {value && (
          <div className="drop-prev">
            {kind === 'video' ? <video src={value} muted loop autoPlay playsInline /> : <img src={preview(value)} alt="" />}
          </div>
        )}
        <div className="drop-body">
          {pct !== null ? (
            <><b>Uploading… {pct}%</b><div className="bar"><i style={{ width: `${pct}%` }} /></div></>
          ) : (
            <>
              <b>{value ? `Replace ${kind}` : `Drop ${kind === 'image' ? 'an image' : 'a video'} here`}</b>
              <small>{kind === 'image' ? 'JPG, PNG, WebP · up to 10 MB' : 'MP4, MOV, WebM · up to 80 MB'}</small>
              <div className="drop-btns">
                <button type="button" className="ad-btn sm" onClick={() => input.current.click()}>Choose file</button>
                <button type="button" className="ad-link" onClick={() => setShowUrl(!showUrl)}>{showUrl ? 'Hide link' : 'Use a link'}</button>
                {value && <button type="button" className="ad-link muted" onClick={() => onChange('')}>Remove</button>}
              </div>
            </>
          )}
        </div>
        <input ref={input} type="file" accept={ACCEPT[kind]} hidden onChange={(e) => { handle(e.target.files[0]); e.target.value = ''; }} />
      </div>
      {showUrl && <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://…" />}
      {err && <p className="ad-err">{err}</p>}
      {hint && !err && <small>{hint}</small>}
    </div>
  );
}
