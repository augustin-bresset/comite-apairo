// Petits composants partagés : avatars, toasts, chip de sauvegarde,
// modale générique et particules de fond.
import { useMemo, useSyncExternalStore, useEffect, useRef } from 'react';
import { AVATAR_COLORS, initials } from '../state.js';
import { status } from '../storage.js';
import { store } from '../state.js';
import { toastBus } from '../toast.js';

export function Avatar({ m, sm }) {
  return (
    <span
      className={'avatar' + (sm ? ' sm' : '')}
      style={{ background: AVATAR_COLORS[m.color % AVATAR_COLORS.length] }}
      title={m.name}
    >
      {initials(m.name)}
    </span>
  );
}

export function AvatarStack({ ids, group, max = 5 }) {
  const members = ids.map((id) => group.members.find((m) => m.id === id)).filter(Boolean);
  const shown = members.slice(0, max);
  const extra = members.length - shown.length;
  return (
    <span className="avatar-stack">
      {shown.map((m) => <Avatar key={m.id} m={m} sm />)}
      {extra > 0 && <span className="avatar sm more">+{extra}</span>}
    </span>
  );
}

export function Toasts() {
  useSyncExternalStore(toastBus.subscribe, () => toastBus.items);
  return (
    <div id="toast-root" aria-live="polite">
      {toastBus.items.map((t) => (
        <div key={t.id} className={'toast' + (t.isErr ? ' err' : '')}>{t.msg}</div>
      ))}
    </div>
  );
}

export function SaveChip() {
  useSyncExternalStore(store.subscribe, () => store.version);
  if (!status.dirty && !status.saving) return null;
  return <div id="save-chip">enregistrement…</div>;
}

export function Modal({ title, sub, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const input = ref.current?.querySelector('input');
    if (input) input.focus();
  }, []);
  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" ref={ref}>
        <h3>{title}</h3>
        {sub && <p className="sub">{sub}</p>}
        {children}
      </div>
    </div>
  );
}

// Particules de fond : symboles mathématiques ou bulles selon la bande.
export function Fx({ group }) {
  const glyphs = group?.glyphs || ['○', '◦', '∘'];
  const key = (group ? group.id : 'gate') + ':' + glyphs.join('');
  const spans = useMemo(() => {
    const out = [];
    for (let i = 0; i < 16; i++) {
      const dur = 16 + Math.random() * 24;
      out.push({
        left: Math.floor(Math.random() * 100),
        size: 14 + Math.floor(Math.random() * 22),
        dur,
        delay: -Math.random() * dur,
        glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <div id="fx" aria-hidden="true">
      {spans.map((s, i) => (
        <span
          key={key + i}
          style={{
            left: s.left + '%',
            fontSize: s.size + 'px',
            animationDuration: s.dur.toFixed(1) + 's',
            animationDelay: s.delay.toFixed(1) + 's',
          }}
        >
          {s.glyph}
        </span>
      ))}
    </div>
  );
}
