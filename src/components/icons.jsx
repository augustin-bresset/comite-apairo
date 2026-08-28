// Icônes inline minimalistes (trait 2px, arrondi).
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const S = { width: 18, height: 18, viewBox: '0 0 24 24', 'aria-hidden': true };

export const MugIcon = () => (
  <svg {...S}><path {...P} d="M6 5h9v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5Z" /><path {...P} d="M15 8h2.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H15" /><path {...P} d="M6 5c0-1.2 2-2 4.5-2S15 3.8 15 5" /></svg>
);
export const CocktailIcon = () => (
  <svg {...S}><path {...P} d="M4 4h16l-8 9-8-9Z" /><path {...P} d="M12 13v7M8 20h8" /></svg>
);
export const GlassIcon = () => (
  <svg {...S}><path {...P} d="M7 3h10l-1.2 12a3.8 3.8 0 0 1-7.6 0L7 3Z" /><path {...P} d="M12 18v3M9 21h6M7.6 9h8.8" /></svg>
);
export const UsersIcon = () => (
  <svg {...S}><circle {...P} cx="9" cy="8" r="3.2" /><path {...P} d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><circle {...P} cx="17" cy="9" r="2.4" /><path {...P} d="M16.5 15c2.2.2 3.6 1.7 4 4" /></svg>
);
export const HeartIcon = ({ filled }) => (
  <svg {...S} width="15" height="15">
    <path d="M12 20.5 4.8 13.3a4.6 4.6 0 0 1 6.5-6.5l.7.7.7-.7a4.6 4.6 0 0 1 6.5 6.5L12 20.5Z"
      fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
export const GearIcon = () => (
  <svg {...S}><circle {...P} cx="12" cy="12" r="3" /><path {...P} d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" /></svg>
);
export const PinIcon = () => (
  <svg {...S} width="15" height="15"><path {...P} d="M12 21s-6.5-5.6-6.5-10.4a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z" /><circle {...P} cx="12" cy="10.4" r="2.2" /></svg>
);
