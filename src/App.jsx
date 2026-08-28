import { useEffect, useRef, useSyncExternalStore } from 'react';
import { store, currentGroup, me } from './state.js';
import { status, initStorage } from './storage.js';
import { applyTheme } from './theme.js';
import Gate from './components/Gate.jsx';
import Lobby from './components/Lobby.jsx';
import Shell from './components/Shell.jsx';
import { Fx, Toasts, SaveChip } from './components/ui.jsx';

export default function App() {
  useSyncExternalStore(store.subscribe, () => store.version);

  const inited = useRef(false);
  useEffect(() => {
    if (!inited.current) { inited.current = true; initStorage(); }
  }, []);

  const g = currentGroup();
  useEffect(() => { applyTheme(g); }, [g?.id]);

  const my = me();
  const banner = status.readOnly ? (
    <div className="banner">Lecture seule — demande le lien en mode édition pour voter.</div>
  ) : status.mode === 'none' ? (
    <div className="banner">Aperçu local — les votes ne seront pas enregistrés ici.</div>
  ) : null;

  return (
    <>
      <Fx group={g} />
      {banner}
      {!g ? <Gate /> : !my ? <Lobby group={g} /> : <Shell group={g} my={my} />}
      <SaveChip />
      <Toasts />
    </>
  );
}
