import { loadData, saveData, generateId } from './storage.js';

let currentFilter = 'all';

export function renderTasks(container, { showToast }) {
  const data = loadData();
  const filtered = data.tasks.filter((t) => {
    if (currentFilter === 'active') return !t.done;
    if (currentFilter === 'done') return t.done;
    return true;
  });

  container.innerHTML = `
    <div class="card">
      <form id="task-form" class="form-row">
        <input class="input flex-1" id="task-title" type="text" placeholder="Ce ai de făcut azi?" required />
        <select class="select" id="task-priority">
          <option value="low">Prioritate: Scăzută</option>
          <option value="medium" selected>Prioritate: Medie</option>
          <option value="high">Prioritate: Ridicată</option>
        </select>
        <input class="input" id="task-due" type="date" />
        <button type="submit" class="btn btn-primary">Adaugă</button>
      </form>
    </div>

    <div class="card">
      <div class="filters">
        <button class="filter-btn ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">Toate (${data.tasks.length})</button>
        <button class="filter-btn ${currentFilter === 'active' ? 'active' : ''}" data-filter="active">Active (${data.tasks.filter(t => !t.done).length})</button>
        <button class="filter-btn ${currentFilter === 'done' ? 'active' : ''}" data-filter="done">Finalizate (${data.tasks.filter(t => t.done).length})</button>
      </div>

      <div class="item-list">
        ${filtered.length === 0
          ? '<div class="empty-state">Nicio sarcină în această categorie.</div>'
          : filtered.map((t) => `
            <div class="item-row">
              <div class="item-left">
                <input type="checkbox" data-toggle="${t.id}" ${t.done ? 'checked' : ''} style="width:18px;height:18px;cursor:pointer;" />
                <div>
                  <div class="item-text ${t.done ? 'done' : ''}">${escapeHtml(t.title)}</div>
                  ${t.due ? `<div class="item-meta">Termen: ${t.due}</div>` : ''}
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:0.5rem;">
                <span class="badge badge-${t.priority}">${t.priority === 'high' ? 'Ridicată' : t.priority === 'low' ? 'Scăzută' : 'Medie'}</span>
                <button class="btn btn-danger btn-sm" data-delete="${t.id}">Șterge</button>
              </div>
            </div>
          `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#task-title').value.trim();
    const priority = container.querySelector('#task-priority').value;
    const due = container.querySelector('#task-due').value;
    if (!title) return;
    const current = loadData();
    current.tasks.unshift({
      id: generateId(),
      title,
      priority,
      due,
      done: false,
      createdAt: new Date().toISOString()
    });
    saveData(current);
    showToast('Sarcină adăugată.');
    renderTasks(container, { showToast });
  });

  container.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      renderTasks(container, { showToast });
    });
  });

  container.querySelectorAll('[data-toggle]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const current = loadData();
      const item = current.tasks.find((t) => t.id === cb.dataset.toggle);
      if (item) item.done = cb.checked;
      saveData(current);
      renderTasks(container, { showToast });
    });
  });

  container.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = loadData();
      current.tasks = current.tasks.filter((t) => t.id !== btn.dataset.delete);
      saveData(current);
      showToast('Sarcină ștearsă.');
      renderTasks(container, { showToast });
    });
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
