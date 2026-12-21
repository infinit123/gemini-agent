export const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
const pad = n => String(n).padStart(2, '0');
export const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(parse(s)) === s;
export const fmt = s => new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short', year: 'numeric' }).format(parse(s));
export const daysUntil = s => Math.round((parse(s) - parse(iso())) / 864e5);
export function addInterval(s, n, unit) {
  const d = parse(s);
  if (unit !== 'm') d.setDate(d.getDate() + n * (unit === 'w' ? 7 : 1));
  else {
    const day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  }
  return iso(d);
}
export function status(c) {
  const left = daysUntil(c.next), span = c.every * { d: 1, w: 7, m: 30 }[c.unit];
  if (left <= 0) return ['urgent', 'Urgent'];
  return left <= Math.min(7, Math.ceil(span / 3)) ? ['soon', 'În curând'] : ['OK', 'OK'];
}
export function exportBackup(state) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'klara', state }, null, 2)], { type: 'application/json' }));
  a.download = `klara-backup-${iso()}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export async function readBackup(file) {
  if (file.size > 2e6) throw new Error('Fișier prea mare.');
  const data = JSON.parse(await file.text());
  if (data?.app !== 'klara' || !Array.isArray(data.state?.tasks) || !Array.isArray(data.state?.cycles)) throw new Error('Nu este un backup Klara.');
  if (data.state.v > 1) throw new Error('Backup dintr-o versiune mai nouă.');
  return data.state;
}
