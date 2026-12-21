export const ROUTES = [
  { id: 'dashboard', label: 'Dashboard', mobile: true, load: () => import('../views/dashboard.js') },
  { id: 'budget', label: 'Buget', mobile: true, load: () => import('../views/budget.js') },
  { id: 'vault', label: 'Seif', mobile: true, load: () => import('../views/vault.js') },
  { id: 'expirations', label: 'Expirări', mobile: false, load: () => import('../views/vault-expirations.js') },
  { id: 'lists', label: 'Liste', mobile: true, load: () => import('../views/lists.js') },
  { id: 'routines', label: 'Rutine', mobile: false, load: () => import('../views/routines.js') },
  { id: 'backup', label: 'Backup', mobile: false, load: () => import('../views/backup.js') }
];

export function createRouter({ container, titleEl, onRouteChange }) {
  async function render() {
    const hash = (location.hash || '#dashboard').replace('#', '');
    const route = ROUTES.find((r) => r.id === hash) || ROUTES[0];
    titleEl.textContent = route.label;
    const mod = await route.load();
    container.innerHTML = '';
    await mod.render(container);
    onRouteChange?.(route.id);
  }

  window.addEventListener('hashchange', render);
  return { start: render, navigate: (id) => { location.hash = `#${id}`; } };
}
