const PREFIX = 'vaultly:v2:';

const DEFAULTS = {
  settings: { theme: 'dark', monthlyBudget: 3500, currency: 'RON' },
  transactions: [],
  subscriptions: [],
  vaultItems: [],
  lists: [{ id: 'shopping', name: 'Cumpărături', items: [] }],
  routines: []
};

export const storage = {
  get(key) {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return structuredClone(DEFAULTS[key] ?? null);
    try {
      return JSON.parse(raw);
    } catch {
      return structuredClone(DEFAULTS[key] ?? null);
    }
  },
  set(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  },
  clearAll() {
    Object.keys(DEFAULTS).forEach((k) => localStorage.removeItem(PREFIX + k));
  },
  exportAll() {
    const payload = { version: 2, exportedAt: new Date().toISOString(), data: {} };
    for (const key of Object.keys(DEFAULTS)) payload.data[key] = this.get(key);
    return JSON.stringify(payload, null, 2);
  },
  importAll(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed?.data || typeof parsed.data !== 'object') {
      throw new Error('Format JSON invalid.');
    }
    for (const key of Object.keys(DEFAULTS)) {
      if (key in parsed.data) this.set(key, parsed.data[key]);
    }
  },
  usageBytes() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(PREFIX)) {
        total += (k.length + (localStorage.getItem(k)?.length || 0)) * 2;
      }
    }
    return total;
  }
};

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  let d;
  if (/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$/.test(dateStr)) {
    const [dd, mm, yy] = dateStr.split(/[./-]/).map(Number);
    const fullYear = yy < 100 ? 2000 + yy : yy;
    d = new Date(fullYear, mm - 1, dd);
  } else {
    d = new Date(dateStr);
  }
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - now) / 86400000);
}
