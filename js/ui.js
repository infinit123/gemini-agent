import { state } from './store.js';
import { iso, fmt, status, addInterval } from './utils.js';
export const escapeHTML = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const $ = s => document.querySelector(s);
export const SLOTS = { critical: 'Prioritate critică', routine: 'Rutină', self: 'Pentru tine' };
export const ENERGY = { 3: 'Energie maximă', 2: 'Normal', 1: 'Epuizat' };
const btn = (a, label, id = '', cls = '') => `<button type="button" data-a="${a}" data-id="${id}" class="${cls}">${label}</button>`;
const title = t => `<p class="title">${escapeHTML(t.title)}</p>`;
export const todays = () => state.tasks.filter(t => t.status === 'today' && t.date <= iso());

function focus() {
  const list = todays();
  return `<div class="row card" role="group" aria-label="Nivel de energie">${[3, 2, 1].map(n => `<button data-a="energy" data-id="${n}" class="grow" aria-pressed="${state.energy === n}">${ENERGY[n]}</button>`).join('')}</div>` +
    Object.entries(SLOTS).map(([slot, name]) => {
      const q = list.filter(t => t.slot === slot), t = q.find(x => x.need <= state.energy) || q[0];
      if (!t) return `<article class="card"><h3>${name}</h3><p class="title">Loc liber.</p>${btn('new', 'Adaugă sarcină', slot)}</article>`;
      return `<article class="card in ${t.need > state.energy ? 'dim' : ''}"><h3>${name}</h3>${title(t)}
        <small>${t.need > state.energy ? 'Cere mai multă energie decât ai acum. Poate aștepta.' : q.length > 1 ? `Încă ${q.length - 1} în așteptare` : ''}</small>
        <div class="row">${btn('done', '✓ Gata', t.id, 'primary')}${q.length > 1 ? btn('swap', 'Schimbă', t.id) : ''}${btn('later', 'Mai târziu', t.id)}</div></article>`;
    }).join('') + btn('calm', 'Sunt copleșit', '', 'grow card');
}
function inbox() {
  const of = s => state.tasks.filter(t => t.status === s);
  const fresh = of('inbox'), later = of('later');
  return (fresh.map(t => `<article class="card item" data-swipe="${t.id}">${title(t)}<div class="row">${btn('today', 'Azi', t.id, 'primary')}${btn('later', 'Mai târziu', t.id)}${btn('cycle', 'Ciclu', t.id)}</div></article>`).join('')
    || '<p class="card">Inbox gol. Scrie orice îți trece prin minte; alegi mai târziu.</p>') +
    `<details class="card"><summary>Mai târziu / Arhivă (${later.length})</summary>${later.map(t => `${title(t)}<div class="row">${btn('today', 'Azi', t.id)}${btn('del', 'Șterge', t.id)}</div>`).join('')}</details>`;
}
function ciclu() {
  const U = { d: 'zile', w: 'săptămâni', m: 'luni' };
  return btn('cycle', 'Adaugă rutină', '', 'primary card') + ([...state.cycles].sort((a, b) => a.next.localeCompare(b.next)).map(c => {
    const [cls, label] = status(c);
    return `<article class="card">${title(c)}<small class="${cls}">● ${label}</small><small>Scadent ${fmt(c.next)}, la fiecare ${c.every} ${U[c.unit]}</small><div class="row">${btn('solve', 'Marchează ca rezolvat', c.id, 'primary')}${btn('delc', 'Șterge', c.id)}</div></article>`;
  }).join('') || '<p class="card">Aici stau facturile, reviziile, abonamentele și cumpărăturile de bază.</p>');
}
function seara() {
  const done = state.tasks.filter(t => t.status === 'done' && t.date === iso()), left = todays();
  return `<article class="card"><h2>Azi ai închis ${done.length}</h2>${done.map(title).join('') || '<small>Și o zi liniștită contează.</small>'}</article>
    <article class="card"><h2>Rămase: ${left.length}</h2>${left.map(title).join('')}${left.length ? btn('tomorrow', `Mută pe mâine (${fmt(addInterval(iso(), 1, 'd'))})`, '', 'primary') : '<small>Totul e așezat.</small>'}</article>
    <article class="card"><label for="journal">Un rând despre azi</label><input id="journal" maxlength="160" value="${escapeHTML(state.journal[iso()] || '')}"><small>Se salvează automat.</small></article>`;
}
export function render(view) {
  document.documentElement.dataset.theme = state.theme;
  const dark = state.theme === 'dark' || (state.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name=theme-color]').content = dark ? '#10141f' : '#eef1f6';
  $('#title').textContent = { focus: 'Acum', inbox: 'Inbox', ciclu: 'Ciclu', seara: 'Închide ziua' }[view];
  for (const id of ['focus', 'inbox', 'ciclu', 'seara']) $('#' + id).hidden = id !== view;
  $(view === 'inbox' ? '#inboxList' : '#' + view).innerHTML = { focus, inbox, ciclu, seara }[view]();
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
let timer;
export function toast(msg) {
  $('#toast').innerHTML = `<span>${escapeHTML(msg)}</span>`;
  clearTimeout(timer); timer = setTimeout(() => $('#toast').textContent = '', 2600);
}
export function sheet(heading, body, ok, onOk) {
  const d = $('#sheet');
  d.innerHTML = `<form method="dialog"><h2>${heading}</h2>${body}${ok ? `<button class="primary" value="ok">${ok}</button>` : ''}<button value="no" formnovalidate>Închide</button></form>`;
  d.returnValue = '';
  d.onclose = () => { if (d.returnValue === 'ok') onOk(new FormData(d.querySelector('form'))); };
  d.showModal();
}
