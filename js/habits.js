import { loadData, saveData, generateId, getTodayISO } from './storage.js';

export function renderHabits(container, { showToast }) {
  const data = loadData();
  const today = getTodayISO();

  container.innerHTML = `
    <div class="card">
      <form id="habit-form" class="form-row">
        <input class="input flex-1" id="habit-name" type="text" placeholder="Ex: Bea 2L apă, Citit 20 min, Sport..." required />
        <button type="submit" class="btn btn-primary">Adaugă obicei</button>
      </form>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Obiceiurile tale de azi (${today})</h2>
      </div>
      <div class="item-list">
        ${data.habits.length === 0
          ? '<div class="empty-state">Nu ai adăugat încă niciun obicei.</div>'
          : data.habits.map((h) => {
              const doneToday = h.completedDates?.includes(today);
              const streak = calculateStreak(h.completedDates || []);
              return `
                <div class="item-row">
                  <div class="item-left">
                    <button class="btn ${doneToday ? 'btn-primary' : 'btn-secondary'} btn-sm" data-toggle="${h.id}">
                      ${doneToday ? '✓ Făcut' : 'Bifează'}
                    </button>
                    <div>
                      <div class="item-text">${escapeHtml(h.name)}</div>
                      <div class="item-meta">Streak: 🔥 ${streak} ${streak === 1 ? 'zi' : 'zile'}</div>
                    </div>
                  </div>
                  <button class="btn btn-danger btn-sm" data-delete="${h.id}">Șterge</button>
                </div>
              `;
            }).join('')}
      </div>
    </div>
  `;

  container.querySelector('#habit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#habit-name').value.trim();
    if (!name) return;
    const current = loadData();
    current.habits.push({
      id: generateId(),
      name,
      completedDates: []
    });
    saveData(current);
    showToast('Obicei adăugat.');
    renderHabits(container, { showToast });
  });

  container.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = loadData();
      const habit = current.habits.find((h) => h.id === btn.dataset.toggle);
      if (!habit) return;
      habit.completedDates = habit.completedDates || [];
      if (habit.completedDates.includes(today)) {
        habit.completedDates = habit.completedDates.filter((d) => d !== today);
      } else {
        habit.completedDates.push(today);
      }
      saveData(current);
      renderHabits(container, { showToast });
    });
  });

  container.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = loadData();
      current.habits = current.habits.filter((h) => h.id !== btn.dataset.delete);
      saveData(current);
      showToast('Obicei șters.');
      renderHabits(container, { showToast });
    });
  });
}

function calculateStreak(dates) {
  if (!dates.length) return 0;
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  // Check today first; if not done today, allow counting from yesterday
  if (!set.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
