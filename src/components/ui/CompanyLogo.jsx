// Each company has its own simple vector logo (generated from its colour and shape).
export default function CompanyLogo({ company, size = 44 }) {
  const { shape, mark } = company.logo;
  const c = company.accent;
  let shapeEl;
  if (shape === 'circle') shapeEl = <circle cx="50" cy="50" r="46" fill="#0b0720" stroke={c} strokeWidth="5" />;
  else if (shape === 'square') shapeEl = <rect x="6" y="6" width="88" height="88" rx="18" fill="#0b0720" stroke={c} strokeWidth="5" />;
  else if (shape === 'diamond') shapeEl = <path d="M50 4 L96 50 L50 96 L4 50 Z" fill="#0b0720" stroke={c} strokeWidth="5" />;
  else shapeEl = <path d="M50 4 L92 27 L92 73 L50 96 L8 73 L8 27 Z" fill="#0b0720" stroke={c} strokeWidth="5" />;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${company.name} logo`}>
      {shapeEl}
      <text x="50" y="58" textAnchor="middle" fontSize={mark.length > 1 ? 30 : 44} fontWeight="800" fill={c} fontFamily="Segoe UI, Arial, sans-serif">
        {mark}
      </text>
    </svg>
  );
}
