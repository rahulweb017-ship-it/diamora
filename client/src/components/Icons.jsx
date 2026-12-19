// Outline diamond-shape icons for menus and filters.
// Faceted top-view diamond cuts. Brilliant-style shapes share one facet pattern,
// scaled into the outline; step cuts (emerald, princess, radiant) are drawn by hand.
const pt = (cx, cy, rx, ry, deg) => { const r = (deg - 90) * Math.PI / 180; return [+(cx + rx * Math.cos(r)).toFixed(2), +(cy + ry * Math.sin(r)).toFixed(2)]; };
function brilliant(cx, cy, rx, ry, k = 0.46) {
  const d = [];
  const tab = [...Array(8)].map((_, i) => pt(cx, cy, rx * k, ry * k, i * 45 + 22.5));
  d.push(`M${tab.map((q) => q.join(' ')).join(' L')}Z`);
  tab.forEach((q, i) => {
    const o1 = pt(cx, cy, rx, ry, i * 45 + 22.5);
    const s1 = pt(cx, cy, rx, ry, i * 45);
    const s2 = pt(cx, cy, rx, ry, i * 45 + 45);
    d.push(`M${q.join(' ')}L${o1.join(' ')}`);
    d.push(`M${s1.join(' ')}L${q.join(' ')}L${s2.join(' ')}`);
  });
  return d.join('');
}
const F = { strokeWidth: 0.55 };
const P = {
  round: <><circle cx="12" cy="12" r="9.5" /><path {...F} d={brilliant(12, 12, 9.5, 9.5)} /></>,
  oval: <><ellipse cx="12" cy="12" rx="7" ry="10" /><path {...F} d={brilliant(12, 12, 7, 10)} /></>,
  cushion: <><rect x="2.5" y="2.5" width="19" height="19" rx="6" /><path {...F} d={brilliant(12, 12, 8.6, 8.6, 0.48)} /></>,
  pear: <><path d="M12 2C15.8 6.4 19 10.6 19 14.6a7 7 0 0 1-14 0C5 10.6 8.2 6.4 12 2z" /><path {...F} d={`${brilliant(12, 14.6, 6.4, 6.4, 0.5).split('Z')[0]}Z M12 2L12 8.2 M12 2L9.4 8.9 M12 2L14.6 8.9 M7 11.4L9.4 11.1 M17 11.4L14.6 11.1 M5.4 16.6L9 16.3 M18.6 16.6L15 16.3 M8 20.4L10.4 17.8 M16 20.4L13.6 17.8 M12 21.6V18.2`} /></>,
  marquise: <><path d="M12 1.5C17.6 6 17.6 18 12 22.5 6.4 18 6.4 6 12 1.5z" /><path {...F} d="M12 7.4L14.3 10 14.3 14 12 16.6 9.7 14 9.7 10Z M12 1.5V7.4 M12 22.5V16.6 M12 1.5L9.7 10 M12 1.5L14.3 10 M12 22.5L9.7 14 M12 22.5L14.3 14 M7.8 12H9.7 M16.2 12H14.3 M8.3 7.5L9.7 10 M15.7 7.5L14.3 10 M8.3 16.5L9.7 14 M15.7 16.5L14.3 14" /></>,
  emerald: <><path d="M8 2h8l3.5 3.5v13L16 22H8l-3.5-3.5v-13z" /><path {...F} d="M8.9 4.3h6.2l2.1 2.1v11.2l-2.1 2.1H8.9l-2.1-2.1V6.4z M9.9 6.6h4.2l1 1v8.8l-1 1H9.9l-1-1V7.6z M8 2l1.9 4.6 M16 2l-1.9 4.6 M8 22l1.9-4.6 M16 22l-1.9-4.6 M4.5 5.5l4.4 2.1 M19.5 5.5l-4.4 2.1 M4.5 18.5l4.4-2.1 M19.5 18.5l-4.4-2.1" /></>,
  princess: <><rect x="3" y="3" width="18" height="18" /><path {...F} d="M3 3l18 18M21 3L3 21 M8 8h8v8H8z M12 3L8 8 M12 3l4 5 M12 21l-4-5 M12 21l4-5 M3 12l5-4 M3 12l5 4 M21 12l-5-4 M21 12l-5 4" /></>,
  radiant: <><path d="M7.5 2h9l3 3v14l-3 3h-9l-3-3V5z" /><path {...F} d="M9 6h6l1.5 1.5v9L15 18H9l-1.5-1.5v-9z M7.5 2L9 6 M16.5 2L15 6 M7.5 22L9 18 M16.5 22L15 18 M4.5 5l3 2.5 M19.5 5l-3 2.5 M4.5 19l3-2.5 M19.5 19l-3-2.5 M12 2v4 M12 22v-4 M4.5 12h3 M19.5 12h-3 M9 6l3 6 3-6 M9 18l3-6 3 6" /></>,
  asscher: <><path d="M7.5 3h9L21 7.5v9L16.5 21h-9L3 16.5v-9z" /><path {...F} d="M8.6 5.6h6.8l3 3v6.8l-3 3H8.6l-3-3V8.6z M9.8 8.4h4.4l1.4 1.4v4.4l-1.4 1.4H9.8l-1.4-1.4V9.8z M7.5 3l2.3 5.4 M16.5 3l-2.3 5.4 M7.5 21l2.3-5.4 M16.5 21l-2.3-5.4 M3 7.5l5.4 2.3 M21 7.5l-5.4 2.3 M3 16.5l5.4-2.3 M21 16.5l-5.4-2.3" /></>,
  heart: <><path d="M12 21C5.5 16.5 2.5 12.8 2.5 8.8A5 5 0 0 1 12 6.6a5 5 0 0 1 9.5 2.2c0 4-3 7.700-9.500 12.200z" /><path {...F} d="M8 9.500h8l1.500 2.500L12 17.500 6.500 12z M12 6.600L8 9.500 M12 6.600l4 2.900 M12 21v-3.500 M2.500 8.800l4 3.200 M21.500 8.800l-4 3.200" /></>,
  all: <><circle cx="5.5" cy="12" r="3.6" /><path d="M12 7.4l3.4 4.6-3.4 4.6L8.6 12z" /><rect x="16" y="8.6" width="5.4" height="6.8" rx=".6" /><path {...F} d="M5.5 9.6v4.8M3.1 12h4.8M12 9.4v5.2M17.6 10.4h2.2v3.2h-2.2z" /></>,
};

// Side-view ring silhouettes for the Style filter.
const ST = {
  solitaire: <><path d="M2 14h7M15 14h7" /><circle cx="12" cy="13" r="3" /></>,
  'side-accent': <><path d="M2 14h3M19 14h3" /><circle cx="12" cy="13" r="2.8" /><circle cx="7" cy="14" r="1.3" /><circle cx="17" cy="14" r="1.3" /></>,
  halo: <><path d="M2 14h5.5M16.5 14h5.5" /><circle cx="12" cy="13" r="4.5" /><circle cx="12" cy="13" r="2.2" /></>,
  'hidden-halo': <><path d="M2 16h20" /><path d="M9 16l1-4h4l1 4" /><path d="M9.5 9.5h5l-2.5-3z" /></>,
  trilogy: <><path d="M2 14h3M19 14h3" /><circle cx="12" cy="13" r="2.8" /><circle cx="7.2" cy="13.5" r="2" /><circle cx="16.8" cy="13.5" r="2" /></>,
  unique: <><path d="M2 14c2-1.5 3.5 1.5 5.5 0M16.5 14c2 1.5 3.5-1.5 5.5 0" /><path d="M12 9.5l2.8 3.5-2.8 3.5-2.8-3.5z" /></>,
  'bridal-set': <><path d="M2 12h7M15 12h7M2 16h20" /><circle cx="12" cy="11.5" r="2.6" /></>,
  mens: <><rect x="2" y="11.5" width="20" height="5" rx="1" /><path d="M10 14h4" /></>,
  studs: <><circle cx="8" cy="11" r="2.4" /><circle cx="16" cy="11" r="2.4" /><path d="M7 10l2 2M9 10l-2 2M15 10l2 2M17 10l-2 2" strokeWidth="0.6" /></>,
  drops: <><path d="M8 5v3M16 5v3" /><path d="M8 8c-1.6 2.4-2 4-2 5a2 2 0 0 0 4 0c0-1-.4-2.6-2-5ZM16 8c-1.6 2.4-2 4-2 5a2 2 0 0 0 4 0c0-1-.4-2.6-2-5Z" /></>,
  hoops: <><circle cx="8" cy="11.5" r="4" /><circle cx="16" cy="11.5" r="4" /></>,
  pendant: <><path d="M3 5c3 5 6 7 9 7s6-2 9-7" /><path d="M12 12l-2 2.5 2 2.5 2-2.5Z" /></>,
  bar: <><path d="M3 5c3 4 6 6 9 6s6-2 9-6" strokeWidth="0.8" /><rect x="8" y="11" width="8" height="2" rx="1" /></>,
  chain: <><path d="M3 6c3 5 6 7 9 7s6-2 9-7" strokeDasharray="1.6 1" /></>,
  tennis: <><path d="M2 11h20" strokeWidth="0.6" />{[4, 8, 12, 16, 20].map((x) => <circle key={x} cx={x} cy="11" r="1.6" />)}</>,
  gemstone: <><path d="M2 14h7M15 14h7" /><circle cx="12" cy="13" r="3" fill="#7d9bd6" stroke="#4a6bb0" /></>,
  'toi-et-moi': <><path d="M2 14h5M17 14h5" /><circle cx="9.5" cy="12" r="2.6" /><path d="M14.5 9.2l2.2 3-2.2 3-2.2-3z" /></>,
  classic: <><rect x="2" y="11" width="20" height="4" rx="2" /></>,
  pave: <><rect x="2" y="11" width="20" height="4" rx="2" /><path d="M6 13h.01M9 13h.01M12 13h.01M15 13h.01M18 13h.01" strokeWidth="1.8" strokeLinecap="round" /></>,
  eternity: <><ellipse cx="12" cy="13" rx="10" ry="3.2" /><path d="M4 13h.01M8 15.5h.01M12 16.2h.01M16 15.5h.01M20 13h.01" strokeWidth="1.8" strokeLinecap="round" /></>,
  curved: <><path d="M2 12h6c1.5 0 2.5 2.2 4 2.2s2.5-2.2 4-2.2h6M2 15.5h6c1.5 0 2.5 2.2 4 2.2s2.5-2.2 4-2.2h6" /></>,
  'mens-classic': <><rect x="2" y="10" width="20" height="6" rx="1.2" /></>,
  'mens-textured': <><rect x="2" y="10" width="20" height="6" rx="1.2" /><path d="M5 10v6M8 10v6M11 10v6M14 10v6M17 10v6M20 10v6" strokeWidth=".6" /></>,
  'mens-diamond': <><rect x="2" y="10" width="20" height="6" rx="1.2" /><path d="M12 11.3l1.6 1.7-1.6 1.7-1.6-1.7z" /></>,
  cluster: <><path d="M2 14h6M16 14h6" /><circle cx="12" cy="13" r="1.6" /><circle cx="9.6" cy="12" r="1.3" /><circle cx="14.4" cy="12" r="1.3" /><circle cx="10.2" cy="15.2" r="1.3" /><circle cx="13.8" cy="15.2" r="1.3" /></>,
};
export function StyleIcon({ style, size = 34 }) {
  return (
    <svg width={size} height={Math.round(size * 0.6)} viewBox="0 4 24 14" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
      {ST[style] || ST.solitaire}
    </svg>
  );
}

export function ShapeIcon({ shape, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.95" strokeLinejoin="round" aria-hidden="true">
      {P[shape] || P.round}
    </svg>
  );
}
