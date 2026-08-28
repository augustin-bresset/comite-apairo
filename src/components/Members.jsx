import { seatsLeft } from '../state.js';
import { Avatar } from './ui.jsx';

export default function Members({ group: g }) {
  const left = seatsLeft(g);
  return (
    <div className="page">
      <header className="page-head rv">
        <div>
          <p className="eyebrow">La bande</p>
          <h1>{g.members.length}/{g.maxSeats} à bord</h1>
          <p className="lede">
            Accès limité — {left > 0 ? `${left} place${left > 1 ? 's' : ''} encore libre${left > 1 ? 's' : ''}` : 'complet, négociez à coups de cacahuètes'}.
          </p>
        </div>
      </header>
      <div className="roster rv" style={{ '--d': '.05s' }}>
        {g.members.map((m) => {
          const nb = g.verres.reduce((n, v) => n + (v.going.includes(m.id) ? 1 : 0), 0);
          return (
            <div key={m.id} className="row">
              <Avatar m={m} />
              <span className="nm">{m.name}{m.passHash && <span className="lock">🔒</span>}</span>
              <span className="stats">{nb} verre{nb > 1 ? 's' : ''}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
