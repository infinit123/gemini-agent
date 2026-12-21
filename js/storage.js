const STORAGE_KEY = 'dailyhub_data_v1';

const DEFAULT_DATA = {
  tasks: [],
  habits: [],
  notes: [],
  expenses: [],
  settings: {
    theme: 'light'
  }
};

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      settings: {
        theme: parsed.settings?.theme || 'light'
      }
    };
  } catch (err) {
    console.error('Eroare la citirea localStorage:', err);
    return structuredClone(DEFAULT_DATA);
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Eroare la salvarea în localStorage:', err);
  }
}

export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function exportJSON() {
  const data = loadData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dailyhub-backup-${getTodayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const normalized = {
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
          habits: Array.isArray(parsed.habits) ? parsed.habits : [],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          settings: { theme: parsed.settings?.theme || 'light' }
        };
        saveData(normalized);
        resolve(normalized);
      } catch (e) {
        reject(new Error('Fișier JSON invalid.'));
      }
    };
    reader.onerror = () => reject(new Error('Nu s-a putut citi fișierul.'));
    reader.readAsText(file);
  });
}

export function resetAllData() {
  const fresh = structuredClone(DEFAULT_DATA);
  saveData(fresh);
  return fresh;
}
