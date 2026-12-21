import { storage } from '../core/storage.js';

export async function render(container) {
  const routines = storage.get('routines');
  const today = new Date().toISOString().slice(0, 10);

  container.innerHTML = `
    <div class="subnav">
      <a href="#lists">Liste</a>
      <a href="#routines" class="active">Rutine & Streak</a>
    </div>

    <div class="card">
      <h2>Rutine zilnice</h2>
      <form id="routine-form" class="form-inline">
        <input id="r-title" type="text" placeholder="Ex: 2L apă / Mișcare 20 min" required />
        <button class="primary-btn" type="submit">Adaugă</button>
      </form>
      <div class="stack">
        ${routines.length
          ? routines.map((r) => {
              const doneToday = r.lastDone === today;
              return `
                <div class="list-item">
                  <span><strong>${r.title}</strong> • <span class="badge ${doneToday ? 'ok' : ''}">${r.streak || 0} zile</span></span>
                  <div class="row">
                    <button class="${doneToday ? 'ghost-btn' : 'primary-btn'}" data-done="${r.id}">${doneToday ? 'Făcut azi' : 'Bifează'}</button>
                    <button class="danger-btn" data-del="${r.id}">✕</button>
                  </div>
                </div>`;
            }).join('')
          : '<div class="muted">Nicio rutină definită încă.</div>'}
      </div>
    </div>
  `;

  container.querySelector('#routine-form').addEventListener('submit', (e) => {
    e.preventDefault();
    routines.unshift({ id: crypto.randomUUID(), title: container.querySelector('#r-title').value.trim(), streak: 0, lastDone: null });
    storage.set('routines', routines);
    render(container);
  });

  container.querySelectorAll('[data-done]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = routines.find((x) => x.id === btn.dataset.done);
      if (!r || r.lastDone === today) return;
      r.streak = (r.streak || 0) + 1;
      r.lastDone = today;
      storage.set('routines', routines);
      render(container);
    });
  });

  container.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      storage.set('routines', routines.filter((x) => x.id !== btn.dataset.del));
      render(container);
    });
  });
}
