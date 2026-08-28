// Coquille de l'application : barre latérale + contenu.
import { useState } from 'react';
import { session, seatsLeft, currentVerre } from '../state.js';
import { Avatar } from './ui.jsx';
import { MugIcon, CocktailIcon, GlassIcon, UsersIcon, PinIcon, GearIcon } from './icons.jsx';
import VerresList from './VerresList.jsx';
import VerreView from './VerreView.jsx';
import Members from './Members.jsx';
import Favorites from './Favorites.jsx';
import Settings from './Settings.jsx';

const NAV = [
  { id: 'verres', label: 'Verres à venir', Icon: GlassIcon },
  { id: 'membres', label: 'Membres', Icon: UsersIcon },
  { id: 'bars', label: 'Bars favoris', Icon: PinIcon },
  { id: 'reglages', label: 'Réglages', Icon: GearIcon },
];

export default function Shell({ group: g, my }) {
  const [section, setSection] = useState('verres');
  const verre = currentVerre();
  const Logo = g.id === 'g-bm' ? MugIcon : CocktailIcon;

  const nav = (id) => {
    if (id === 'verres' && section === 'verres' && verre) {
      session.set({ verreId: null });
    }
    setSection(id);
  };

  let content;
  if (section === 'membres') content = <Members group={g} />;
  else if (section === 'bars') content = <Favorites group={g} my={my} />;
  else if (section === 'reglages') content = <Settings group={g} my={my} />;
  else content = verre ? <VerreView group={g} my={my} verre={verre} /> : <VerresList group={g} my={my} />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="side-logo">
          <span className="side-logo-icon"><Logo /></span>
          <span className="side-logo-name">{g.name}</span>
        </div>
        <button className="side-profile" onClick={() => nav('reglages')} title="Ouvrir les réglages">
          <span className="side-profile-label">Ton profil</span>
          <span className="side-profile-row">
            <Avatar m={my} sm />
            <span className="side-profile-name">{my.name}</span>
            <span className="side-chev">›</span>
          </span>
        </button>
        <nav className="side-nav">
          {NAV.map(({ id, label, Icon }) => (
            <button key={id} className={'side-item' + (section === id ? ' on' : '')} onClick={() => nav(id)}>
              <Icon />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="side-gauge">
          <span className="side-gauge-label">{g.maxSeats} membres max</span>
          <span className="side-gauge-count">{g.members.length} / {g.maxSeats}</span>
          <span className="side-gauge-bar">
            <i style={{ width: Math.round((100 * g.members.length) / g.maxSeats) + '%' }} />
          </span>
        </div>
      </aside>
      <main className="content">{content}</main>
    </div>
  );
}
