// Page d'un verre : en-tête + onglets (tableau de bord, heures, carte, bars, discussion).
import { useState } from 'react';
import { store, session, isPast, fmtDateLong, memberById, topSlotOf, topPlaceOf } from '../state.js';
import { arrLabelById } from '../data/arrondissements.js';
import { toast } from '../toast.js';
import { AvatarStack } from './ui.jsx';
import HoursPanel from './tabs/HoursPanel.jsx';
import MapPanel from './tabs/MapPanel.jsx';
import BarsPanel from './tabs/BarsPanel.jsx';
import Discussion from './tabs/Discussion.jsx';

const TABS = [
  { id: 'apercu', label: 'Tableau de bord' },
  { id: 'heures', label: 'Votes d’heure' },
  { id: 'carte', label: 'Où ?' },
  { id: 'bars', label: 'Bars proposés' },
  { id: 'discussion', label: 'Discussion' },
];

export default function VerreView({ group: g, my, verre: v }) {
  const [tab, setTab] = useState('apercu');
  const past = isPast(v.date);
  const creator = memberById(g, v.createdBy);
  const going = v.going.includes(my.id);

  const toggleGoing = () => {
    store.mutate(() => {
      const i = v.going.indexOf(my.id);
      if (i === -1) v.going.push(my.id); else v.going.splice(i, 1);
    });
  };

  return (
    <div className="page">
      <header className="verre-head rv">
        <button className="link-btn" onClick={() => session.set({ verreId: null })}>← Les tournées</button>
        <div className="verre-head-main">
          <h1>
            {v.title}
            {past && <span className="tag-past">c’est passé</span>}
          </h1>
          <p className="sub-line">{fmtDateLong(v.date)}{creator ? ' · lancée par ' + creator.name : ''}</p>
        </div>
        <div className="verre-head-side">
          <AvatarStack ids={v.going} group={g} />
          <button className={'btn' + (going ? '' : ' btn-ghost')} onClick={toggleGoing} aria-pressed={going}>
            {going ? 'J’y serai ✓' : 'J’y serai ?'}
          </button>
        </div>
      </header>

      <nav className="tabs rv" style={{ '--d': '.05s' }}>
        {TABS.map((t) => (
          <button key={t.id} className={'tab' + (tab === t.id ? ' on' : '')} onClick={() => setTab(t.id)}>
            {t.label}
            {t.id === 'discussion' && (v.messages || []).length > 0 && (
              <span className="tab-badge">{v.messages.length}</span>
            )}
          </button>
        ))}
      </nav>

      {tab === 'apercu' && <Overview g={g} my={my} v={v} onOpen={setTab} />}
      {tab === 'heures' && <div className="panel rv"><HoursPanel g={g} my={my} v={v} /></div>}
      {tab === 'carte' && <MapPanel g={g} my={my} v={v} full />}
      {tab === 'bars' && <div className="panel rv"><BarsPanel g={g} my={my} v={v} full /></div>}
      {tab === 'discussion' && <Discussion g={g} my={my} v={v} />}
    </div>
  );
}

function Overview({ g, my, v, onOpen }) {
  const topS = topSlotOf(v);
  const topP = topPlaceOf(v, arrLabelById);
  const canDelete = v.createdBy === my.id;
  const [armed, setArmed] = useState(false);

  const remove = () => {
    if (!armed) { setArmed(true); setTimeout(() => setArmed(false), 3500); return; }
    store.mutate(() => { g.verres = g.verres.filter((x) => x.id !== v.id); });
    session.set({ verreId: null });
    toast('Tournée annulée. Ça arrive aux meilleurs.');
  };

  return (
    <>
      <div className="leader rv" style={{ '--d': '.08s' }}>
        <p className="eyebrow">Le plan qui se dessine</p>
        {topS || topP ? (
          <p className="plan">{topS ? topS.label : 'heure à voter'} <span className="dot">·</span> {topP ? topP.label : 'lieu à voter'}</p>
        ) : (
          <p className="plan">Rien pour l’instant — la carte n’attend que toi.</p>
        )}
        <p className="sub">{v.going.length} partant{v.going.length > 1 ? 's' : ''} — les votes peuvent encore tout changer.</p>
      </div>

      <div className="overview-grid">
        <div className="panel rv" style={{ '--d': '.12s' }}>
          <HoursPanel g={g} my={my} v={v} compact />
          <button className="btn btn-ghost panel-more" onClick={() => onOpen('heures')}>Voir le détail</button>
        </div>
        <div className="rv overview-map" style={{ '--d': '.15s' }}>
          <MapPanel g={g} my={my} v={v} />
          <button className="btn btn-ghost panel-more" onClick={() => onOpen('carte')}>Voir les résultats</button>
        </div>
      </div>

      {canDelete && (
        <p className="side-actions" style={{ marginTop: 18 }}>
          <span>
            Ce verre est à toi —{' '}
            <button className="link-btn" onClick={remove}>{armed ? 'sûr ? clique encore' : 'le supprimer'}</button>
          </span>
        </p>
      )}
    </>
  );
}
