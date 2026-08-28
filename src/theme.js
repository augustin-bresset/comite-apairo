// Thème par groupe : couleurs d'accent, glow et fond appliqués en variables CSS.
import { hexToRgba } from './state.js';

const DEFAULTS = { accent: '#FF7043', accent2: '#E8C77B', glow: '#FF9F68', bg: '#0B0E14' };

export function applyTheme(g) {
  const root = document.documentElement;
  const accent = g?.accent || DEFAULTS.accent;
  const accent2 = g?.accent2 || DEFAULTS.accent2;
  const glow = g?.glow || DEFAULTS.glow;
  const bg = g?.bg || DEFAULTS.bg;
  root.style.setProperty('--spritz', accent);
  root.style.setProperty('--spritz-soft', hexToRgba(accent, 0.14));
  root.style.setProperty('--pastis', accent2);
  root.style.setProperty('--pastis-soft', hexToRgba(accent2, 0.12));
  root.style.setProperty('--glow', glow);
  root.style.setProperty('--glow-soft', hexToRgba(glow, 0.16));
  root.style.setProperty('--ink', bg);
}
