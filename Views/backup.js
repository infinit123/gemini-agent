import { storage } from '../core/storage.js';

export async function render(container) {
  const kb = (storage.usageBytes() / 1024).toFixed(2);

  container.innerHTML = `
    <div class="subnav">
      <a href="#vault">Date rapide</a>
      <a href="#expirations">Expirări & Revizii</a>
      <a href="#backup" class="active">Backup JSON</a>
    </div>

    <div class="grid">
      <div class="card">
        <h2>Spațiu ocupat local</h2>
        <div class="stat">${kb} KB</div>
        <span class="muted">Toate datele sunt stocate strict în localStorage pe acest dispozitiv.</span>
      </div>
      <div class="card">
        <h2>Export / Import</h2>
        <div class="stack">
          <button id="btn-export" class="primary-btn" type="button">Descarcă backup JSON</button>
          <label class="ghost-btn" style="text-align:center;cursor:pointer;">
            Importă fișier JSON
            <input id="file-import" type="file" accept="application/json" hidden />
          </label>
          <button id="btn-wipe" class="danger-btn" type="button">Șterge toate datele locale</button>
        </div>
        <div id="backup-status" class="muted"></div>
      </div>
    </div>
  `;

  const status = container.querySelector('#backup-status');

  container.querySelector('#btn-export').addEventListener('click', () => {
    const blob = new Blob([storage.exportAll()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vaultly-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    status.textContent = 'Backup descărcat.';
  });

  container.querySelector('#file-import').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      storage.importAll(await file.text());
      status.textContent = 'Import reușit! Reîncarcă pagina sau schimbă meniul.';
      setTimeout(() => render(container), 400);
    } catch (err) {
      status.textContent = `Eroare: ${err.message}`;
    }
  });

  container.querySelector('#btn-wipe').addEventListener('click', () => {
    if (!confirm('Sigur vrei să ștergi toate datele Vaultly de pe acest dispozitiv?')) return;
    storage.clearAll();
    render(container);
  });
}
