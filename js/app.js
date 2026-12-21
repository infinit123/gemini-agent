import { state, save, replace, sanitize, loadError } from './store.js';
import { uid, iso, addInterval, exportBackup, readBackup } from './utils.js';
import { render, toast, sheet, todays, escapeHTML, SLOTS, ENERGY } from './ui.js';
const $ = s => document.querySelector(s);
const VIEWS = ['focus', 'inbox', 'ciclu', 'seara'];
const view = () => VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'focus';
const draw = () => render(view());
function commit(msg) {
  if (!save()) toast('Nu am putut salva. Exportă un backup.');
  else if (msg) toast(msg);
  draw();
}
const options = (o, sel) => Object.entries(o).map(([v, l]) => `<option value="${v}" ${v == sel ? 'selected' : ''}>${l}</option>`).join('');

function plan(task, slot = 'routine') {
  sheet('Pentru azi', `${task ? '' : '<input name="title" placeholder="Ce ai de făcut?" required pattern=".*\\S.*" maxlength="200">'}
    <label>Loc<select name="slot">${options(SLOTS, task?.slot || slot)}</select></label>
    <label>Energie necesară<select name="need">${options({ 1: 'Mică', 2: 'Medie', 3: 'Mare' }, task?.need || 2)}</select></label>`, 'Pune în Focus', f => {
    if (!task) state.tasks.push(task = { id: uid(), title: f.get('title').trim() });
    Object.assign(task, { slot: f.get('slot'), need: Number(f.get('need')), status: 'today', date: iso() });
    commit('Pus pe azi');
  });
}
function cycleForm(task) {
  sheet('Rutină nouă', `<input name="title" placeholder="Nume" required pattern=".*\\S.*" maxlength="200" value="${escapeHTML(task?.title || '')}">
    <label>La fiecare<input name="every" type="number" min="1" max="365" value="1" required inputmode="numeric"></label>
    <select name="unit" aria-label="Unitate">${options({ d: 'zile', w: 'săptămâni', m: 'luni' }, 'm')}</select>
    <label>Prima scadență<input name="next" type="date" value="${iso()}" required></label>`, 'Salvează rutina', f => {
    state.cycles.push({ id: uid(), title: f.get('title').trim(), every: Number(f.get('every')), unit: f.get('unit'), next: f.get('next') });
    if (task) state.tasks = state.tasks.filter(t => t !== task);
    commit('Rutină salvată');
  });
}
const confirmSheet = (q, ok, fn) => sheet(q, '', ok, fn);
function settings() {
  sheet('Setări', `<div class="row">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button type="button" class="grow" data-a="theme" data-id="${v}" aria-pressed="${state.theme === v}">${l}</button>`).join('')}</div>
    <button type="button" data-a="export">Exportă backup .json</button>
    <label class="btn">Importă backup<input type="file" id="import" accept=".json,application/json"></label>
    <button type="button" data-a="reset">Resetează tot</button>
    <small>Datele rămân doar pe acest dispozitiv. Klara nu trimite notificări în fundal.</small>`);
}
const MICRO = ['Bea câteva guri de apă.', 'Pune la loc un singur obiect.', 'Deschide fereastra și privește departe 2 minute.', 'Ridică-te și întinde umerii.', 'Spală o cană.', 'Scrie pe hârtie ce te apasă, într-un rând.'];
let micro = 0, beat;
function calm(on) {
  clearInterval(beat);
  $('#calm').hidden = !on; $('#app').inert = on;
  if (!on) return;
  $('#micro').textContent = MICRO[micro];
  let step = 0;
  const phases = ['Inspiră', 'Ține', 'Expiră', 'Ține'];
  let sec = 4;
  const tick = () => {
    $('#phase').textContent = `${phases[step]} ${sec}`;
    if (step === 0) $('.breath').classList.add('big');
    if (step === 2) $('.breath').classList.remove('big');
    if (--sec === 0) { sec = 4; step = (step + 1) % 4; }
  };
  $('.breath').classList.remove('big');
  requestAnimationFrame(() => requestAnimationFrame(tick));
  beat = setInterval(tick, 1000);
  $('[data-a=exit]').focus();
}
const actions = {
  settings, calm: () => calm(true), exit: () => calm(false),
  micro: () => { micro = (micro + 1) % MICRO.length; $('#micro').textContent = MICRO[micro]; },
  energy: id => { state.energy = Number(id); commit(); },
  new: slot => plan(null, slot),
  today: (id, t) => plan(t),
  later: (id, t) => { t.status = 'later'; commit('Poate aștepta'); },
  done: (id, t) => { t.status = 'done'; t.date = iso(); commit('Gata. Un lucru mai puțin.'); },
  swap: (id, t) => { state.tasks.push(...state.tasks.splice(state.tasks.indexOf(t), 1)); commit(); },
  del: (id, t) => confirmSheet('Ștergi definitiv?', 'Șterge', () => { state.tasks = state.tasks.filter(x => x !== t); commit('Șters'); }),
  cycle: (id, t) => cycleForm(t),
  solve: id => { const c = state.cycles.find(x => x.id === id); c.next = addInterval(iso(), c.every, c.unit); commit('Rezolvat. Am calculat următoarea dată.'); },
  delc: id => confirmSheet('Ștergi rutina?', 'Șterge', () => { state.cycles = state.cycles.filter(c => c.id !== id); commit('Șters'); }),
  tomorrow: () => { const d = addInterval(iso(), 1, 'd'); todays().forEach(t => t.date = d); commit('Mutate pe mâine. Odihnă plăcută.'); },
  theme: id => { state.theme = id; commit(); $('#sheet').close(); settings(); },
  export: () => exportBackup(state),
  reset: () => { $('#sheet').close(); setTimeout(() => confirmSheet('Ștergi toate datele? Nu se poate anula.', 'Da, resetează', () => { replace(null); draw(); toast('Resetat'); })); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) actions[b.dataset.a](b.dataset.id, state.tasks.find(t => t.id === b.dataset.id));
});
$('#capture').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('#dump').value.trim();
  if (!text) return;
  state.tasks.push({ id: uid(), title: text, slot: 'routine', need: 2, status: 'inbox', date: iso() });
  $('#dump').value = '';
  commit('În Inbox');
});
document.addEventListener('input', e => {
  if (e.target.id !== 'journal') return;
  const v = e.target.value;
  if (v.trim()) state.journal[iso()] = v; else delete state.journal[iso()];
  if (!save()) toast('Nu am putut salva.');
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'import' || !e.target.files[0]) return;
  try {
    const next = sanitize(await readBackup(e.target.files[0]));
    $('#sheet').close();
    setTimeout(() => confirmSheet(`Înlocuiești datele cu: ${next.tasks.length} sarcini, ${next.cycles.length} rutine, ${Object.keys(next.journal).length} note?`, 'Înlocuiește', () => {
      const ok = replace(next); draw(); toast(ok ? 'Backup importat' : 'Importul nu a putut fi salvat.');
    }));
  } catch (err) { $('#sheet').close(); toast(err instanceof SyntaxError ? 'JSON invalid.' : err.message); }
});
// Swipe: dreapta = Azi, stânga = Mai târziu
let drag;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-swipe]');
  if (el && !e.target.closest('button')) drag = { el, x: e.clientX, dx: 0 };
});
document.addEventListener('pointermove', e => { if (drag) { drag.dx = e.clientX - drag.x; drag.el.style.transform = `translateX(${drag.dx}px)`; } });
for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => {
  if (!drag) return;
  const { el, dx } = drag; drag = null; el.style.transform = '';
  if (type === 'pointerup' && Math.abs(dx) > 90) actions[dx > 0 ? 'today' : 'later'](el.dataset.swipe, state.tasks.find(t => t.id === el.dataset.swipe));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#calm').hidden) return calm(false);
  if (e.target.closest('input,select,textarea') || $('#sheet').open || !$('#calm').hidden || e.metaKey || e.ctrlKey) return;
  if (VIEWS[e.key - 1]) location.hash = VIEWS[e.key - 1];
});
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Speech) {
  $('#mic').hidden = false;
  $('#mic').onclick = () => {
    const r = new Speech(); r.lang = 'ro-RO';
    r.onresult = e => { $('#dump').value = e.results[0][0].transcript; $('#capture').requestSubmit(); };
    r.onerror = () => toast('Dictarea nu e disponibilă. Folosește microfonul tastaturii.');
    try { r.start(); toast('Ascult…'); } catch { r.onerror(); }
  };
}
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
draw();
if (loadError) toast(loadError);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => toast('Modul offline nu a pornit.'));
