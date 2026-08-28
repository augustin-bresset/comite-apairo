// Bars proposés : nom + adresse, vote en un cœur.
import { useState } from 'react';
import { store, rid, memberById } from '../../state.js';
import { toast } from '../../toast.js';
import { HeartIcon } from '../icons.jsx';

export default function BarsPanel({ g, my, v, full }) {
  const [name, setName] = useState('');
  const [addr, setAddr] = useState('');
  const [error, setError] = useState('');

  const sorted = (v.bars || []).slice().sort((a, b) => b.votes.length - a.votes.length);

  const toggle = (b) => {
    store.mutate(() => {
      const i = b.votes.indexOf(my.id);
      if (i === -1) b.votes.push(my.id); else b.votes.splice(i, 1);
    });
  };

  const add = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) { setError('Donne au moins un vrai nom de bar.'); return; }
    if ((v.bars || []).some((b) => b.name.toLowerCase() === n.toLowerCase())) {
      setError('Déjà proposé — vote pour lui plutôt.');
      return;
    }
    const a = addr.trim();
    store.mutate(() => {
      if (!v.bars) v.bars = [];
      v.bars.push({ id: 'b' + rid(), name: n, addr: a, addedBy: my.id, votes: [my.id] });
      if (!g.savedBars) g.savedBars = [];
      if (!g.savedBars.some((sb) => sb.name.toLowerCase() === n.toLowerCase())) {
        g.savedBars.push({ name: n, addr: a, addedBy: my.id });
      }
    });
    setName(''); setAddr(''); setError('');
    toast('« ' + n + ' » est sur la table.');
  };

  return (
    <>
      <p className="eyebrow">Bars proposés</p>
      <p className="lede">Un rade précis ? Propose, la bande tranche au cœur.</p>
      {sorted.length ? (
        <div className="bar-list">
          {sorted.map((b) => {
            const mine = b.votes.includes(my.id);
            const by = b.addedBy ? memberById(g, b.addedBy) : null;
            return (
              <div key={b.id} className={'bar-row' + (mine ? ' mine' : '')}>
                <div className="bar-info">
                  <span className="bar-name">{b.name}</span>
                  <span className="bar-meta">
                    {b.addr ? b.addr : by ? 'proposé par ' + by.name : ''}
                  </span>
                </div>
                <button className={'heart-btn' + (mine ? ' on' : '')} onClick={() => toggle(b)}
                  aria-pressed={mine} aria-label={'Voter pour ' + b.name}>
                  <HeartIcon filled={mine} />
                  <span>{b.votes.length}</span>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="hint" style={{ margin: '0 0 8px' }}>Aucun bar proposé — ouvre le bal.</p>
      )}
      {full && (
        <form className="add-form" onSubmit={add}>
          <div className="row">
            <input className="input" maxLength={48} placeholder="Nom du bar — ex : Le Tire Bouchon"
              value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" maxLength={64} placeholder="Adresse (optionnelle) — ex : 10 rue de Lappe, 11e"
              value={addr} onChange={(e) => setAddr(e.target.value)} />
            <button className="btn btn-ghost" type="submit">+ Proposer un bar</button>
          </div>
          <p className="error-msg">{error}</p>
        </form>
      )}
    </>
  );
}
