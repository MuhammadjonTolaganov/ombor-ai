export function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="lg-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#06B6D4" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="#0D101A" stroke="url(#lg-logo)" strokeOpacity="0.6" />
      <path d="M16 6.5 L24.5 11.25 L24.5 20.75 L16 25.5 L7.5 20.75 L7.5 11.25 Z" fill="none" stroke="url(#lg-logo)" strokeWidth="1.6" />
      <path d="M16 6.5 V16 L24.5 20.75 M16 16 L7.5 20.75" fill="none" stroke="#7C3AED" strokeWidth="1.2" strokeOpacity="0.9" />
      {[[16, 6.5], [24.5, 11.25], [24.5, 20.75], [16, 25.5], [7.5, 20.75], [7.5, 11.25]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.5" fill="#06B6D4" />
      ))}
      <circle cx="16" cy="16" r="2.6" fill="#06B6D4">
        <animate attributeName="r" values="2.2;3;2.2" dur="2.4s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
