interface BrandMarkProps {
  inverted?: boolean;
  size?: 'sm' | 'md';
}

export function BrandMark({ inverted = false, size = 'md' }: BrandMarkProps) {
  const boxClass = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-lg';
  const textClass = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${boxClass} inline-flex items-center justify-center shrink-0 border ${
          inverted
            ? 'bg-white text-[#145C45] border-white/80'
            : 'bg-[#145C45] text-white border-[#C6E8A0]/35 figma-icon-3d'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path
            d="M4 17V7l5.2 6.2L14.4 7v10"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 17V10.5L20.5 7.5"
            stroke={inverted ? '#145C45' : '#C6E8A0'}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        style={{ fontFamily: 'var(--font-display)' }}
        className={`${textClass} font-semibold tracking-tight text-white`}
      >
        MarketMate <span className="text-[#C6E8A0]">AI</span>
      </span>
    </span>
  );
}
