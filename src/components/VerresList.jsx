import { useState } from 'react';
import { store, session, rid, isPast, todayStr, fmtMonthShort, topSlotOf, topPlaceOf } from '../state.js';
import { arrLabelById } from '../data/arrondissements.js';
import { toast } from '../toast.js';
import { AvatarStack } from './ui.jsx';

export default function VerresList({ group: g, my }) {
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');

  const sorted = g.verres.slice().sort((a, b) => {
    const pa = isPast(a.date) ? 1 : 0, pb = isPast(b.date) ? 1 : 0;
    if (pa !== pb) return pa - pb;
    return pa ? (a.date < b.date ? 1 : -1) : (a.date < b.date ? -1 : 1);
  });

  const create = (e) => {
    e.preventDefault();
    if (!date) { setError('Il faut une date — même approximativement sobre.'); return; }
    const t = title.trim() || 'Apéro';
    const v = {
      id: 'v' + rid(), title: t, date, createdBy: my.id, going: [my.id],
      slots: [], zones: {}, messages: [],
      bars: (g.savedBars || []).map((sb) => ({ id: 'b' + rid(), name: sb.name, addr: sb.addr || '', addedBy: sb.addedBy || null, votes: [] })),
    };
    store.mutate(() => { g.verres.push(v); });
    session.set({ verreId: v.id });
    toast('« ' + t + ' » est lancé. Aux urnes !');
  };

  const emptyLine = g.id === 'g-bm'
    ? 'Aucun verre à l’horizon. Théorème de la soif : tout vendredi admet au moins un apéro. À toi d’en faire la démonstration.'
    : 'Aucun verre à l’horizon. Crée le premier — l’Histoire retiendra ton nom.';

  return (
    <div className="page">
      <header className="page-head rv">
        <div>
          <p className="eyebrow">Les verres</p>
          <h1>Prochaines tournées</h1>
          <p className="lede">Un verre = une date. Ouvre-le pour voter l’heure et le coin de Paris.</p>
        </div>
        <button className="btn" onClick={() => setCreating(!creating)}>+ Créer un verre</button>
      </header>

      {creating && (
        <form className="card create-form rv" onSubmit={create}>
          <div className="duo">
            <input className="input" maxLength={40} placeholder="Ex : Verre de rentrée" autoFocus
              value={title} onChange={(e) => setTitle(e.target.value)} />
            <input className="input" type="date" required min={todayStr()} aria-label="Date du verre"
              value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <p className="error-msg">{error}</p>
          <button className="btn" type="submit">Lancer les votes</button>
        </form>
      )}

      {sorted.length ? (
        <div className="verre-list">
          {sorted.map((v, i) => <VerreCard key={v.id} g={g} v={v} idx={i} />)}
        </div>
      ) : (
        <div className="card rv"><p style={{ margin: 0, color: 'var(--dim)' }}>{emptyLine}</p></div>
      )}
    </div>
  );
}

function VerreCard({ g, v, idx }) {
  const past = isPast(v.date);
  const topS = topSlotOf(v);
  const topP = topPlaceOf(v, arrLabelById);
  const plan = topS || topP
    ? (topS ? topS.label : 'heure à voter') + ' · ' + (topP ? topP.label : 'lieu à voter')
    : 'tout est encore à voter';
  return (
    <button
      className={'verre-card rv' + (past ? ' past' : '')}
      style={{ '--d': (0.05 * idx).toFixed(2) + 's' }}
      onClick={() => session.set({ verreId: v.id })}
    >
      <span className="datebox">
        <span className="d">{v.date.slice(8, 10)}</span>
        <span className="m">{fmtMonthShort(v.date)}</span>
      </span>
      <span className="vc-body">
        <span className="vc-title">{v.title}</span>
        <span className="vc-meta">
          {past ? 'c’est passé · ' : ''}{plan} · {v.going.length} partant{v.going.length > 1 ? 's' : ''}
        </span>
        {v.going.length > 0 && <span className="vc-go"><AvatarStack ids={v.going} group={g} /></span>}
      </span>
      <span className="chev">›</span>
    </button>
  );
}
