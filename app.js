import { ROUTES, createRouter } from './core/router.js';
import { storage } from './core/storage.js';
import { parseQuickInput } from './core/parser.js';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

const initialSettings = storage.get('settings');
document.documentElement.dataset.theme = initialSettings.theme || 'dark';

const navDesktop = document.getElementById('nav-desktop');
const navMobile = document.getElementById('nav-mobile');

const setActiveNav = (id) => {
  document.querySelectorAll('[data-route]').forEach((el) => {
    el.classList.toggle('active', el.dataset.route === id);
  });
};

for (const r of ROUTES) {
  const a = document.createElement('a');
  a.href = `#${r.id}`;
  a.dataset.route = r.id;
  a.textContent = r.label;
  navDesktop.appendChild(a);

  if (r.mobile) {
    navMobile.appendChild(a.cloneNode(true));
  }
}

const router = createRouter({
  container: document.getElementById('view-container'),
  titleEl: document.getElementById('view-title'),
  onRouteChange: setActiveNav
});
router.start();

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  storage.set('settings', { ...storage.get('settings'), theme: next });
}

document.getElementById('btn-theme').addEventListener('click', toggleTheme);
document.getElementById('btn-theme-mobile').addEventListener('click', toggleTheme);

const modal = document.getElementById('quick-modal');
const input = document.getElementById('quick-input');
const preview = document.getElementById('quick-preview');

const openQuick = () => {
  input.value = '';
  preview.textContent = 'Scrie o sumă, o dată de expirare sau un task simplu.';
  modal.showModal();
  input.focus();
};

document.getElementById('fab-quick').addEventListener('click', openQuick);
document.getElementById('btn-quick-desktop').addEventListener('click', openQuick);
document.getElementById('btn-cmd').addEventListener('click', openQuick);

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openQuick();
  }
});

input.addEventListener('input', () => {
  const parsed = parseQuickInput(input.value);
  if (!parsed) {
    preview.textContent = 'Scrie o sumă, o dată de expirare sau un task simplu.';
    return;
  }
  if (parsed.kind === 'transaction') {
    preview.textContent = `${parsed.type === 'expense' ? 'Cheltuială' : 'Venit'}: ${parsed.amount} RON — ${parsed.label}`;
  } else if (parsed.kind === 'expiration') {
    preview.textContent = `Expirare: ${parsed.title} (${parsed.expiresAt})`;
  } else {
    preview.textContent = `Task în lista Cumpărături: ${parsed.title}`;
  }
});

document.getElementById('quick-save').addEventListener('click', () => {
  const parsed = parseQuickInput(input.value);
  if (!parsed) return;
  if (parsed.kind === 'transaction') {
    const tx = storage.get('transactions');
    tx.unshift({ id: crypto.randomUUID(), ...parsed, date: new Date().toISOString() });
    storage.set('transactions', tx);
  } else if (parsed.kind === 'expiration') {
    const vault = storage.get('vaultItems');
    vault.unshift({ id: crypto.randomUUID(), ...parsed });
    storage.set('vaultItems', vault);
  } else {
    const lists = storage.get('lists');
    lists[0].items.unshift({ id: crypto.randomUUID(), text: parsed.title, done: false });
    storage.set('lists', lists);
  }
  router.start();
});
