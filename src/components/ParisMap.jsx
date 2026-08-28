// Carte de Paris : polygones d'arrondissements (Voronoï découpé dans l'ellipse),
// lumières de ville, Seine animée, bois, monuments — cliquable pour voter.
import { useMemo, useState } from 'react';
import { store, hexToRgba, memberById } from '../state.js';
import { VIEWBOX, SEINE_D, arrLabel } from '../data/arrondissements.js';
import { computeCells, cityLights } from '../data/geometry.js';
import { toast } from '../toast.js';

export default function ParisMap({ g, my, v }) {
  const cells = useMemo(() => computeCells(), []);
  const lights = useMemo(() => cityLights(97), []);
  const [caption, setCaption] = useState('Clique ton coin de prédilection — plusieurs choix permis.');

  const denom = Math.max(1, g.members.length);

  const toggle = (zid) => {
    store.mutate(() => {
      if (!v.zones) v.zones = {};
      const arr = v.zones[zid] || (v.zones[zid] = []);
      const i = arr.indexOf(my.id);
      if (i === -1) arr.push(my.id); else arr.splice(i, 1);
      if (arr.length === 0) delete v.zones[zid];
    });
  };

  const describe = (a, zid) => {
    const votes = (v.zones && v.zones[zid]) || [];
    const names = votes.map((id) => memberById(g, id)?.name).filter(Boolean).join(', ');
    setCaption(
      arrLabel(a) +
      (votes.length ? ` · ${votes.length} vote${votes.length > 1 ? 's' : ''}${names ? ' (' + names + ')' : ''}` : ' · aucun vote')
    );
  };

  return (
    <div className="map-card">
      <svg className="paris" viewBox={VIEWBOX} role="group" aria-label="Carte des 20 arrondissements de Paris">
        <ellipse className="periph" cx="462" cy="392" rx="398" ry="348" />
        <ellipse className="bois" cx="55" cy="480" rx="34" ry="78" transform="rotate(-14 55 480)" />
        <ellipse className="bois" cx="874" cy="560" rx="42" ry="58" transform="rotate(12 874 560)" />
        <text className="bois-label" x="55" y="595">Bois de Boulogne</text>
        <text className="bois-label" x="868" y="640">Bois de Vincennes</text>

        {cells.map((c) => {
          const zid = 'z' + c.n;
          const votes = (v.zones && v.zones[zid]) || [];
          const mine = votes.includes(my.id);
          const alpha = votes.length ? Math.min(0.55, 0.16 + 0.4 * (votes.length / denom)) : 0;
          return (
            <g
              key={zid}
              className={'cell' + (mine ? ' mine' : '') + (votes.length ? ' voted' : '')}
              role="button" tabIndex={0}
              aria-pressed={mine}
              aria-label={`${arrLabel(c)}, ${votes.length} votes`}
              onClick={() => toggle(zid)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(zid); } }}
              onMouseEnter={() => describe(c, zid)}
              onFocus={() => describe(c, zid)}
            >
              <path className="zone" d={c.d} style={votes.length ? { fill: hexToRgba(g.glow || g.accent, alpha) } : undefined} />
              <text className="num" x={c.lx} y={c.ly + 7}>{c.n}</text>
              {votes.length > 0 && <text className="cnt" x={c.lx} y={c.ly + 26}>{votes.length}</text>}
              <title>{arrLabel(c)}{votes.length ? ` · ${votes.length} vote${votes.length > 1 ? 's' : ''}` : ''}</title>
            </g>
          );
        })}

        <g className="lights" aria-hidden="true">
          {lights.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o}
              fill={d.warm ? (g.glow || '#FFD166') : (g.accent2 || '#4C7DFF')} />
          ))}
        </g>

        <path className="seine-bed" d={SEINE_D} />
        <path className="seine" d={SEINE_D} />
        <path className="seine-flow" d={SEINE_D} />
        <text className="seine-label" x="716" y="628" transform="rotate(9 716 628)">la Seine</text>

        <path className="landmark" d="M 222 375 L 214 418 M 222 375 L 230 418 M 211 400 Q 222 392 233 400 M 207 418 Q 222 404 237 418" />
        <path className="landmark" d="M 576 99 Q 585 85 594 99 M 572 99 L 598 99" />
        <g className="compass"><path d="M 60 96 L 60 68 M 60 68 L 54 78 M 60 68 L 66 78" /><text x="60" y="114">N</text></g>
        <g><rect className="cartouche" x="30" y="676" rx="6" width="252" height="34" /><text className="cartouche-text" x="46" y="698">PARIS · 20 ARRONDISSEMENTS</text></g>
      </svg>
      <p className="map-caption">{caption}</p>
    </div>
  );
}
