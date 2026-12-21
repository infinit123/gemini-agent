import { loadData, saveData, exportJSON, importJSON, resetAllData } from './storage.js';

export function renderSettings(container, { applyTheme, showToast }) {
  const data = loadData();
  const isDark = data.settings.theme === 'dark';

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Aspect</h2>
      </div>
      <div class="item-row">
        <div>
          <strong>Temă interfață</strong>
          <div class="item-meta">Alege între modul luminos și cel întunecat.</div>
        </div>
        <button class="btn btn-secondary" id="settings-theme-btn">
          ${isDark ? '☀️ Mod Luminos' : '🌙 Mod Întunecat'}
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Backup & Sincronizare manuală (JSON)</h2>
      </div>
      <p class="item-meta" style="margin-bottom:1rem;">
        Deoarece datele sunt salvate exclusiv în <strong>localStorage</strong>, poți exporta un fișier JSON
        pentru backup sau pentru a-ți muta datele între telefon și laptop.
      </p>
      <div class="form-row">
        <button class="btn btn-primary" id="export-btn">⬇️ Exportă JSON</button>
        <label class="btn btn-secondary" style="cursor:pointer;">
          ⬆️ Importă JSON
          <input type="file" id="import-input" accept="application/json" hidden />
        </label>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Zonă de resetare</h2>
      </div>
      <div class="item-row">
        <div>
          <strong>Șterge toate datele locale</strong>
          <div class="item-meta">Această acțiune nu poate fi anulată. Fă un export înainte.</div>
        </div>
        <button class="btn btn-danger" id="reset-btn">Resetează tot</button>
      </div>
    </div>
  `;

  container.querySelector('#settings-theme-btn').addEventListener('click', () => {
    const current = loadData();
    const nextTheme = current.settings.theme === 'dark' ? 'light' : 'dark';
    current.settings.theme = nextTheme;
    saveData(current);
    applyTheme(nextTheme);
    renderSettings(container, { applyTheme, showToast });
  });

  container.querySelector('#export-btn').addEventListener('click', () => {
    exportJSON();
    showToast('Backup JSON descărcat.');
  });

  container.querySelector('#import-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const updated = await importJSON(file);
      applyTheme(updated.settings.theme);
      showToast('Date importate cu succes!');
      renderSettings(container, { applyTheme, showToast });
    } catch (err) {
      showToast(err.message || 'Eroare la import.');
    }
  });

  container.querySelector('#reset-btn').addEventListener('click', () => {
    if (confirm('Sigur vrei să ștergi toate sarcinile, obiceiurile, notițele și cheltuielile?')) {
      resetAllData();
      applyTheme('light');
      showToast('Toate datele au fost șterse.');
      renderSettings(container, { applyTheme, showToast });
    }
  });
}
