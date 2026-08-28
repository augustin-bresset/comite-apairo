// Discussion du verre : messages stockés dans l'état partagé du verre.
import { useEffect, useRef, useState } from 'react';
import { store, rid, memberById, fmtTime } from '../../state.js';
import { Avatar } from '../ui.jsx';

export default function Discussion({ g, my, v }) {
  const [text, setText] = useState('');
  const endRef = useRef(null);
  const messages = v.messages || [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const send = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    store.mutate(() => {
      if (!v.messages) v.messages = [];
      v.messages.push({ id: 'g' + rid(), by: my.id, at: new Date().toISOString(), text: t.slice(0, 500) });
    });
    setText('');
  };

  return (
    <div className="panel rv chat">
      <p className="eyebrow">Discussion</p>
      <p className="lede">Tout se négocie — la tournée d’après aussi.</p>
      <div className="chat-scroll">
        {messages.length === 0 && (
          <p className="hint" style={{ textAlign: 'center', margin: '30px 0' }}>
            Silence de cathédrale. Lance un sujet : le lieu, l’heure, ou qui paye.
          </p>
        )}
        {messages.map((msg) => {
          const m = memberById(g, msg.by);
          const mine = msg.by === my.id;
          return (
            <div key={msg.id} className={'chat-msg' + (mine ? ' mine' : '')}>
              {m && !mine && <Avatar m={m} sm />}
              <div className="chat-bubble">
                {!mine && m && <span className="chat-author">{m.name}</span>}
                <span className="chat-text">{msg.text}</span>
                <span className="chat-time">{fmtTime(msg.at)}</span>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form className="chat-form" onSubmit={send}>
        <input className="input" maxLength={500} placeholder="Écris à la bande…"
          value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn" type="submit" disabled={!text.trim()}>Envoyer</button>
      </form>
    </div>
  );
}
