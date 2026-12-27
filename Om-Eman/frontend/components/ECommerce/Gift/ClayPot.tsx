const ClayPot = () => (
  <svg viewBox="0 0 180 150" aria-hidden className="pointer-events-none absolute end-0 bottom-0 -z-10 w-28 sm:end-4 sm:w-36">
    <circle cx="97" cy="85" r="60" className="fill-surface/55" />
    <ellipse cx="94" cy="138" rx="74" ry="8" className="fill-ink/10" />
    <g fill="none" strokeLinecap="round" strokeWidth="4" className="stroke-primary/55">
      {[65, 90, 115].map((x, index) => (
        <path key={x} d={`M${x} 58q-10 -10 0 -20t0 -20`} className="gift-steam" style={{ animationDelay: `${index * -0.7}s` }} />
      ))}
    </g>
    <path d="M124 88 154 20q5-8 12-4t2 12L134 90" className="fill-ink-soft" />
    <path d="M40 93Q6 75 10 95t35 12m98-14q34-18 30 2t-35 12" strokeWidth="8" fill="none" className="stroke-accent" />
    <path d="M29 81Q34 141 78 139h29q41 0 48-58" className="fill-accent" />
    <path d="M31 94q59 23 121 0l-7 16q-53 23-108 0Z" className="fill-primary" />
    <path d="M38 103q56 19 107 0" strokeWidth="3" strokeDasharray="5 6" fill="none" className="stroke-card-1" />
    <ellipse cx="92" cy="81" rx="65" ry="18" className="fill-ink-soft stroke-accent" strokeWidth="6" />
    <ellipse cx="92" cy="85" rx="52" ry="11" className="fill-accent" />
    <g className="fill-card-1"><ellipse cx="67" cy="86" rx="10" ry="4" /><ellipse cx="116" cy="83" rx="9" ry="4" /></g>
    <g className="gift-sprig fill-primary">
      <path d="M94 87Q65 83 68 56q27 4 26 31M94 87q-1-29 22-34 4 24-22 34" />
      <path d="m76 64 17 22 15-24" strokeWidth="2" fill="none" className="stroke-glow" />
    </g>
  </svg>
);

export default ClayPot;
