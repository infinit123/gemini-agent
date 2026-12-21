import { storage, daysUntil } from '../core/storage.js';

export async function render(container) {
  const items = storage.get('vaultItems')
    .map((i) => ({ ...i, left: daysUntil(i.expiresAt) }))
    .filter((i) => i.left !== null)
    .sort((a, b) => a.left - b.left);

  container.innerHTML = `
    <div class="subnav">
      <a href="#vault">Date rapide</a>
      <a href="#expirations" class="active">Expirări & Revizii</a>
      <a href="#backup">Backup JSON</a>
    </div>

    <div class="card">
      <h2>Calendar expirări</h2>
      <div class="stack">
        ${items.length
          ? items.map((i) => {
              const cls = i.left <= 7 ? 'danger' : i.left <= 30 ? 'warn' : 'ok';
              const label = i.left < 0 ? `Expirat (${Math.abs(i.left)}z)` : i.left === 0 ? 'Azi' : `${i.left} zile`;
              return `<div class="list-item"><span><strong>${i.title}</strong> — ${i.expiresAt}</span><span class="badge ${cls}">${label}</span></div>`;
            }).join('')
          : '<div class="muted">Adaugă o dată de expirare din meniul Seif.</div>'}
      </div>
    </div>
  `;
}
