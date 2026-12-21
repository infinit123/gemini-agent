import { storage } from '../core/storage.js';

export async function render(container) {
  const settings = storage.get('settings');
  const tx = storage.get('transactions');
  const subs = storage.get('subscriptions');

  container.innerHTML = `
    <div class="grid">
      <div class="card">
        <h2>Buget lunar</h2>
        <form id="budget-form" class="form-inline">
          <input id="monthly-budget" type="number" step="1" value="${settings.monthlyBudget}" />
          <button class="primary-btn" type="submit">Salvează</button>
        </form>
      </div>
      <div class="card">
        <h2>Adaugă tranzacție</h2>
        <form id="tx-form" class="form-inline">
          <input id="tx-label" type="text" placeholder="Ex: Cafea" required />
          <input id="tx-amount" type="number" step="0.01" placeholder="Sumă" required />
          <select id="tx-type">
            <option value="expense">Cheltuială</option>
            <option value="income">Venit</option>
          </select>
          <button class="primary-btn" type="submit">+</button>
        </form>
      </div>
    </div>

    <div class="card" style="margin-top:14px;">
      <h2>Abonamente recurente</h2>
      <form id="sub-form" class="form-inline">
        <input id="sub-name" type="text" placeholder="Ex: Netflix" required />
        <input id="sub-amount" type="number" step="0.01" placeholder="Sumă/lună" required />
        <button class="ghost-btn" type="submit">Adaugă</button>
      </form>
      <div class="stack">
        ${subs.length
          ? subs.map((s) => `<div class="list-item"><span>${s.name} — <strong>${s.amount} ${settings.currency}</strong></span><button class="danger-btn" data-del-sub="${s.id}">Șterge</button></div>`).join('')
          : '<div class="muted">Niciun abonament adăugat.</div>'}
      </div>
    </div>

    <div class="card" style="margin-top:14px;">
      <h2>Istoric tranzacții</h2>
      <div class="stack">
        ${tx.length
          ? tx.map((t) => `<div class="list-item"><span>${t.label}</span><div class="row"><strong style="color:${t.type === 'expense' ? 'var(--danger)' : 'var(--ok)'}">${t.type === 'expense' ? '-' : '+'}${t.amount} ${settings.currency}</strong><button class="danger-btn" data-del-tx="${t.id}">✕</button></div></div>`).join('')
          : '<div class="muted">Nicio tranzacție încă.</div>'}
      </div>
    </div>
  `;

  container.querySelector('#budget-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = Number(container.querySelector('#monthly-budget').value) || 0;
    storage.set('settings', { ...storage.get('settings'), monthlyBudget: val });
    render(container);
  });

  container.querySelector('#tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const label = container.querySelector('#tx-label').value.trim();
    const amount = Math.abs(Number(container.querySelector('#tx-amount').value));
    const type = container.querySelector('#tx-type').value;
    if (!label || !amount) return;
    tx.unshift({ id: crypto.randomUUID(), label, amount, type, date: new Date().toISOString() });
    storage.set('transactions', tx);
    render(container);
  });

  container.querySelector('#sub-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#sub-name').value.trim();
    const amount = Math.abs(Number(container.querySelector('#sub-amount').value));
    if (!name || !amount) return;
    subs.unshift({ id: crypto.randomUUID(), name, amount });
    storage.set('subscriptions', subs);
    render(container);
  });

  container.querySelectorAll('[data-del-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      storage.set('transactions', tx.filter((t) => t.id !== btn.dataset.delTx));
      render(container);
    });
  });

  container.querySelectorAll('[data-del-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      storage.set('subscriptions', subs.filter((s) => s.id !== btn.dataset.delSub));
      render(container);
    });
  });
}
