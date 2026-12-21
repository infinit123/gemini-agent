import { storage } from '../core/storage.js';

export async function render(container) {
  const items = storage.get('vaultItems');

  container.innerHTML = `
    <div class="subnav">
      <a href="#vault" class="active">Date rapide</a>
      <a href="#expirations">Expirări & Revizii</a>
      <a href="#backup">Backup JSON</a>
    </div>

    <div class="card">
      <h2>Adaugă în seif</h2>
      <form id="vault-form" class="form-inline">
        <input id="v-title" type="text" placeholder="Ex: IBAN Banca / ITP" required />
        <input id="v-value" type="text" placeholder="Valoare (IBAN, CNP, serie)" />
        <input id="v-exp" type="date" />
        <button class="primary-btn" type="submit">Salvează</button>
      </form>
    </div>

    <div class="card" style="margin-top:14px;">
      <h2>Elemente salvate</h2>
      <div class="stack">
        ${items.length
          ? items.map((i) => `
            <div class="list-item">
              <div>
                <strong>${i.title}</strong>
                <div class="muted">${i.value || ''}${i.expiresAt ? ` • Exp: ${i.expiresAt}` : ''}</div>
              </div>
              <div class="row">
                ${i.value ? `<button class="ghost-btn" data-copy="${i.value.replace(/"/g, '&quot;')}">Copiază</button>` : ''}
                <button class="danger-btn" data-del="${i.id}">✕</button>
              </div>
            </div>`).join('')
          : '<div class="muted">Seiful este gol.</div>'}
      </div>
    </div>
  `;

  container.querySelector('#vault-form').addEventListener('submit', (e) => {
    e.preventDefault();
    items.unshift({
      id: crypto.randomUUID(),
      title: container.querySelector('#v-title').value.trim(),
      value: container.querySelector('#v-value').value.trim(),
      expiresAt: container.querySelector('#v-exp').value
    });
    storage.set('vaultItems', items);
    render(container);
  });

  container.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'Copiat!';
      setTimeout(() => (btn.textContent = 'Copiază'), 1200);
    });
  });

  container.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      storage.set('vaultItems', items.filter((i) => i.id !== btn.dataset.del));
      render(container);
    });
  });
}
