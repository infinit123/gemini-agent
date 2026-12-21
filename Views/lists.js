import { storage } from '../core/storage.js';

export async function render(container) {
  const lists = storage.get('lists');
  const current = lists[0];

  container.innerHTML = `
    <div class="subnav">
      <a href="#lists" class="active">Liste</a>
      <a href="#routines">Rutine & Streak</a>
    </div>

    <div class="card">
      <div class="row">
        <h2>${current.name}</h2>
        <button id="btn-reset-list" class="ghost-btn" type="button">Resetează bifate</button>
      </div>
      <form id="list-form" class="form-inline">
        <input id="item-text" type="text" placeholder="Ex: Pâine, lapte, baterie..." required />
        <button class="primary-btn" type="submit">Adaugă</button>
      </form>
      <div class="stack">
        ${current.items.length
          ? current.items.map((it) => `
            <div class="list-item ${it.done ? 'done' : ''}">
              <span data-toggle="${it.id}" style="cursor:pointer;flex:1;">${it.done ? '☑' : '☐'} ${it.text}</span>
              <button class="danger-btn" data-del="${it.id}">✕</button>
            </div>`).join('')
          : '<div class="muted">Lista este goală.</div>'}
      </div>
    </div>
  `;

  container.querySelector('#list-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = container.querySelector('#item-text').value.trim();
    if (!text) return;
    current.items.unshift({ id: crypto.randomUUID(), text, done: false });
    storage.set('lists', lists);
    render(container);
  });

  container.querySelector('#btn-reset-list').addEventListener('click', () => {
    current.items.forEach((i) => (i.done = false));
    storage.set('lists', lists);
    render(container);
  });

  container.querySelectorAll('[data-toggle]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = current.items.find((i) => i.id === el.dataset.toggle);
      if (target) target.done = !target.done;
      storage.set('lists', lists);
      render(container);
    });
  });

  container.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      current.items = current.items.filter((i) => i.id !== btn.dataset.del);
      storage.set('lists', lists);
      render(container);
    });
  });
}
