import { ShapeIcon } from './Icons.jsx';

// Live ring drawing for Design Your Own. Changes with setting, shape, carat, stone and metal.
const METAL = {
  yellow: ['#F6E3AE', '#D4AF6A', '#9C7A3C'],
  white: ['#FFFFFF', '#D9DCE0', '#9097A0'],
  rose: ['#F8D9CB', '#D9A08A', '#A8695A'],
  mixed: ['#FFFFFF', '#D9DCE0', '#9097A0'],
};
// Width and height ratio of each shape seen from above.
const RATIO = { round: [1, 1], cushion: [1, 1], princess: [1, 1], radiant: [0.9, 1.1], emerald: [0.82, 1.15], oval: [0.78, 1.18], pear: [0.78, 1.2], marquise: [0.6, 1.3] };

function Stone({ x, y, size, shape, gem, id }) {
  const [rw, rh] = RATIO[shape] || [1, 1];
  const w = size * rw, h = size * rh;
  const sq = ['princess', 'cushion', 'radiant', 'emerald'].includes(shape);
  const fill = gem ? `url(#gem-${id})` : `url(#dia-${id})`;
  return (
    <g>
      {sq
        ? <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={shape === 'cushion' ? w * 0.22 : shape === 'princess' ? 1 : w * 0.12} fill={fill} />
        : shape === 'pear'
          ? <path d={`M${x} ${y - h / 2} C${x + w * 0.62} ${y - h * 0.05} ${x + w / 2} ${y + h / 2} ${x} ${y + h / 2} C${x - w / 2} ${y + h / 2} ${x - w * 0.62} ${y - h * 0.05} ${x} ${y - h / 2}Z`} fill={fill} />
          : shape === 'marquise'
            ? <path d={`M${x} ${y - h / 2} Q${x + w * 0.75} ${y} ${x} ${y + h / 2} Q${x - w * 0.75} ${y} ${x} ${y - h / 2}Z`} fill={fill} />
            : <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={fill} />}
      <svg x={x - Math.max(w, h) / 2} y={y - Math.max(w, h) / 2} width={Math.max(w, h)} height={Math.max(w, h)} style={{ color: gem ? '#1f3570' : '#5b6470', opacity: 0.85 }} overflow="visible">
        <ShapeIcon shape={shape} size={Math.max(w, h)} />
      </svg>
    </g>
  );
}

const dot = (cx, cy, r, id, k) => <circle key={k} cx={cx} cy={cy} r={r} fill={`url(#dia-${id})`} stroke="#8b93a0" strokeWidth=".4" />;

export default function RingPreview({ setting, shape, carat, origin, metal, id = 'p' }) {
  const [hi, mid, lo] = METAL[metal] || METAL.yellow;
  const head = metal === 'mixed' ? METAL.yellow : [hi, mid, lo];
  const gem = setting === 'gemstone';
  const size = 40 * Math.sqrt(carat) + 10;
  const cx = 150, cy = 150, rx = 86, ry = 64;
  const sy = cy - ry - size * 0.32; // centre stone sits on top of the band
  const arc = (t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  const bandDots = (n, from, to, r) => Array.from({ length: n }, (_, i) => { const [x, y] = arc(from + ((to - from) * i) / (n - 1)); return dot(x, y, r, id, `b${i}`); });

  return (
    <svg viewBox="45 15 210 220" className="ring-svg" role="img" aria-label={`${setting} ring preview`}>
      <defs>
        <linearGradient id={`m-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hi} /><stop offset=".5" stopColor={mid} /><stop offset="1" stopColor={lo} /></linearGradient>
        <linearGradient id={`mb-${id}`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={lo} /><stop offset=".5" stopColor={mid} /><stop offset="1" stopColor={hi} /></linearGradient>
        <linearGradient id={`h-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={head[0]} /><stop offset="1" stopColor={head[2]} /></linearGradient>
        <radialGradient id={`dia-${id}`} cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor={origin === 'natural' ? '#f4f1ea' : '#eef4fb'} /><stop offset="1" stopColor={origin === 'natural' ? '#c9c2b4' : '#b9c9dc'} /></radialGradient>
        <radialGradient id={`gem-${id}`} cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#c9dcff" /><stop offset=".5" stopColor="#3d63b8" /><stop offset="1" stopColor="#14275e" /></radialGradient>
        <radialGradient id={`sh-${id}`}><stop offset="0" stopColor="rgba(0,0,0,.18)" /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient>
      </defs>

      <ellipse cx={cx} cy={cy + ry + 14} rx={rx * 0.9} ry="9" fill={`url(#sh-${id})`} />

      {/* back of the band */}
      <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`} fill="none" stroke={`url(#mb-${id})`} strokeWidth="12" opacity=".75" />
      {setting === 'bridal-set' && <path d={`M${cx - rx} ${cy + 13} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy + 13}`} fill="none" stroke={`url(#mb-${id})`} strokeWidth="6" opacity=".6" />}

      {/* front of the band */}
      {setting === 'unique' ? (
        <>
          <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`} fill="none" stroke={`url(#m-${id})`} strokeWidth="5" transform={`translate(0 -3)`} />
          <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`} fill="none" stroke={`url(#m-${id})`} strokeWidth="5" transform={`translate(0 4)`} />
        </>
      ) : (
        <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`} fill="none" stroke={`url(#m-${id})`} strokeWidth="12" />
      )}
      {setting === 'bridal-set' && <>
        <path d={`M${cx - rx} ${cy + 13} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + 13}`} fill="none" stroke={`url(#m-${id})`} strokeWidth="7" />
        {Array.from({ length: 13 }, (_, i) => { const t = Math.PI * (0.18 + (0.64 * i) / 12); return dot(cx + rx * Math.cos(t), cy + 13 + ry * Math.sin(t), 2.2, id, `w${i}`); })}
      </>}

      {/* diamonds down the upper band */}
      {['side-accent', 'hidden-halo', 'halo'].includes(setting) && bandDots(5, Math.PI * 1.12, Math.PI * 1.36, 2.6)}
      {['side-accent', 'hidden-halo', 'halo'].includes(setting) && bandDots(5, Math.PI * 1.64, Math.PI * 1.88, 2.6)}

      {/* head and prongs */}
      <path d={`M${cx - size * 0.45} ${cy - ry + 2} L${cx - size * 0.22} ${sy + size * 0.35} L${cx + size * 0.22} ${sy + size * 0.35} L${cx + size * 0.45} ${cy - ry + 2}Z`} fill={`url(#h-${id})`} />
      {setting === 'hidden-halo' && Array.from({ length: 7 }, (_, i) => dot(cx - size * 0.36 + (size * 0.72 * i) / 6, sy + size * 0.42, 1.8, id, `hh${i}`))}

      {setting === 'trilogy' && <>
        <Stone x={cx - size * 0.82} y={sy + size * 0.2} size={size * 0.55} shape="round" id={id} />
        <Stone x={cx + size * 0.82} y={sy + size * 0.2} size={size * 0.55} shape="round" id={id} />
      </>}
      {setting === 'cluster' && Array.from({ length: 10 }, (_, i) => { const t = (Math.PI * 2 * i) / 10; return dot(cx + Math.cos(t) * size * 0.68, sy + Math.sin(t) * size * 0.68, size * 0.13, id, `c${i}`); })}
      {setting === 'halo' && Array.from({ length: 18 }, (_, i) => { const t = (Math.PI * 2 * i) / 18; const [rw, rh] = RATIO[shape] || [1, 1]; return dot(cx + Math.cos(t) * size * (rw / 2 + 0.12), sy + Math.sin(t) * size * (rh / 2 + 0.12), 2.3, id, `h${i}`); })}

      {setting === 'toi-et-moi' ? (
        <>
          <Stone x={cx - size * 0.42} y={sy} size={size * 0.82} shape={shape} id={id} />
          <g transform={`rotate(25 ${cx + size * 0.45} ${sy})`}><Stone x={cx + size * 0.45} y={sy} size={size * 0.82} shape="pear" id={id} /></g>
        </>
      ) : (
        <Stone x={cx} y={sy} size={size} shape={shape} gem={gem} id={id} />
      )}

      {/* prong tips */}
      {setting !== 'toi-et-moi' && setting !== 'cluster' && setting !== 'halo' && [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => {
        const [rw, rh] = RATIO[shape] || [1, 1];
        return <circle key={`${a}${b}`} cx={cx + a * size * rw * 0.42} cy={sy + b * size * rh * 0.42} r="1.9" fill={`url(#h-${id})`} stroke={head[2]} strokeWidth=".4" />;
      })}

      {/* sparkle */}
      <g className="ring-spark" fill="#fff">
        <path d={`M${cx - size * 0.15} ${sy - size * 0.35} l2 -6 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2z`} />
        <path d={`M${cx + size * 0.5} ${sy - size * 0.1} l1.2 -4 1.2 4 4 1.2 -4 1.2 -1.2 4 -1.2 -4 -4 -1.2z`} />
      </g>
    </svg>
  );
}
