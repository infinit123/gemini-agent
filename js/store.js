import { uid, iso, isDate } from './utils.js';
const KEY = 'klara.state', VERSION = 1;
// Migrări viitoare: MIGRATIONS[1] = s => ({ ...s, v: 2 })
const MIGRATIONS = { 0: s => ({ ...s, v: 1 }) };
const str = (v, max = 200) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const one = (v, list, d) => list.includes(v) ? v : d;
const safeId = v => /^[\w-]{1,64}$/.test(v) ? v : uid();
const arr = v => Array.isArray(v) ? v.filter(x => x && str(x.title)) : [];

export function sanitize(raw) {
  let s = { ...raw, v: raw?.v ?? 0 };
  while (s.v < VERSION) s = MIGRATIONS[s.v](s);
  return {
    v: VERSION,
    tasks: arr(s.tasks).map(t => ({
      id: safeId(t.id), title: str(t.title),
      slot: one(t.slot, ['critical', 'routine', 'self'], 'routine'),
      need: one(t.need, [1, 2, 3], 2),
      status: one(t.status, ['inbox', 'today', 'later', 'done'], 'inbox'),
      date: isDate(t.date) ? t.date : iso(),
    })),
    cycles: arr(s.cycles).map(c => ({
      id: safeId(c.id), title: str(c.title),
      every: Math.min(365, Math.max(1, Math.trunc(c.every) || 1)),
      unit: one(c.unit, ['d', 'w', 'm'], 'm'),
      next: isDate(c.next) ? c.next : iso(),
    })),
    journal: Object.fromEntries(Object.entries(s.journal ?? {}).filter(([k, v]) => isDate(k) && str(v))),
    theme: one(s.theme, ['auto', 'light', 'dark'], 'auto'),
    energy: one(s.energy, [1, 2, 3], 2),
  };
}
const seed = () => sanitize({ v: VERSION, tasks: [
  { title: 'Bea un pahar cu apă', slot: 'self', need: 1, status: 'today' },
  { title: 'Scrie în Inbox un lucru care te preocupă', slot: 'critical', need: 1, status: 'today' },
] });
export let loadError = '';
function load() {
  let text = null;
  try {
    text = localStorage.getItem(KEY);
    if (text) {
      const data = JSON.parse(text);
      if (data.v > VERSION) throw new Error('newer');
      return sanitize(data);
    }
  } catch {
    loadError = 'Datele nu au putut fi citite.';
    try { if (text) localStorage.setItem(KEY + '.recovery', text); } catch {}
  }
  return seed();
}
export let state = load();
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}
export function replace(next) { state = next ? sanitize(next) : seed(); return save(); }
