const PetalAngles = [0, 45, 90, 135, 180, 225, 270, 315];

const HeroOrnament = () => {
  // 3- render
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 size-full text-(--hero-gold) opacity-20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      <defs>
        <symbol id="hero-anise" viewBox="-80 -80 160 160">
          {PetalAngles.map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M0 -4Q-24 -27 -5 -51L2 -68C6 -49 33 -36 0 -4Z" />
              <path d="M0 -8Q-15 -28 0 -53Q15 -29 0 -8ZM-8 -17Q-18 -30 -8 -44M10 -23L13 -32" />
              <ellipse cy="-25" rx="4" ry="10" />
            </g>
          ))}
          <circle r="5" />
          <circle cx="63" cy="-43" r="3" />
          <circle cx="54" cy="-50" r="1.5" />
          <circle cx="-50" cy="35" r="2" />
        </symbol>
      </defs>
      <use href="#hero-anise" x="-4%" y="-8%" width="14%" height="30%" />
      <use href="#hero-anise" x="89%" y="78%" width="16%" height="34%" />
      <use href="#hero-anise" x="32%" y="85%" width="7%" height="14%" />
    </svg>
  );
};

export default HeroOrnament;
