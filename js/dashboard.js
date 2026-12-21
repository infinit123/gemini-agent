import { loadData, saveData, getTodayISO, generateId } from './storage.js';

export function renderDashboard(container, { navigate, showToast }) {
  const data = loadData();
  const today = getTodayISO();

  const activeTasks = data.tasks.filter((t) => !t.done);
  const habitsDoneToday = data.habits.filter((h) => h.completedDates?.includes(today)).length;
  const spentToday = data.expenses
    .filter((e) => e.date === today && e.type === 'expense')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  container.innerHTML = `
    <div class="grid-4">
      <div class="card stat-card">
        <span class="stat-label">Sarcini active</span>
        <span class="stat-value">${activeTasks.length}</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Obiceiuri azi</span>
        <span class="stat-value">${habitsDoneToday} / ${data.habits.length}</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Notițe salvate</span>
        <span class="stat-value">${data.notes.length}</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Cheltuit azi</span>
        <span class="stat-value text-danger">${spentToday.toFixed(2)} lei</span>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Sarcini prioritare</h2>
          <button class="btn btn-secondary btn-sm" data-goto="tasks">Vezi toate</button>
        </div>
        <div class="item-list">
          ${activeTasks.length === 0
            ? '<div class="empty-state">Nu ai sarcini active. O zi liberă!</div>'
            : activeTasks.slice(0, 4).map((t) => `
              <div class="item-row">
                <div class="item-left">
                  <span class="item-text">${escapeHtml(t.title)}</span>
                </div>
                <span class="badge badge-${t.priority}">${priorityLabel(t.priority)}</span>
              </div>
            `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Notiță rapidă</h2>
          <button class="btn btn-secondary btn-sm" data-goto="notes">Notițe</button>
        </div>
        <form id="quick-note-form" style="display:flex;flex-direction:column;gap:0.65rem;">
          <textarea class="textarea" id="quick-note-text" placeholder="Scrie rapid o idee sau ceva de cumpărat..."></textarea>
          <button type="submit" class="btn btn-primary">Salvează notița</button>
        </form>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.goto));
  });

  const form = container.querySelector('#quick-note-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = container.querySelector('#quick-note-text').value.trim();
    if (!text) return;
    const current = loadData();
    current.notes.unshift({
      id: generateId(),
      title: 'Notiță rapidă',
      content: text,
      pinned: false,
      createdAt: new Date().toISOString()
    });
    saveData(current);
    showToast('Notiță salvată!');
    renderDashboard(container, { navigate, showToast });
  });
}

function priorityLabel(p) {
  if (p === 'high') return 'Ridicată';
  if (p === 'low') return 'Scăzută';
  return 'Medie';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
