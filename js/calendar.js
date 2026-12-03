// Production calendar 2027 — data and rendering.
// Source: КонсультантПлюс, производственный календарь на 2027 год;
// Постановление Правительства РФ от 17.09.2026 № 1187.
// Day types: w = working, e = weekend off (including transferred days),
// h = statutory non-working holiday per Article 112 of the Labour Code (14 dates),
// p = pre-holiday (shortened workday).
// Note: Saturday 20 February is a working day; its off day is transferred
// to Monday 22 February by Government Decree of 17.09.2026 No. 1187.

const YEAR = 2027;

const MONTHS = [
  { name: 'Январь', short: 'Янв', days: 31,
    types: ['h','h','h','h','h','h','h','h','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e'] },
  { name: 'Февраль', short: 'Фев', days: 28,
    types: ['w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','p','e','e','h','w','w','w','e','e'] },
  { name: 'Март', short: 'Мар', days: 31,
    types: ['w','w','w','w','w','e','e','h','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w'] },
  { name: 'Апрель', short: 'Апр', days: 30,
    types: ['w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','p'] },
  { name: 'Май', short: 'Май', days: 31,
    types: ['h','e','e','w','w','w','w','e','h','e','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w'] },
  { name: 'Июнь', short: 'Июн', days: 30,
    types: ['w','w','w','w','e','e','w','w','w','w','p','h','e','e','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w'] },
  { name: 'Июль', short: 'Июл', days: 31,
    types: ['w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e'] },
  { name: 'Август', short: 'Авг', days: 31,
    types: ['e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w'] },
  { name: 'Сентябрь', short: 'Сен', days: 30,
    types: ['w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w'] },
  { name: 'Октябрь', short: 'Окт', days: 31,
    types: ['w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e'] },
  { name: 'Ноябрь', short: 'Ноя', days: 30,
    types: ['w','w','p','h','e','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w'] },
  { name: 'Декабрь', short: 'Дек', days: 31,
    types: ['w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','w','e','e','w','w','w','w','e'] },
];

// Notable days: full name + category for tooltips and the detail panel.
const SPECIAL_DAYS = {
  '2027-01-01': { name: 'Новогодние каникулы', kind: 'holiday' },
  '2027-01-02': { name: 'Новогодние каникулы', kind: 'holiday' },
  '2027-01-03': { name: 'Новогодние каникулы', kind: 'holiday' },
  '2027-01-04': { name: 'Новогодние каникулы', kind: 'holiday' },
  '2027-01-05': { name: 'Новогодние каникулы', kind: 'holiday' },
  '2027-01-06': { name: 'Новогодние каникулы', kind: 'holiday' },
  '2027-01-07': { name: 'Рождество Христово', kind: 'holiday' },
  '2027-01-08': { name: 'Новогодние каникулы', kind: 'holiday' },
  '2027-02-22': { name: 'Перенос с субботы 20 февраля', kind: 'transfer' },
  '2027-02-23': { name: 'День защитника Отечества', kind: 'holiday' },
  '2027-03-08': { name: 'Международный женский день', kind: 'holiday' },
  '2027-05-01': { name: 'Праздник Весны и Труда', kind: 'holiday' },
  '2027-05-03': { name: 'Перенос с субботы 1 мая', kind: 'transfer' },
  '2027-05-09': { name: 'День Победы', kind: 'holiday' },
  '2027-05-10': { name: 'Перенос с воскресенья 9 мая', kind: 'transfer' },
  '2027-06-12': { name: 'День России', kind: 'holiday' },
  '2027-06-14': { name: 'Перенос с субботы 12 июня', kind: 'transfer' },
  '2027-11-04': { name: 'День народного единства', kind: 'holiday' },
  '2027-11-05': { name: 'Перенос с субботы 2 января', kind: 'transfer' },
  '2027-12-31': { name: 'Перенос с воскресенья 3 января', kind: 'transfer' },
};

const TYPE_LABEL = {
  w: 'рабочий день',
  e: 'выходной',
  h: 'нерабочий праздничный день',
  p: 'предпраздничный день (рабочий, сокращён на 1 час)',
};

// Maps a day-type code to its CSS class suffix (cal__cell--<name>).
const TYPE_CLASS = { w: 'work', e: 'weekend', h: 'holiday', p: 'pre' };

// Monday = 0 … Sunday = 6.
function dow(year, monthIdx, day) {
  return (new Date(year, monthIdx, day).getDay() + 6) % 7;
}

function pad2(n) { return String(n).padStart(2, '0'); }

function dateKey(monthIdx, day) {
  return `${YEAR}-${pad2(monthIdx + 1)}-${pad2(day)}`;
}

function buildMonthGrid(month, monthIdx) {
  const frag = document.createDocumentFragment();
  const firstDow = dow(YEAR, monthIdx, 1);

  for (let i = 0; i < firstDow; i++) {
    const blank = document.createElement('span');
    blank.className = 'cal__cell cal__cell--blank';
    blank.setAttribute('aria-hidden', 'true');
    frag.appendChild(blank);
  }

  for (let d = 1; d <= month.days; d++) {
    const type = month.types[d - 1];
    const key = dateKey(monthIdx, d);
    const special = SPECIAL_DAYS[key];
    const isToday = isTodayKey(key);

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = `cal__cell cal__cell--${TYPE_CLASS[type]}`;
    cell.dataset.date = key;
    if (isToday) cell.classList.add('cal__cell--today');

    const label = special
      ? `${d} ${month.name}: ${special.name}`
      : `${d} ${month.name}: ${TYPE_LABEL[type]}`;
    cell.setAttribute('aria-label', label);

    const num = document.createElement('span');
    num.className = 'cal__num';
    num.textContent = String(d);
    cell.appendChild(num);

    // Transferred days get a dot: not a holiday date, but a special day.
    if (special && type === 'e') {
      const dot = document.createElement('span');
      dot.className = 'cal__dot';
      dot.setAttribute('aria-hidden', 'true');
      cell.appendChild(dot);
    }

    frag.appendChild(cell);
  }
  return frag;
}

function isTodayKey(key) {
  const now = new Date();
  if (now.getFullYear() !== YEAR) return false;
  return key === dateKey(now.getMonth(), now.getDate());
}

function renderCalendar() {
  const root = document.getElementById('calendar');
  if (!root) return;
  const weekdayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  MONTHS.forEach((month, idx) => {
    const section = document.createElement('section');
    section.className = 'month';
    section.setAttribute('aria-label', month.name);

    const head = document.createElement('header');
    head.className = 'month__head';
    const title = document.createElement('h3');
    title.className = 'month__title';
    title.textContent = month.name;
    const stats = document.createElement('p');
    stats.className = 'month__stats';
    const work = month.types.filter(t => t === 'w' || t === 'p').length;
    const off = month.days - work;
    stats.textContent = `${work} раб. · ${off} вых.`;
    head.append(title, stats);
    section.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'cal';

    const headRow = document.createElement('div');
    headRow.className = 'cal__row cal__row--head';
    weekdayNames.forEach((w, i) => {
      const h = document.createElement('span');
      h.className = 'cal__cell cal__cell--head' + (i >= 5 ? ' cal__cell--head-weekend' : '');
      h.textContent = w;
      h.setAttribute('aria-hidden', 'true');
      headRow.appendChild(h);
    });
    grid.appendChild(headRow);

    const body = document.createElement('div');
    body.className = 'cal__body';
    body.appendChild(buildMonthGrid(month, idx));
    grid.appendChild(body);

    section.appendChild(grid);
    root.appendChild(section);
  });
}

// Detail panel: clicking a day shows its full description.
function initDayDetail() {
  const root = document.getElementById('calendar');
  const panel = document.getElementById('day-detail');
  if (!root || !panel) return;

  root.addEventListener('click', (e) => {
    const cell = e.target.closest('.cal__cell[data-date]');
    if (!cell) return;
    const key = cell.dataset.date;
    const [y, m, d] = key.split('-').map(Number);
    const monthName = MONTHS[m - 1].name;
    const type = MONTHS[m - 1].types[d - 1];
    const special = SPECIAL_DAYS[key];
    const dateFmt = new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    panel.innerHTML = '';
    const p1 = document.createElement('p');
    p1.className = 'day-detail__date';
    p1.textContent = dateFmt;
    const p2 = document.createElement('p');
    p2.className = 'day-detail__type';
    p2.textContent = special ? special.name : TYPE_LABEL[type];
    panel.append(p1, p2);
    panel.hidden = false;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderCalendar();
  initDayDetail();
});

// PWA: register the service worker. The relative path resolves against the
// document URL, so it works at / (localhost) and /2027cal/ (GitHub Pages).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}
