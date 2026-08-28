import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const root = createRoot(document.getElementById('root'));

if (!window.crypto || !window.crypto.subtle) {
  root.render(
    <div className="wrap">
      <div className="card">
        Ce navigateur ne permet pas de vérifier les codes (crypto indisponible). Ouvre le site en HTTPS.
      </div>
    </div>
  );
} else {
  root.render(<App />);
}
