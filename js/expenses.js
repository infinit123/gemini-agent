import { loadData, saveData, generateId, getTodayISO } from './storage.js';

export function renderExpenses(container, { showToast }) {
  const data = loadData();
  const currentMonth = getTodayISO().slice(0, 7);

  const monthItems = data.expenses.filter((e) => (e.date || '').startsWith(currentMonth));
  const income = monthItems
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const expenses = monthItems
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const balance = income - expenses;

  container.innerHTML = `
    <div class="grid-4" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));">
      <div class="card stat-card">
        <span class="stat-label">Venituri (${currentMonth})</span>
        <span class="stat-value text-success">+${income.toFixed(2)} lei</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Cheltuieli (${currentMonth})</span>
        <span class="stat-value text-danger">-${expenses.toFixed(2)} lei</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Balanță lună</span>
        <span class="stat-value">${balance.toFixed(2)} lei</span>
      </div>
    </div>

    <div class="card">
      <form id="expense-form" class="form-row">
        <input class="input flex-1" id="exp-desc" type="text" placeholder="Descriere (ex: Cafea, Salariu, Facturi)" required />
        <input class="input" id="exp-amount" type="number" step="0.01" min="0.01" placeholder="Sumă (lei)" required style="width:130px;" />
        <select class="select" id="exp-type">
          <option value="expense">Cheltuială</option>
          <option value="income">Venit</option>
        </select>
        <select class="select" id="exp-category">
          <option value="Mâncare">Mâncare</option>
          <option value="Transport">Transport</option>
          <option value="Casă & Facturi">Casă & Facturi</option>
          <option value="Timp liber">Timp liber</option>
          <option value="Sănătate">Sănătate</option>
          <option value="Salariu">Salariu</option>
          <option value="Altele">Altele</option>
        </select>
        <button type="submit" class="btn btn-primary">Adaugă</button>
      </form>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Istoric tranzacții</h2>
      </div>
      <div class="item-list">
        ${data.expenses.length === 0
          ? '<div class="empty-state">Nu există tranzacții înregistrate.</div>'
          : data.expenses.map((e) => `
            <div class="item-row">
              <div class="item-left">
                <div>
                  <div class="item-text">${escapeHtml(e.desc)}</div>
                  <div class="item-meta">${escapeHtml(e.category)} • ${e.date}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:0.65rem;">
                <strong class="${e.type === 'income' ? 'text-success' : 'text-danger'}">
                  ${e.type === 'income' ? '+' : '-'}${Number(e.amount).toFixed(2)} lei
                </strong>
                <button class="btn btn-danger btn-sm" data-delete="${e.id}">Șterge</button>
              </div>
            </div>
          `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#expense-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const desc = container.querySelector('#exp-desc').value.trim();
    const amount = parseFloat(container.querySelector('#exp-amount').value);
    const type = container.querySelector('#exp-type').value;
    const category = container.querySelector('#exp-category').value;
    if (!desc || isNaN(amount) || amount <= 0) return;

    const current = loadData();
    current.expenses.unshift({
      id: generateId(),
      desc,
      amount,
      type,
      category,
      date: getTodayISO()
    });
    saveData(current);
    showToast('Tranzacție adăugată.');
    renderExpenses(container, { showToast });
  });

  container.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = loadData();
      current.expenses = current.expenses.filter((x) => x.id !== btn.dataset.delete);
      saveData(current);
      showToast('Tranzacție ștearsă.');
      renderExpenses(container, { showToast });
    });
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
