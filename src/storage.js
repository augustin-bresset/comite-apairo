// Couche de sauvegarde à double adaptateur :
//  - artifact : sur claude.ai, la page régénère son propre HTML et le republie
//  - supabase : partout ailleurs (GitHub Pages…), état dans une table avec
//    compare-and-set sur un numéro de version + sondage périodique
import { store } from './state.js';
import { toast } from './toast.js';

// Renseigner pour l'hébergement hors claude.ai. La clé anon est publique par
// design (la protection vient des policies RLS) — vides = aperçu local.
export const SUPABASE = {
  url: 'https://uospsxxecdrlpjejiprj.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvc3BzeHhlY2RybHBqZWppcHJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc5MzQ5NzMsImV4cCI6MjEwMzUxMDk3M30.CXLfQOEAQ2YJz_QnKv27f0P7Inj07XOiX_WwC5oaCoc',
};

export const status = {
  mode: 'pending',   // 'artifact' | 'supabase' | 'none' | 'pending'
  readOnly: false,
  saving: false,
  dirty: false,
};

const STATE_RE = /(<script type="application\/json" id="app-state">)[\s\S]*?(<\/script>)/;
let artifactNs = null;
let PRISTINE = null;
let saveTimer = null;
let retriedUpstream = false;
const sb = { version: null, polling: false };

function notify() { store.notify(); }

function serializeState() {
  return JSON.stringify(store.state).replace(/</g, '\\u003c');
}

function fetchPristine() {
  return fetch(location.href, { cache: 'no-store' })
    .then((r) => (r.ok ? r.text() : null))
    .then((t) => (t && STATE_RE.test(t) ? t : null))
    .catch(() => null);
}

export function initStorage() {
  const sbConfigured = SUPABASE.url && SUPABASE.anonKey;
  if (window.claude && typeof window.claude.use === 'function') {
    fetchPristine().then((t) => { PRISTINE = t; });
    window.claude.use('artifact').then((ns) => {
      artifactNs = ns;
      if (ns) { status.mode = 'artifact'; }
      else if (sbConfigured) { initSupabase(); }
      else { status.mode = 'none'; }
      notify();
    });
  } else if (sbConfigured) {
    initSupabase();
  } else {
    status.mode = 'none';
    notify();
  }
}

export function scheduleSave() {
  status.dirty = true;
  notify();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 1100);
}

function saveNow() {
  if (status.saving) { status.dirty = true; return; }
  if (status.readOnly) return;
  if (status.mode === 'artifact') { status.dirty = false; artifactPublish(); }
  else if (status.mode === 'supabase') { status.dirty = false; sbSave(); }
}

/* ---------- adaptateur artifact (claude.ai) ---------- */

function handlePublishError(e) {
  const code = (e && e.code) || 'upstream_error';
  if (code === 'conflict') {
    toast('Quelqu’un a voté en même temps — synchronisation…');
    return; // la plateforme recharge toutes les vues sur la version gagnante
  }
  if (code === 'rate_limited') {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 6000);
    return;
  }
  if (code === 'upstream_error' && !retriedUpstream) {
    retriedUpstream = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 1500 + Math.floor(Math.random() * 1500));
    return;
  }
  if (['not_writer', 'not_granted', 'not_declared', 'consent_required', 'capability_disabled', 'capability_removed'].includes(code)) {
    status.readOnly = true;
    notify();
    toast('Lecture seule : tes votes ne seront pas enregistrés.', true);
    return;
  }
  notify();
  toast('Impossible d’enregistrer pour le moment.', true);
}

function artifactPublish() {
  const doPublish = () => {
    if (!PRISTINE) {
      notify();
      toast('Impossible de lire la page pour enregistrer.', true);
      return;
    }
    const html = PRISTINE.replace(STATE_RE, (m, open, close) => open + serializeState() + close);
    status.saving = true;
    notify();
    artifactNs.publish(html).then(() => {
      // succès : la plateforme recharge cette vue sur la nouvelle version
    }).catch((e) => {
      status.saving = false;
      handlePublishError(e);
      if (status.dirty) scheduleSave();
    });
  };
  if (PRISTINE) doPublish();
  else fetchPristine().then((t) => { PRISTINE = t; doPublish(); });
}

/* ---------- adaptateur Supabase ---------- */

function sbHeaders(extra) {
  return {
    apikey: SUPABASE.anonKey,
    Authorization: 'Bearer ' + SUPABASE.anonKey,
    'Content-Type': 'application/json',
    ...extra,
  };
}

function sbFetchState() {
  return fetch(SUPABASE.url + '/rest/v1/apero_state?id=eq.1&select=state,version', { headers: sbHeaders() })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('http ' + r.status))))
    .then((rows) => {
      if (!rows.length) throw new Error('table vide — lancer supabase-schema.sql');
      return rows[0];
    });
}

function initSupabase() {
  sbFetchState().then((row) => {
    sb.version = row.version;
    status.mode = 'supabase';
    store.replaceState(row.state);
  }).catch(() => {
    status.mode = 'none';
    notify();
    toast('Connexion Supabase impossible — votes non enregistrés.', true);
  });
  setInterval(sbPoll, 7000);
}

function sbPoll() {
  if (status.mode !== 'supabase' || sb.polling || status.saving || status.dirty) return;
  sb.polling = true;
  fetch(SUPABASE.url + '/rest/v1/apero_state?id=eq.1&select=version', { headers: sbHeaders() })
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => {
      if (rows.length && rows[0].version !== sb.version) {
        return sbFetchState().then((row) => {
          sb.version = row.version;
          store.replaceState(row.state);
        });
      }
    })
    .catch(() => {})
    .then(() => { sb.polling = false; });
}

function sbSave() {
  status.saving = true;
  notify();
  const nextV = sb.version + 1;
  fetch(SUPABASE.url + '/rest/v1/apero_state?id=eq.1&version=eq.' + sb.version, {
    method: 'PATCH',
    headers: sbHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify({ state: store.state, version: nextV }),
  })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('http ' + r.status))))
    .then((rows) => {
      status.saving = false;
      if (rows.length) {
        sb.version = nextV;
        notify();
        if (status.dirty) scheduleSave();
      } else {
        // quelqu'un a écrit entre-temps : la vérité du serveur l'emporte
        status.dirty = false;
        toast('Quelqu’un a voté en même temps — synchronisation…');
        return sbFetchState().then((row) => {
          sb.version = row.version;
          store.replaceState(row.state);
        });
      }
    })
    .catch(() => {
      status.saving = false;
      notify();
      toast('Impossible d’enregistrer pour le moment.', true);
    });
}
