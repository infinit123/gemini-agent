import { storage, daysUntil } from '../core/storage.js';

export async function render(container) {
  const settings = storage.get('settings');
  const tx = storage.get('transactions');
  const vault = storage.get('vaultItems');
  const lists = storage.get('lists');

  const spent = tx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = tx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const remaining = settings.monthlyBudget + income - spent;
  const daysLeft = Math.max(1, new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() - new Date().getDate() + 1);
  const dailySafe = Math.max(0, remaining / daysLeft);

  const upcoming = vault
    .map((v) => ({ ...v, left: daysUntil(v.expiresAt) }))
    .filter((v) => v.left !== null)
    .sort((a, b) => a.left - b.left)
    .slice(0, 3);

  const openTasks = lists.reduce((s, l) => s + l.items.filter((i) => !i.done).length, 0);

  container.innerHTML = `
    <div class="grid">
      <div class="card">
        <span class="muted">Buget zilnic sigur</span>
        <div class="stat">${dailySafe.toFixed(0)} ${settings.currency}</div>
        <span class="muted">Rămas: ${remaining.toFixed(0)} ${settings.currency} (${daysLeft} zile)</span>
      </div>
      <div class="card">
        <span class="muted">Cheltuit / Încasat</span>
        <div class="stat">${spent.toFixed(0)} / ${income.toFixed(0)}</div>
        <span class="muted">${tx.length} tranzacții înregistrate</span>
      </div>
      <div class="card">
        <span class="muted">Task-uri / Cumpărături</span>
        <div class="stat">${openTasks}</div>
        <a href="#lists" class="muted">Deschide listele →</a>
      </div>
    </div>

    <div class="card" style="margin-top: 14px;">
      <div class="row">
        <h2>Expirări apropiate</h2>
        <a href="#expirations" class="muted">Vezi toate →</a>
      </div>
      <div class="stack">
        ${upcoming.length
          ? upcoming.map((u) => {
              const cls = u.left <= 7 ? 'danger' : u.left <= 30 ? 'warn' : 'ok';
              return `<div class="list-item"><span>${u.title} (${u.expiresAt})</span><span class="badge ${cls}">${u.left < 0 ? 'Expirat' : `${u.left} zile`}</span></div>`;
            }).join('')
          : '<div class="muted">Nu ai date de expirare adăugate.</div>'}
      </div>
    </div>
  `;
}
