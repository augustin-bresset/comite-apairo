// Votes d'heure : liste triée de barres horizontales, heures proposées par les membres.
import { useState } from 'react';
import { store, rid, slotMinutes, memberById, topSlotOf } from '../../state.js';
import { toast } from '../../toast.js';
import { AvatarStack } from '../ui.jsx';

export default function HoursPanel({ g, my, v, compact }) {
  const [val, setVal] = useState('');
  const [error, setError] = useState('');

  const denom = Math.max(1, g.members.length);
  const sorted = v.slots.slice().sort((a, b) => slotMinutes(a.label) - slotMinutes(b.label));
  const top = topSlotOf(v);

  const toggle = (s) => {
    store.mutate(() => {
      const i = s.votes.indexOf(my.id);
      if (i === -1) {
        s.votes.push(my.id);
      } else {
        s.votes.splice(i, 1);
        if (s.votes.length === 0 && s.addedBy === my.id) {
          v.slots = v.slots.filter((x) => x.id !== s.id);
          toast('Heure retirée.');
        }
      }
    });
  };

  const propose = (e) => {
    e.preventDefault();
    if (!val) { setError('Choisis une heure d’abord.'); return; }
    const label = val.replace(':', 'h');
    if (v.slots.some((s) => s.label === label)) { setError('Déjà proposée — vote pour elle plutôt.'); return; }
    store.mutate(() => { v.slots.push({ id: 'h' + rid(), label, addedBy: my.id, votes: [my.id] }); });
    setVal(''); setError('');
    toast(label + ' est sur la table.');
  };

  return (
    <>
      <p className="eyebrow">Votes d’heure</p>
      <p className="lede">Approbation — coche toutes les heures qui te vont.</p>
      {sorted.length ? (
        <div className="hlist">
          {sorted.map((s) => {
            const mine = s.votes.includes(my.id);
            const isTop = top && s.id === top.id;
            const by = s.addedBy ? memberById(g, s.addedBy) : null;
            return (
              <button
                key={s.id}
                className={'hrow' + (mine ? ' mine' : '') + (isTop ? ' top' : '')}
                onClick={() => toggle(s)}
                aria-pressed={mine}
                title={by ? 'proposée par ' + by.name : undefined}
              >
                <span className="hl">{isTop ? '✓ ' : ''}{s.label}</span>
                <span className="hbar"><i style={{ width: Math.round((100 * s.votes.length) / denom) + '%' }} /></span>
                <span className="hc">{s.votes.length}</span>
                {!compact && s.votes.length > 0 && <AvatarStack ids={s.votes} group={g} max={4} />}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="hint" style={{ margin: '0 0 8px' }}>Aucune heure proposée — dégaine la première.</p>
      )}
      {!compact && (
        <form className="add-form" onSubmit={propose}>
          <div className="row">
            <input className="input" type="time" step={900} aria-label="Heure à proposer"
              value={val} onChange={(e) => setVal(e.target.value)} />
            <button className="btn btn-ghost" type="submit">Proposer cette heure</button>
          </div>
          <p className="error-msg">{error}</p>
        </form>
      )}
    </>
  );
}
