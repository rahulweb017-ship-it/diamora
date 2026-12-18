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

export function ShapeIcon({ shape, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      {P[shape] || P.round}
    </svg>
  );
}
