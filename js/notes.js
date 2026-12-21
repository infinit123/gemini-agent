import { loadData, saveData, generateId } from './storage.js';

let searchQuery = '';

export function renderNotes(container, { showToast }) {
  const data = loadData();
  const q = searchQuery.toLowerCase();
  const sorted = [...data.notes]
    .filter((n) =>
      n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  container.innerHTML = `
    <div class="card">
      <form id="note-form" style="display:flex;flex-direction:column;gap:0.65rem;">
        <input class="input" id="note-title" type="text" placeholder="Titlu notiță (opțional)" />
        <textarea class="textarea" id="note-content" placeholder="Scrie idei, liste de cumpărături, detalii..." required></textarea>
        <div style="display:flex;justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">Adaugă notiță</button>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Notițele tale</h2>
        <input class="input" id="note-search" type="search" placeholder="Caută..." value="${escapeHtml(searchQuery)}" style="max-width:220px;" />
      </div>

      ${sorted.length === 0
        ? '<div class="empty-state">Nicio notiță găsită.</div>'
        : `<div class="notes-grid">
            ${sorted.map((n) => `
              <div class="note-card ${n.pinned ? 'pinned' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                  <strong>${escapeHtml(n.title || 'Notiță')}</strong>
                  <span style="font-size:0.85rem;">${n.pinned ? '📌' : ''}</span>
                </div>
                <div class="note-content">${escapeHtml(n.content)}</div>
                <div style="display:flex;gap:0.4rem;margin-top:0.5rem;">
                  <button class="btn btn-secondary btn-sm" data-pin="${n.id}">${n.pinned ? 'Anulează pin' : 'Fixează'}</button>
                  <button class="btn btn-danger btn-sm" data-delete="${n.id}">Șterge</button>
                </div>
              </div>
            `).join('')}
          </div>`}
    </div>
  `;

  container.querySelector('#note-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#note-title').value.trim();
    const content = container.querySelector('#note-content').value.trim();
    if (!content) return;
    const current = loadData();
    current.notes.unshift({
      id: generateId(),
      title: title || 'Notiță',
      content,
      pinned: false,
      createdAt: new Date().toISOString()
    });
    saveData(current);
    showToast('Notiță salvată.');
    renderNotes(container, { showToast });
  });

  const searchInput = container.querySelector('#note-search');
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderNotes(container, { showToast });
    const next = container.querySelector('#note-search');
    if (next) {
      next.focus();
      next.setSelectionRange(next.value.length, next.value.length);
    }
  });

  container.querySelectorAll('[data-pin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = loadData();
      const note = current.notes.find((n) => n.id === btn.dataset.pin);
      if (note) note.pinned = !note.pinned;
      saveData(current);
      renderNotes(container, { showToast });
    });
  });

  container.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = loadData();
      current.notes = current.notes.filter((n) => n.id !== btn.dataset.delete);
      saveData(current);
      showToast('Notiță ștearsă.');
      renderNotes(container, { showToast });
    });
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
