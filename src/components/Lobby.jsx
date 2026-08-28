import { useState } from 'react';
import { store, session, sha256, rid, seatsLeft, AVATAR_COLORS } from '../state.js';
import { toast } from '../toast.js';
import { Avatar, Modal } from './ui.jsx';

export default function Lobby({ group: g }) {
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(null); // membre protégé en cours de connexion
  const left = seatsLeft(g);

  const pick = (m) => {
    if (!m.passHash) session.set({ memberId: m.id });
    else setLocked(m);
  };

  const join = async (e) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) { setError('Il faut un nom d’au moins 2 lettres.'); return; }
    if (g.members.some((m) => m.name.toLowerCase() === n.toLowerCase())) {
      setError('Ce nom est déjà pris — clique dessus là-haut si c’est toi.');
      return;
    }
    if (seatsLeft(g) <= 0) { setError('Plus de place, désolé.'); return; }
    const salt = rid();
    const passHash = pass ? await sha256(salt + ':' + pass) : null;
    const member = {
      id: 'm' + rid(), name: n, salt, passHash,
      color: g.members.length % AVATAR_COLORS.length,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    store.mutate(() => { g.members.push(member); });
    session.set({ memberId: member.id });
    toast('Bienvenue dans la bande, ' + n + ' !');
  };

  return (
    <div className="wrap">
      <p className="eyebrow rv">{g.name}</p>
      <h1 className="rv lobby-title" style={{ '--d': '.05s' }}>Qui es-tu ?</h1>
      {g.members.length ? (
        <>
          <p className="hint rv" style={{ '--d': '.1s', marginTop: 8 }}>Déjà venu ? Clique sur ton nom.</p>
          <div className="members-grid rv" style={{ '--d': '.1s' }}>
            {g.members.map((m) => (
              <button key={m.id} className="member-chip" onClick={() => pick(m)}>
                <Avatar m={m} />
                {m.name}
                {m.passHash && <span className="lock" aria-label="protégé par un code">🔒</span>}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="hint rv" style={{ '--d': '.1s', marginTop: 8 }}>
          Personne pour l’instant. Sois la première tête de la bande.
        </p>
      )}
      <div className="divider">ou</div>
      {left > 0 ? (
        <form onSubmit={join} className="card rv" style={{ '--d': '.15s' }}>
          <label className="field" htmlFor="join-name">Ton nom (ou surnom)</label>
          <input className="input" id="join-name" maxLength={24} placeholder="Ex : Marion, Gros Lu, Docteur Mojito…"
            required value={name} onChange={(e) => setName(e.target.value)} />
          <label className="field" htmlFor="join-pass">
            Un code pour protéger ton nom <span style={{ textTransform: 'none', letterSpacing: 0 }}>(optionnel)</span>
          </label>
          <input className="input" id="join-pass" type="password" maxLength={64} placeholder="Un petit code simple…"
            autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} />
          <div className="warnbox">
            <strong>Un code, pas un vrai mot de passe.</strong> Choisis un truc simple et inédit
            (« ricard4ever », le nom de ton chat). Ne recycle <strong>jamais</strong> un mot de passe que tu
            utilises ailleurs : ici il est haché, mais on reste un site d’apéro, pas un coffre-fort.
          </div>
          <p className="error-msg">{error}</p>
          <button className="btn" type="submit" style={{ marginTop: 4 }}>Rejoindre la bande</button>
          <p className="hint">{left} place{left > 1 ? 's' : ''} restante{left > 1 ? 's' : ''} sur {g.maxSeats}.</p>
        </form>
      ) : (
        <div className="card rv" style={{ '--d': '.15s' }}>
          <p style={{ margin: 0 }}>
            <strong>Complet.</strong> La bande est au maximum ({g.maxSeats}/{g.maxSeats}).
            Tu peux regarder — ou négocier une place à coups de cacahuètes.
          </p>
        </div>
      )}
      <p className="hint" style={{ marginTop: 22 }}>
        <button className="link-btn" onClick={() => session.reset()}>← Ce n’est pas ta bande ? Ressors.</button>
      </p>

      {locked && <PasswordModal m={locked} onClose={() => setLocked(null)} />}
    </div>
  );
}

function PasswordModal({ m, onClose }) {
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if ((await sha256(m.salt + ':' + pass)) === m.passHash) {
      session.set({ memberId: m.id });
      onClose();
    } else {
      setError('Mauvais code. Imposteur ?');
      setPass('');
    }
  };
  return (
    <Modal title={'Re, ' + m.name + '.'} sub="Ce nom est protégé. Prouve que c’est toi :" onClose={onClose}>
      <form onSubmit={submit}>
        <input className="input" type="password" placeholder="Ton code…" autoComplete="current-password"
          aria-label={'Code de ' + m.name} value={pass} onChange={(e) => setPass(e.target.value)} />
        <p className="error-msg">{error}</p>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn">C’est moi</button>
        </div>
      </form>
    </Modal>
  );
}
