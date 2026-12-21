import { loadData, saveData } from './storage.js';
import { renderDashboard } from './dashboard.js';
import { renderTasks } from './tasks.js';
import { renderHabits } from './habits.js';
import { renderNotes } from './notes.js';
import { renderExpenses } from './expenses.js';
import { renderSettings } from './settings.js';

const routes = {
  dashboard: { title: 'Dashboard', render: renderDashboard },
  tasks: { title: 'Sarcini & Rutine', render: renderTasks },
  habits: { title: 'Obiceiuri', render: renderHabits },
  notes: { title: 'Notițe rapide', render: renderNotes },
  expenses: { title: 'Cheltuieli zilnice', render: renderExpenses },
  settings: { title: 'Setări & Date', render: renderSettings }
};

const viewContainer = document.getElementById('app-view');
const pageTitle = document.getElementById('page-title');
const pageDate = document.getElementById('page-date');
const toastEl = document.getElementById('toast');
const themeToggle = document.getElementById('theme-toggle');

let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

function updateDate() {
  const formatted = new Intl.DateTimeFormat('ro-RO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());
  pageDate.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function navigate(routeName) {
  const route = routes[routeName] || routes.dashboard;
  pageTitle.textContent = route.title;

  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === routeName);
  });

  viewContainer.style.animation = 'none';
  void viewContainer.offsetWidth;
  viewContainer.style.animation = '';
  route.render(viewContainer, { navigate, showToast, applyTheme });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Event listeners for navigation
document.querySelectorAll('[data-route]').forEach((btn) => {
  btn.addEventListener('click', () => navigate(btn.dataset.route));
});

themeToggle.addEventListener('click', () => {
  const data = loadData();
  const next = data.settings.theme === 'dark' ? 'light' : 'dark';
  data.settings.theme = next;
  saveData(data);
  applyTheme(next);
  showToast(next === 'dark' ? 'Mod întunecat activat.' : 'Mod luminos activat.');
});

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service Worker nu s-a putut înregistra:', err);
    });
  });
}

// Init app
const initialData = loadData();
applyTheme(initialData.settings.theme);
updateDate();
navigate('dashboard');
