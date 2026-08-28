// Onglet « Où ? » : carte + légende + zones/bars en tête.
import { placeCandidates } from '../../state.js';
import { arrLabelById } from '../../data/arrondissements.js';
import ParisMap from '../ParisMap.jsx';

export default function MapPanel({ g, my, v, full }) {
  const tops = placeCandidates(v, arrLabelById).sort((a, b) => b.count - a.count).slice(0, 3);
  return (
    <div className="map-panel">
      {full && (
        <div className="map-panel-head">
          <p className="eyebrow">Où on va ?</p>
          <p className="lede">Clique un arrondissement pour voter — plusieurs choix permis.</p>
        </div>
      )}
      <ParisMap g={g} my={my} v={v} />
      <div className="map-legend">
        <span>Peu de votes</span>
        <span className="legend-dots">
          {[0.15, 0.3, 0.45, 0.6].map((o, i) => (
            <i key={i} style={{ opacity: 0.35 + o }} />
          ))}
        </span>
        <span>Beaucoup de votes</span>
      </div>
      {full && tops.length > 0 && (
        <div className="zone-tops">
          {tops.map((t) => (
            <span key={t.label} className="zone-top-chip">{t.label} <b>{t.count}</b></span>
          ))}
        </div>
      )}
    </div>
  );
}
