// État partagé + session locale + helpers métier.
import { scheduleSave } from './storage.js';

export const AVATAR_COLORS = ['#f5b942', '#4c7dff', '#4ade80', '#ff7043', '#e58be0', '#ff9d9d', '#7fb2e8', '#c7a3ff'];
const SESSION_KEY = 'comite-apero-session';

export const store = {
  state: JSON.parse(document.getElementById('app-state').textContent),
  version: 0,
  listeners: new Set(),
  subscribe(fn) { store.listeners.add(fn); return () => store.listeners.delete(fn); },
  notify() { store.version++; store.listeners.forEach((fn) => fn()); },
  replaceState(s) { store.state = s; store.notify(); },
  mutate(fn) { fn(store.state); store.notify(); scheduleSave(); },
};

function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || '{}'); }
  catch { return {}; }
}
function persistSession(d) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(d)); } catch { /* privé/bloqué */ }
}

export const session = {
  data: loadSession(),
  set(patch) { Object.assign(session.data, patch); persistSession(session.data); store.notify(); },
  reset() { session.data = {}; persistSession(session.data); store.notify(); },
};

// session héritée (v1) : {unlocked, memberId} sans groupId — retrouver le groupe du membre
if (session.data.memberId && !session.data.groupId) {
  store.state.groups.forEach((g) => {
    if (g.members.some((m) => m.id === session.data.memberId)) session.data.groupId = g.id;
  });
  delete session.data.unlocked;
  if (!session.data.groupId) session.data.memberId = null;
  persistSession(session.data);
}

/* ---------- sélecteurs ---------- */

export function currentGroup() {
  if (!session.data.groupId) return null;
  return store.state.groups.find((g) => g.id === session.data.groupId) || null;
}
export function me() {
  const g = currentGroup();
  if (!g || !session.data.memberId) return null;
  return g.members.find((m) => m.id === session.data.memberId) || null;
}
export function currentVerre() {
  const g = currentGroup();
  if (!g || !session.data.verreId) return null;
  return g.verres.find((v) => v.id === session.data.verreId) || null;
}
export function memberById(g, id) {
  return g.members.find((m) => m.id === id) || null;
}
export function seatsLeft(g) {
  return Math.max(0, g.maxSeats - g.members.length);
}

/* ---------- crypto & divers ---------- */

export function rid() {
  const b = new Uint8Array(6);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export function sha256(str) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then((buf) =>
    [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  );
}

export function hexToRgba(hex, a) {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}

export function initials(name) {
  const parts = name.trim().split(/\s+/);
  return (parts[0].slice(0, 1) + (parts[1] ? parts[1].slice(0, 1) : parts[0].slice(1, 2) || '')).toUpperCase();
}

/* ---------- dates & heures ---------- */

export function todayStr() { return new Date().toISOString().slice(0, 10); }
export function isPast(d) { return d < todayStr(); }
export function fmtDateLong(d) {
  try { return new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); }
  catch { return d; }
}
export function fmtMonthShort(d) {
  try { return new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { month: 'short' }); }
  catch { return ''; }
}
export function fmtTime(iso) {
  try { return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  catch { return ''; }
}
export function slotMinutes(label) {
  const m = /^(\d{1,2})h(\d{2})?/.exec(label);
  if (!m) return 9999;
  return parseInt(m[1], 10) * 60 + (m[2] ? parseInt(m[2], 10) : 0);
}

/* ---------- dépouillement ---------- */

export function topSlotOf(v) {
  let best = null;
  v.slots.forEach((s) => {
    if (s.votes.length > 0 && (!best || s.votes.length > best.votes.length)) best = s;
  });
  return best;
}
export function placeCandidates(v, arrLabelById) {
  const out = [];
  Object.keys(v.zones || {}).forEach((zid) => {
    const votes = v.zones[zid] || [];
    const label = arrLabelById(zid);
    if (label && votes.length > 0) out.push({ label, count: votes.length });
  });
  (v.bars || []).forEach((b) => {
    if (b.votes.length > 0) out.push({ label: b.name, count: b.votes.length });
  });
  return out;
}
export function topPlaceOf(v, arrLabelById) {
  let best = null;
  placeCandidates(v, arrLabelById).forEach((c) => {
    if (!best || c.count > best.count) best = c;
  });
  return best;
}
