// Outline diamond-shape icons for menus and filters.
const P = {
  round: <circle cx="12" cy="12" r="8" />,
  oval: <ellipse cx="12" cy="12" rx="6" ry="9" />,
  emerald: <path d="M8 3h8l3 3v12l-3 3H8l-3-3V6z" />,
  pear: <path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" />,
  princess: <rect x="4.5" y="4.5" width="15" height="15" />,
  cushion: <rect x="4.5" y="4.5" width="15" height="15" rx="5" />,
  marquise: <path d="M12 2c5 5 5 15 0 20C7 17 7 7 12 2z" />,
  radiant: <path d="M8 3h8l3 3v12l-3 3H8l-3-3V6z M8 3l4 4 4-4 M8 21l4-4 4 4" />,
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
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      {P[shape] || P.round}
    </svg>
  );
}
