// Bars favoris : le répertoire des rades de la bande, resservi à chaque verre.
import { store, memberById } from '../state.js';
import { toast } from '../toast.js';
import { PinIcon } from './icons.jsx';

export default function Favorites({ group: g, my }) {
  const bars = g.savedBars || [];

  const remove = (sb) => {
    store.mutate(() => {
      g.savedBars = g.savedBars.filter((x) => x !== sb);
    });
    toast('« ' + sb.name + ' » retiré du répertoire.');
  };

  return (
    <div className="page">
      <header className="page-head rv">
        <div>
          <p className="eyebrow">Bars favoris</p>
          <h1>Le répertoire des rades</h1>
          <p className="lede">
            Chaque bar proposé dans un verre est mémorisé ici, et resservi d’office dans les tournées suivantes.
          </p>
        </div>
      </header>
      {bars.length ? (
        <div className="bar-list rv" style={{ '--d': '.05s' }}>
          {bars.map((sb, i) => {
            const by = sb.addedBy ? memberById(g, sb.addedBy) : null;
            return (
              <div key={sb.name + i} className="bar-row">
                <span className="bar-pin"><PinIcon /></span>
                <div className="bar-info">
                  <span className="bar-name">{sb.name}</span>
                  <span className="bar-meta">
                    {sb.addr || ''}{sb.addr && by ? ' · ' : ''}{by ? 'découvert par ' + by.name : ''}
                  </span>
                </div>
                {sb.addedBy === my.id && (
                  <button className="link-btn" onClick={() => remove(sb)}>retirer</button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card rv">
          <p style={{ margin: 0, color: 'var(--dim)' }}>
            Aucun rade au répertoire — propose un bar dans un verre et il apparaîtra ici.
          </p>
        </div>
      )}
    </div>
  );
}
