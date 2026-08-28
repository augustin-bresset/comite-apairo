// Réglages : identité (code perso), navigation de sortie, infos sécurité.
import { useState } from 'react';
import { store, session, sha256 } from '../state.js';
import { toast } from '../toast.js';
import { Avatar, Modal } from './ui.jsx';

export default function Settings({ group: g, my }) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="page">
      <header className="page-head rv">
        <div>
          <p className="eyebrow">Réglages</p>
          <h1>Ton profil</h1>
          <p className="lede">Identité, code perso et porte de sortie.</p>
        </div>
      </header>

      <div className="panel rv" style={{ '--d': '.05s' }}>
        <div className="settings-id">
          <Avatar m={my} />
          <div>
            <p className="settings-name">{my.name}</p>
            <p className="hint" style={{ margin: 0 }}>membre de {g.name} depuis le {my.joinedAt}</p>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <p className="settings-label">Ton code perso</p>
            <p className="hint" style={{ margin: 0 }}>
              {my.passHash
                ? 'Ton nom est protégé — le code est demandé pour te reconnecter.'
                : 'Ton nom n’est pas protégé — n’importe qui peut cliquer dessus.'}
            </p>
          </div>
          <button className="btn btn-ghost" onClick={() => setEditing(true)}>
            {my.passHash ? 'Changer' : 'Ajouter un code'}
          </button>
        </div>
        <div className="warnbox">
          <strong>Simple et inédit.</strong> Jamais un mot de passe que tu utilises ailleurs —
          les codes sont hachés (SHA-256), mais c’est un site d’apéro, pas ta banque.
        </div>
      </div>

      <div className="panel rv" style={{ '--d': '.1s' }}>
        <div className="settings-row">
          <div>
            <p className="settings-label">Changer de nom</p>
            <p className="hint" style={{ margin: 0 }}>Retourner à la liste des membres de la bande.</p>
          </div>
          <button className="btn btn-ghost" onClick={() => session.set({ memberId: null, verreId: null })}>Changer</button>
        </div>
        <div className="settings-row">
          <div>
            <p className="settings-label">Verrouiller la porte</p>
            <p className="hint" style={{ margin: 0 }}>Sortir du QG — le code secret sera redemandé.</p>
          </div>
          <button className="btn btn-ghost" onClick={() => session.reset()}>Verrouiller</button>
        </div>
      </div>

      <p className="side-actions rv" style={{ '--d': '.15s' }}>
        <span>Un code secret = une bande. Les codes d’accès et codes persos ne sont jamais stockés en clair.</span>
      </p>

      {editing && <CodeModal my={my} onClose={() => setEditing(false)} />}
    </div>
  );
}

function CodeModal({ my, onClose }) {
  const needsCurrent = !!my.passHash;
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (needsCurrent && (await sha256(my.salt + ':' + current)) !== my.passHash) {
      setError('Ce n’est pas ton code actuel.');
      setCurrent('');
      return;
    }
    if (next.length < 3) { setError('Trois caractères minimum, quand même.'); return; }
    const h = await sha256(my.salt + ':' + next);
    store.mutate(() => { my.passHash = h; });
    toast('Ton code est en place.');
    onClose();
  };

  return (
    <Modal
      title={needsCurrent ? 'Changer ton code' : 'Protéger « ' + my.name + ' »'}
      sub="Un code te sera demandé pour reprendre ce nom."
      onClose={onClose}
    >
      <form onSubmit={submit}>
        {needsCurrent && (
          <input className="input" type="password" placeholder="Ton code actuel…" autoComplete="current-password"
            value={current} onChange={(e) => setCurrent(e.target.value)} style={{ marginBottom: 10 }} />
        )}
        <input className="input" type="password" maxLength={64} placeholder="Un petit code simple…"
          autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <p className="error-msg">{error}</p>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn">Enregistrer</button>
        </div>
      </form>
    </Modal>
  );
}
