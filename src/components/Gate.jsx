import { useState } from 'react';
import { store, session, sha256 } from '../state.js';
import { toast } from '../toast.js';

const GATE_ERRORS = [
  'Raté. Ce n’était pas ça.',
  'Toujours pas. Tu connais vraiment quelqu’un ici ?',
  'Non plus. Indice : demande à la personne qui t’a invité.',
];

export default function Gate() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [fails, setFails] = useState(0);
  const [shake, setShake] = useState(0);

  const submit = async (e) => {
    e.preventDefault();
    const norm = code.trim().toUpperCase().replace(/\s+/g, '');
    const results = await Promise.all(
      store.state.groups.map(async (g) => ((await sha256(g.gateSalt + ':' + norm)) === g.gateHash ? g : null))
    );
    const g = results.find(Boolean);
    if (g) {
      session.set({ groupId: g.id, memberId: null, verreId: null });
      toast('Bienvenue chez ' + g.name + '.');
    } else {
      setError(GATE_ERRORS[Math.min(fails, GATE_ERRORS.length - 1)]);
      setFails(fails + 1);
      setCode('');
      setShake((s) => s + 1);
    }
  };

  return (
    <div className="gate">
      <span className="stamp rv">Entre amis · sur invitation</span>
      <h1 className="rv" style={{ '--d': '.05s' }}>Pssst.</h1>
      <p className="sub rv" style={{ '--d': '.1s' }}>
        C’est privé, ici. Chaque code secret ouvre le QG d’une bande — si on t’a invité, tu as le tien.
      </p>
      <form onSubmit={submit} className={'rv' + (shake ? ' shake' : '')} key={shake} style={{ '--d': '.15s' }}>
        <input
          className="input" type="password" placeholder="LE CODE SECRET" autoComplete="off"
          aria-label="Code secret d’accès" required value={code} onChange={(e) => setCode(e.target.value)}
          autoFocus
        />
        <button className="btn" type="submit">Entrer</button>
      </form>
      <p className="error-msg">{error}</p>
      <p className="codes-note rv" style={{ '--d': '.2s' }}>
        Un code = une bande. Distribué de la main à la main, jamais affiché ici.
      </p>
    </div>
  );
}
