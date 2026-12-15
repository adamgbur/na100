/* Na100 – hlavná aplikácia */
(function () {
'use strict';
const Sc = window.Sched, Snd = window.Snd, GCal = window.GCal;
const { ymd, parse, add, diff, dow, r5, uid, pad, topicNeed, INTERVALS } = Sc;
const q = (s, r) => (r || document).querySelector(s);
const qa = (s, r) => [].slice.call((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TD = () => ymd(new Date());

/* ---------- ikony ---------- */
const IC = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  chart: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33 1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82 1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  pause: '<rect x="6" y="4" width="4.5" height="16" rx="1.5" fill="currentColor"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5" fill="currentColor"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  chevL: '<path d="M15 18l-6-6 6-6"/>', chevR: '<path d="M9 18l6-6-6-6"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  pin: '<path d="M12 17v5M9 3h6l-1 7 3 3H7l3-3z"/>',
  bolt: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
  vol: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  grad: '<path d="M22 10L12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'
};
const ic = (n, c) => '<svg class="i ' + (c || '') + '" viewBox="0 0 24 24">' + (IC[n] || '') + '</svg>';

/* ---------- konštanty ---------- */
const PAL = [
  { id: 'blue', c: '#4f7cff', g: '9', n: 'Modrá' }, { id: 'yellow', c: '#e9b400', g: '5', n: 'Žltá' },
  { id: 'pink', c: '#ee5fa7', g: '4', n: 'Ružová' }, { id: 'green', c: '#38b25d', g: '10', n: 'Zelená' },
  { id: 'purple', c: '#8b6cf0', g: '3', n: 'Fialová' }, { id: 'orange', c: '#f28c28', g: '6', n: 'Oranžová' },
  { id: 'teal', c: '#1fa89c', g: '7', n: 'Tyrkysová' }, { id: 'red', c: '#e5534b', g: '11', n: 'Červená' }
];
const colorOf = id => (PAL.find(p => p.id === id) || PAL[0]).c;
const KIND = {
  learn: { n: 'Učenie', i: 'book', e: '📚' }, review: { n: 'Opakovanie', i: 'repeat', e: '🔁' },
  final: { n: 'Záverečné opakovanie', i: 'target', e: '🎯' }, test: { n: 'Skúšobný test', i: 'flag', e: '📝' },
  custom: { n: 'Vlastný blok', i: 'star', e: '⭐' }
};
const DAYS = ['Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota', 'Nedeľa'];
const DS = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
const DIFFN = ['', 'Veľmi ľahká', 'Ľahká', 'Stredná', 'Ťažká', 'Veľmi ťažká'];

const fmtMin = m => { m = Math.round(m); if (m < 60) return m + ' min'; const h = Math.floor(m / 60), r = m % 60; return r ? h + ' h ' + r + ' min' : h + ' h'; };
const fmtH = h => (Number.isInteger(+h) ? +h : String(+h).replace('.', ',')) + ' h';
const hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const unhm = s => { const p = (s || '0:0').split(':').map(Number); return (p[0] || 0) * 60 + (p[1] || 0); };
const dtf = (o) => new Intl.DateTimeFormat('sk-SK', o);
const fLong = s => dtf({ weekday: 'long', day: 'numeric', month: 'long' }).format(parse(s));
const fShort = s => dtf({ day: 'numeric', month: 'short' }).format(parse(s));
const fFull = s => dtf({ day: 'numeric', month: 'long', year: 'numeric' }).format(parse(s));
const mondayOf = s => add(s, -dow(s));

/* ---------- stav ---------- */
const KEY = 'na100.v1';
function defaults() {
  return {
    v: 1, name: '', subjects: [], topics: [], sessions: [], busy: [], weeklyBusy: [], gBusy: [], gOrphans: [], planStamp: '',
    settings: {
      weekMin: [180, 180, 180, 180, 180, 120, 120], dayMin: {}, dayStart: 540, dayEnd: 1290, chrono: 'day',
      sessionLen: 45, breakLen: 10, buffer: 3, spaced: true, pace: 'even',
      sound: true, volume: 0.6, theme: 'auto', ambient: 'off', motion: true,
      gClientId: '', gAuto: false, gConnected: false, gImported: ''
    }
  };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw), d = defaults();
      o.settings = Object.assign(d.settings, o.settings || {});
      return Object.assign(d, o);
    }
  } catch (e) {}
  return defaults();
}
let st = load();
let plan = { need: 0, left: 0, coverage: 1, proj: 0, bySubj: {}, byTopic: {}, hasTopics: false, plannedMin: 0 };
const ui = { view: 'today', cal: 'week', anchor: TD(), syncing: false, scroll: true };
const undoStack = [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const snap = () => { undoStack.push(JSON.stringify(st)); if (undoStack.length > 25) undoStack.shift(); };

const getSubj = id => st.subjects.find(s => s.id === id);
const getTopic = id => st.topics.find(t => t.id === id);
const getSess = id => st.sessions.find(s => s.id === id);
const topicsOf = sid => st.topics.filter(t => t.subjectId === sid);

/* ---------- plánovanie ---------- */
function replan(silent) {
  const r = Sc.buildPlan(st, { now: new Date() });
  r.dropped.forEach(s => { if (s.gcal) st.gOrphans.push(s.gcal); });
  st.sessions = r.kept.concat(r.planned);
  plan = r.stats;
  st.planStamp = TD();
  save();
  if (!silent && r.missed > 0) toast('Presunul som ' + r.missed + (r.missed === 1 ? ' zmeškaný blok' : r.missed < 5 ? ' zmeškané bloky' : ' zmeškaných blokov') + ' na iný čas', { emoji: '🔄' });
  return r;
}
let rpTimer = null;
function commit(o) {
  o = o || {};
  if (o.replan !== false) replan(true);
  save(); render(); queueSync();
}
function softReplan() { save(); clearTimeout(rpTimer); rpTimer = setTimeout(() => { replan(true); save(); }, 250); }

/* ---------- zvuk, téma ---------- */
function applyPrefs() {
  const s = st.settings;
  Snd.enabled = s.sound; Snd.volume = s.volume;
  const dark = s.theme === 'dark' || (s.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.body.classList.toggle('noanim', s.motion === false);
}
matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPrefs);

/* ---------- pomocné UI ---------- */
function ringSvg(size, stroke, pct, color) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle class="ring-bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '"/>' +
    '<circle class="ring-fg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '" stroke="' + color + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" data-c="' + C + '" data-p="' + clamp(pct, 0, 1) + '"/></svg>';
}
function title(s) {
  if (s.kind === 'custom') return s.title || 'Vlastný blok';
  if (s.kind === 'test') { const sb = getSubj(s.subjectId); return 'Skúšobný test' + (sb ? ' · ' + sb.name : ''); }
  const t = getTopic(s.topicId); return t ? t.name : (s.title || KIND[s.kind].n);
}
const subColor = s => { const sb = getSubj(s.subjectId); return sb ? colorOf(sb.color) : '#8a8577'; };
let flameN = 0;
const lvl = n => n <= 0 ? 0 : n < 3 ? 1 : n < 7 ? 2 : n < 14 ? 3 : n < 30 ? 4 : n < 60 ? 5 : 6;
function flameSvg(n) {
  const id = 'fg' + (++flameN);
  return '<div class="lot' + (n <= 0 ? ' still' : '') + '"><svg class="flame" viewBox="0 0 64 80"><defs><linearGradient id="' + id + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--f1)"/><stop offset=".55" stop-color="var(--f2)"/><stop offset="1" stop-color="var(--f3)"/></linearGradient></defs>' +
    '<path d="M32 2C34 18 52 26 52 48a20 20 0 0 1-40 0c0-10 6-16 10-22 1 6 4 9 7 10C27 24 30 14 32 2z" fill="url(#' + id + ')"/>' +
    '<path class="in" d="M32 40c2 8 10 11 10 20a10 10 0 0 1-20 0c0-6 4-9 6-13 1 3 2 4 4 4-1-4 0-8 0-11z" fill="rgba(255,255,255,.6)"/></svg></div>';
}
let fireData = null, lots = [];
const fireP = fetch('fire.json').then(r => r.json()).then(d => (fireData = d)).catch(() => null);
function mountLotties() {
  if (!window.lottie) return;
  lots = lots.filter(a => { if (a.wrapper && document.body.contains(a.wrapper)) return true; try { a.destroy(); } catch (e) { } return false; });
  fireP.then(d => {
    if (!d) return;
    qa('.lot:not([data-m])').forEach(el => {
      el.dataset.m = 1; el.innerHTML = '';
      const still = el.classList.contains('still');
      const a = lottie.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: !still, animationData: JSON.parse(JSON.stringify(d)) });
      if (still) a.goToAndStop(30, true);
      lots.push(a);
    });
  });
}
function streakInfo() {
  const days = new Set(st.sessions.filter(x => x.done).map(x => x.date)), today = TD(), todayDone = days.has(today);
  let d = todayDone ? today : add(today, -1), cur = 0;
  while (days.has(d)) { cur++; d = add(d, -1); }
  let best = 0, run = 0, prev = null;
  [...days].sort().forEach(x => { run = (prev && diff(prev, x) === 1) ? run + 1 : 1; best = Math.max(best, run); prev = x; });
  const ms = [3, 7, 14, 30, 60, 100], next = ms.find(m => m > cur) || null, prevM = [0].concat(ms).filter(m => m <= cur).pop();
  const mon = mondayOf(today);
  const week = [0, 1, 2, 3, 4, 5, 6].map(i => { const dd = add(mon, i); return { date: dd, done: days.has(dd), today: dd === today, future: dd > today }; });
  return { cur, best: Math.max(best, cur), todayDone, next, prevM, week, ms };
}
const weekStrip = w => '<div class="s-week">' + w.map((x, i) => '<div class="sd ' + (x.done ? 'done ' : '') + (x.today ? 'today ' : '') + (x.future ? 'fut' : '') + '" style="--i:' + i + '"><span>' + DS[i] + '</span><i>' + (x.done ? ic('flame') : '') + '</i></div>').join('') + '</div>';
function streakCard() {
  const f = streakInfo(), n = f.cur, h = new Date().getHours();
  const risk = n > 0 && !f.todayDone;
  const msg = !n ? 'Dokonči dnes jeden blok a zapáliš sériu. 🔥' : risk ? (h >= 18 ? '⚠️ Dnes ešte nič! Splň aspoň jeden blok, inak prídeš o ' + n + ' dní.' : 'Splň dnes aspoň jeden blok a séria rastie.') : n < 3 ? 'Dobrý štart! Ešte ' + (3 - n) + ' a odomkneš prvú odznak.' : 'Si v ohni! Zajtra pokračuj.';
  const pct = f.next ? Math.round((n - f.prevM) / (f.next - f.prevM) * 100) : 100;
  const embers = [0, 1, 2, 3, 4, 5, 6, 7].map(i => '<i style="--x:' + (i * 7 + 2) + ';--dx:' + ((i % 2 ? 1 : -1) * (8 + i * 4)) + ';--d:' + (i * .33).toFixed(2) + '"></i>').join('');
  return '<section class="card streak-hero lvl-' + lvl(n) + '"><div class="flame-wrap">' + flameSvg(n) + '<div class="embers">' + embers + '</div></div>' +
    '<div class="s-main"><div class="s-num" data-count="' + n + '">0</div><div class="s-lbl">' + (n === 1 ? 'deň' : n >= 2 && n <= 4 ? 'dni' : 'dní') + ' v rade</div><p class="' + (risk && h >= 18 ? 'risk' : '') + '">' + msg + '</p>' + weekStrip(f.week) + '</div>' +
    '<div class="s-side"><div class="row"><span>Najlepšia séria</span><b>' + f.best + '</b></div><div class="row"><span>' + (f.next ? 'Ďalší míľnik' : 'Legenda!') + '</span><b>' + (f.next ? f.next + ' dní' : '🏆') + '</b></div>' +
    '<div class="pbar" style="--c:var(--f1)"><i data-w="' + pct + '"></i></div><div class="badges">' + f.ms.map(m => '<span class="badge-m ' + (n >= m || f.best >= m ? 'on' : '') + '">' + m + '</span>').join('') + '</div></div></section>';
}
function streakFire(f) {
  const n = f.cur, ms = f.ms.indexOf(n) >= 0;
  const el = document.createElement('div'); el.className = 'sfx lvl-' + lvl(n);
  el.innerHTML = '<div class="sfx-in"><div class="sfx-rings"><i style="--k:0"></i><i style="--k:1"></i><i style="--k:2"></i></div><div class="sfx-flame">' + flameSvg(n) + '</div>' +
    '<div class="roll"><div><span>' + (n - 1) + '</span><span>' + n + '</span></div></div>' +
    '<div class="sfx-t">' + (n === 1 ? 'Séria začína!' : ms ? '🏆 Míľnik – ' + n + (n < 5 ? ' dni' : ' dní') + ' v rade!' : (n < 5 ? 'dni' : 'dní') + ' v rade') + '</div>' +
    '<p>' + (n === 1 ? 'Prvý deň je vždy najťažší. Zajtra to zopakuj.' : ms ? 'Odomkol si nový odznak. Tak sa robí 100 %.' : 'Žiadny deň nevynechaj – séria rastie.') + '</p>' + weekStrip(f.week) +
    '<button class="btn primary lg" data-act="sfxClose">Pokračovať</button></div>';
  document.body.appendChild(el); mountLotties(); void el.offsetWidth; el.classList.add('show');
  Snd.play('fire'); setTimeout(() => confetti(innerWidth / 2, innerHeight * .35, 90, 1.2), 700); setTimeout(() => { Snd.play('big'); confetti(innerWidth / 2, innerHeight * .4, ms ? 200 : 110, 1.5); }, 1500);
  el.addEventListener('click', () => A.sfxClose());
}
function streak() {
  const days = new Set(st.sessions.filter(s => s.done).map(s => s.date));
  let d = TD(), n = 0;
  if (!days.has(d)) d = add(d, -1);
  while (days.has(d)) { n++; d = add(d, -1); }
  return n;
}
const doneMin = (from, to) => st.sessions.filter(s => s.done && (!from || s.date >= from) && (!to || s.date <= to)).reduce((a, s) => a + s.dur, 0);

/* ---------- toast ---------- */
function toast(msg, o) {
  o = o || {};
  const root = q('#toast-root');
  while (root.children.length >= 3) root.firstChild.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = (o.emoji ? '<span class="em">' + o.emoji + '</span>' : '') + '<span>' + msg + '</span>' +
    (o.actions || []).map((a, i) => '<button class="a" data-i="' + i + '">' + a.label + '</button>').join('');
  root.appendChild(el);
  const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 320); };
  qa('button.a', el).forEach(b => b.onclick = () => { const a = o.actions[+b.dataset.i]; kill(); a.fn(); });
  setTimeout(kill, o.dur || 4200);
}

/* ---------- konfety ---------- */
const fx = q('#fx'), fctx = fx.getContext('2d');
let parts = [], fxRun = false;
function sizeFx() { fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; }
sizeFx(); addEventListener('resize', sizeFx);
function confetti(x, y, n, spread) {
  if (st.settings.motion === false) return;
  const cols = ['#f4a6cb', '#f8df6d', '#b9ccf5', '#c3e3b5', '#d6c7f3', '#f9cfa5', '#ee5fa7', '#4f7cff'];
  for (let i = 0; i < (n || 60); i++) {
    const a = Math.random() * Math.PI * 2, v = (Math.random() * 7 + 4) * (spread || 1);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, g: .22 + Math.random() * .1, s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length], life: 1, sh: Math.random() > .5 });
  }
  if (!fxRun) { fxRun = true; requestAnimationFrame(stepFx); }
}
function stepFx() {
  const dpr = devicePixelRatio;
  fctx.clearRect(0, 0, fx.width, fx.height);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  parts.forEach(p => {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .985; p.r += p.vr; p.life -= .008;
    fctx.save(); fctx.translate(p.x * dpr, p.y * dpr); fctx.rotate(p.r); fctx.globalAlpha = Math.max(0, p.life);
    fctx.fillStyle = p.c; if (p.sh) fctx.fillRect(-p.s / 2 * dpr, -p.s / 4 * dpr, p.s * dpr, p.s / 2 * dpr);
    else { fctx.beginPath(); fctx.arc(0, 0, p.s / 2.4 * dpr, 0, 7); fctx.fill(); }
    fctx.restore();
  });
  if (parts.length) requestAnimationFrame(stepFx); else { fxRun = false; fctx.clearRect(0, 0, fx.width, fx.height); }
}
const burstAt = (el, n) => { const r = el.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, n); };

/* ---------- navigácia / chrome ---------- */
const NAV = [
  { id: 'today', n: 'Dnes', i: 'sun' }, { id: 'plan', n: 'Plán', i: 'cal' }, { id: 'subjects', n: 'Predmety', i: 'book' },
  { id: 'stats', n: 'Štatistiky', i: 'chart' }, { id: 'settings', n: 'Nastavenia', i: 'gear' }
];
function renderChrome() {
  const missed = st.sessions.filter(s => !s.done && s.date < TD()).length;
  q('#nav').innerHTML = '<div class="nav-ind" id="nav-ind"></div>' + NAV.map(n =>
    '<button class="nav-item ' + (ui.view === n.id ? 'active' : '') + '" data-act="nav" data-v="' + n.id + '">' + ic(n.i) + '<span>' + n.n + '</span>' +
    (n.id === 'plan' && missed ? '<span class="badge">' + missed + '</span>' : '') + '</button>').join('');
  q('#tabbar').innerHTML = NAV.map(n => '<button class="' + (ui.view === n.id ? 'active' : '') + '" data-act="nav" data-v="' + n.id + '">' + ic(n.i) + n.n + '</button>').join('');
  const act = q('#nav .active'), ind = q('#nav-ind');
  if (act && ind) { ind.style.height = act.offsetHeight + 'px'; ind.style.transform = 'translateY(' + act.offsetTop + 'px)'; }
  const sk = streak();
  q('#side-foot').innerHTML = '<div class="streak-card lvl-' + lvl(sk) + '" data-act="nav" data-v="today"><div class="flame mini">' + flameSvg(sk) + '</div><div><b>' + sk + (sk === 1 ? ' deň' : sk >= 2 && sk <= 4 ? ' dni' : ' dní') + '</b><small>' + (sk ? 'v rade – nezastavuj!' : 'Splň dnešný blok a začni sériu') + '</small></div></div>' +
    '<div class="sync-pill"><span class="dot ' + (GCal.isConnected() ? 'on' : '') + '"></span>' + (GCal.isConnected() ? 'Google Kalendár pripojený' : 'Google Kalendár nepripojený') + '</div>';
}

let lastView = null;
function render(o) {
  o = o || {};
  const view = q('#view');
  const cal = q('.cal'); const calTop = cal ? cal.scrollTop : 0, calLeft = cal ? cal.scrollLeft : 0;
  renderChrome();
  view.innerHTML = VIEWS[ui.view]();
  if (o.enter || lastView !== ui.view) {
    view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
    clearTimeout(render.t); render.t = setTimeout(() => view.classList.remove('enter'), 1100);
    q('#main').scrollTo({ top: 0, behavior: 'instant' });
  }
  lastView = ui.view;
  const c2 = q('.cal');
  if (c2) {
    if (ui.scroll) { const d = c2.dataset; c2.scrollTop = Math.max(0, +d.nowtop - 120) || 0; ui.scroll = false; } else { c2.scrollTop = calTop; c2.scrollLeft = calLeft; }
  }
  postRender();
}
function postRender() {
  mountLotties();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    qa('.ring-fg').forEach(c => { c.style.strokeDashoffset = (+c.dataset.c) * (1 - (+c.dataset.p)); });
    qa('[data-w]').forEach(e => e.style.width = e.dataset.w + '%');
    qa('[data-h]').forEach(e => e.style.height = e.dataset.h + '%');
  }));
  qa('[data-count]').forEach(el => {
    const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = (Number.isInteger(to) ? String(Math.round(to * e)) : (to * e).toFixed(1).replace('.', ',')) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* =====================================================================
   VIEW: DNES
   ===================================================================== */
function greeting() {
  const h = new Date().getHours();
  const g = h < 5 ? 'Dobrú noc' : h < 11 ? 'Dobré ráno' : h < 18 ? 'Dobrý deň' : 'Dobrý večer';
  return g + (st.name ? ', ' + esc(st.name) : '') + '!';
}
function sessRow(s, i) {
  const sb = getSubj(s.subjectId), k = KIND[s.kind] || KIND.custom, today = TD();
  const past = !s.done && (s.date < today || (s.date === today && s.start + s.dur <= nowMin()));
  return '<div class="srow ' + (s.done ? 'done' : '') + (past ? ' past' : '') + '" style="--c:' + subColor(s) + ';--i:' + i + '">' +
    '<button class="chk ' + (s.done ? 'on' : '') + '" data-act="toggleDone" data-id="' + s.id + '" aria-label="Hotovo">' + ic('check') + '</button>' +
    '<div class="smain" data-act="openSession" data-id="' + s.id + '"><div class="stitle">' + esc(title(s)) + '</div>' +
    '<div class="smeta">' + ic(k.i) + k.n + (sb ? ' · ' + esc(sb.name) : '') + (s.pinned ? ' · ' + ic('pin') : '') + '</div></div>' +
    '<div class="stime">' + hm(s.start) + '–' + hm(s.start + s.dur) + '<small>' + fmtMin(s.dur) + '</small></div>' +
    (s.done ? '' : '<button class="icon-btn play" data-act="focus" data-id="' + s.id + '" aria-label="Spustiť">' + ic('play') + '</button>') + '</div>';
}
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

function insightsHtml() {
  const out = [], today = TD();
  if (!plan.hasTopics) return '';
  st.subjects.forEach(sb => {
    const b = plan.bySubj[sb.id]; if (!b) return;
    if (b.left > 0) out.push({ t: 'bad', e: '⚠️', x: esc(sb.name) + ': chýba ' + fmtMin(b.left) + ' učenia' });
    else if (b.proj < 80) out.push({ t: 'warn', e: '🔁', x: esc(sb.name) + ': málo opakovaní (predpoklad ' + b.proj + ' %)' });
  });
  const weak = st.topics.filter(t => { const sb = getSubj(t.subjectId); return sb && sb.exam >= today && plan.byTopic[t.id] && plan.byTopic[t.id].left > 0; }).slice(0, 2);
  weak.forEach(t => out.push({ t: 'warn', e: '📌', x: 'Téma „' + esc(t.name) + '“ nemá dosť času' }));
  const miss = st.sessions.filter(s => !s.done && s.pinned && s.date < today).length;
  if (miss) out.push({ t: 'warn', e: '⏰', x: miss + ' pripnuté bloky sú po termíne' });
  if (!out.length) out.push({ t: 'good', e: '✅', x: 'Všetko je naplánované – drž sa plánu' });
  return '<div class="insights stagger">' + out.slice(0, 4).map((o, i) => '<span class="insight ' + o.t + '" style="--i:' + i + '">' + o.e + ' ' + o.x + '</span>').join('') + '</div>';
}

function viewToday() {
  const today = TD();
  const head = '<div class="page-head"><div><p class="eyebrow">' + fLong(today) + '</p><h1>' + greeting() + '</h1></div>' +
    '<div class="head-actions"><button class="icon-btn" data-act="replan" title="Prepočítať plán">' + ic('refresh') + '</button>' +
    '<button class="btn primary" data-act="addBlock">' + ic('plus') + 'Pridať blok</button></div></div>';
  if (!st.subjects.length) {
    return head + '<div class="card welcome"><h2>Poďme na to – na 100 %</h2><p>Pridaj predmety, dátumy skúšok a témy. Na100 ti sám rozloží učenie, opakovanie a skúšobné testy tak, aby si všetko stihol a vedel.</p>' +
      '<div class="btns"><button class="btn primary lg" data-act="addSubject">' + ic('plus') + 'Pridať prvý predmet</button><button class="btn pink lg" data-act="preset" data-id="micro">' + ic('grad') + 'Načítať Mikrobiológiu (168 otázok)</button><button class="btn lg" data-act="demo">' + ic('sparkle') + 'Ukážka</button></div>' +
      '<div class="feat"><span>🧠 Rozložené opakovanie</span><span>🗓 Google Kalendár</span><span>🎯 Predpoveď pripravenosti</span><span>⏱ Fokus režim so zvukmi</span></div></div>';
  }
  const list = st.sessions.filter(s => s.date === today).sort((a, b) => a.start - b.start);
  const dm = list.filter(s => s.done).reduce((a, s) => a + s.dur, 0), tm = list.reduce((a, s) => a + s.dur, 0);
  const cov = Math.floor(plan.coverage * 100 + 1e-9);
  const ok = plan.coverage >= 0.995, mid = plan.coverage >= 0.9;
  const hc = !plan.hasTopics ? '#8a8577' : ok ? '#38b25d' : mid ? '#e9b400' : '#e5534b';
  const upcoming = st.subjects.filter(s => s.exam && s.exam >= today).sort((a, b) => a.exam.localeCompare(b.exam));
  const nxt = upcoming[0];
  const futureMin = st.sessions.filter(s => !s.done && s.date >= today).reduce((a, s) => a + s.dur, 0);
  let heroText;
  if (!plan.hasTopics) heroText = '<h2>Pridaj témy</h2><p>Plánovač potrebuje aspoň jednu tému s budúcim dátumom skúšky. Vlož celý sylabus naraz – stačí jedna téma na riadok.</p><button class="btn primary" data-act="nav" data-v="subjects">Prejsť na predmety</button>';
  else if (ok) heroText = '<h2>Stíhaš všetko 🎯</h2><p>Plán pokrýva celé učivo. Ak ho dodržíš, na skúškach budeš pripravený približne na <b>' + plan.proj + ' %</b>.' + (plan.proj < 95 ? ' Chceš sa dostať bližšie k 100 %?' : '') + '</p>' + (plan.proj < 95 ? '<button class="btn primary" data-act="optimize">' + ic('sparkle') + 'Zlepšiť na 100 %</button>' : '<button class="btn" data-act="optimize">Pozrieť rezervy</button>');
  else heroText = '<h2>Chýba ti ' + fmtMin(plan.left) + '</h2><p>Pri súčasnom nastavení nestihneš všetko. Pozri, čo najmenšia zmena to vyrieši.</p><button class="btn primary" data-act="optimize">' + ic('sparkle') + 'Opraviť plán</button>';
  const hero = '<article class="card hero" style="--hc:' + hc + '"><div class="ring-wrap">' + ringSvg(168, 15, plan.coverage, hc) +
    '<div class="ring-label"><b data-count="' + cov + '" data-suffix=" %">0 %</b><span>učiva pokrytého</span></div></div><div style="flex:1">' + heroText +
    '<div class="facts"><div class="fact"><b>' + (nxt ? diff(today, nxt.exam) + ' d' : '–') + '</b><span>' + (nxt ? 'do skúšky: ' + esc(nxt.name) : 'žiadna skúška') + '</span></div>' +
    '<div class="fact"><b>' + fmtMin(futureMin) + '</b><span>ešte naplánované</span></div><div class="fact"><b>' + fmtMin(doneMin()) + '</b><span>už odučené</span></div></div></div></article>';
  const pr = tm ? dm / tm : 0;
  const side = '<article class="card side-card"><div class="row">' + '<div class="ring-wrap">' + ringSvg(96, 11, pr, 'var(--ink)') + '<div class="ring-label"><b style="font-size:22px">' + Math.round(pr * 100) + '%</b></div></div>' +
    '<div><h3>Dnešný cieľ</h3><p class="muted small" style="margin:4px 0 0">' + (tm ? fmtMin(dm) + ' z ' + fmtMin(tm) : 'Dnes nič nie je naplánované') + '</p></div></div>' +
    '<div class="seg" style="align-self:flex-start"><button data-act="dayOff" data-date="' + today + '">😴 Dnes voľno</button><button data-act="openDay" data-date="' + today + '">⏱ Upraviť deň</button></div></article>';
  const rows = list.length ? list.map(sessRow).join('') : '<div class="empty"><div class="big">🌿</div><h3>Dnes máš voľno</h3><p>Žiadne bloky na dnes. Užívaj si, plán beží ďalej.</p></div>';
  const exams = upcoming.length ? '<div class="exams stagger">' + upcoming.map((sb, i) => {
    const b = plan.bySubj[sb.id], rd = readiness(sb.id);
    return '<div class="exam" style="--c:' + colorOf(sb.color) + ';--i:' + i + '" data-act="nav" data-v="subjects"><div class="d">' + diff(today, sb.exam) + '<small>dní</small></div><div class="n">' + esc(sb.name) + '</div><div class="s">' + fShort(sb.exam) + ' · ' + hm(sb.examTime || 540) + '</div>' +
      '<div class="pbar"><i class="ghost" data-w="' + (b ? b.proj : 0) + '"></i><i data-w="' + rd + '"></i></div><div class="s" style="margin-top:6px">Pripravenosť ' + rd + ' %' + (b ? ' → <b>' + b.proj + ' %</b> na skúške' : '') + '</div></div>';
  }).join('') + '</div>' : '<p class="muted">Pridaj dátum skúšky k predmetu.</p>';
  return head + '<div class="grid2">' + hero + side + '</div>' + streakCard() + '<div class="gap">' + insightsHtml() + '</div>' +
    '<section class="card gap"><div class="list-head"><h2 style="margin:0">Dnešný plán</h2><span class="chip">' + list.length + (list.length === 1 ? ' blok' : list.length < 5 && list.length > 1 ? ' bloky' : ' blokov') + '</span></div><div class="stagger">' + rows + '</div></section>' +
    '<h2>Skúšky</h2>' + exams;
}
function readiness(sid) {
  const ts = topicsOf(sid); if (!ts.length) return 0;
  let w = 0, m = 0; ts.forEach(t => { const x = t.minutes || 60; w += x; m += x * (t.mastery || 0); });
  return Math.round(m / w);
}

/* =====================================================================
   VIEW: PLÁN (týždeň / mesiac)
   ===================================================================== */
function viewPlan() {
  const ws = mondayOf(ui.anchor), we = add(ws, 6), a = parse(ws), b = parse(we);
  let label;
  if (ui.cal === 'week') label = fShort(ws) + ' – ' + fShort(we) + ' ' + b.getFullYear();
  else label = dtf({ month: 'long', year: 'numeric' }).format(parse(ui.anchor));
  const head = '<div class="page-head"><div><p class="eyebrow">Kalendár učenia</p><h1>Plán</h1></div><div class="head-actions">' +
    '<button class="icon-btn" data-act="replan" title="Prepočítať plán">' + ic('refresh') + '</button>' +
    '<button class="btn primary" data-act="addBlock">' + ic('plus') + 'Pridať blok</button></div></div>' +
    '<div class="cal-bar"><button class="icon-btn" data-act="calPrev">' + ic('chevL') + '</button><button class="icon-btn" data-act="calNext">' + ic('chevR') + '</button>' +
    '<span class="cal-title">' + label.charAt(0).toUpperCase() + label.slice(1) + '</span><button class="btn sm" data-act="calToday">Dnes</button>' +
    '<span style="flex:1"></span><div class="seg"><button class="' + (ui.cal === 'week' ? 'on' : '') + '" data-act="calMode" data-v="week">Týždeň</button><button class="' + (ui.cal === 'month' ? 'on' : '') + '" data-act="calMode" data-v="month">Mesiac</button></div></div>';
  return head + (ui.cal === 'week' ? weekHtml(ws) : monthHtml());
}
function busyOnDay(day) {
  const out = [], d = dow(day);
  (st.busy || []).forEach(b => { if (b.date === day) out.push({ s: b.start, e: b.end, t: b.title || 'Obsadené', id: b.id, kind: 'busy' }); });
  (st.weeklyBusy || []).forEach(b => { if (b.dow === d) out.push({ s: b.start, e: b.end, t: b.title || 'Pevný rozvrh', kind: 'weekly' }); });
  (st.gBusy || []).forEach(b => { if (b.date === day) out.push({ s: b.start, e: b.end, t: b.title, kind: 'google' }); });
  return out;
}
function weekHtml(ws) {
  const today = TD(), S = st.settings, HH = 58, ppm = HH / 60;
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => add(ws, i));
  let lo = S.dayStart, hi = S.dayEnd;
  days.forEach(d => {
    st.sessions.forEach(s => { if (s.date === d) { lo = Math.min(lo, s.start); hi = Math.max(hi, s.start + s.dur); } });
    busyOnDay(d).forEach(b => { if (b.kind !== 'google' || (b.s < S.dayEnd + 120 && b.e > S.dayStart - 120)) { lo = Math.min(lo, b.s); hi = Math.max(hi, b.e); } });
  });
  lo = Math.max(0, Math.floor((lo - 20) / 60) * 60); hi = Math.min(1440, Math.ceil(hi / 60) * 60);
  const H = (hi - lo) * ppm;
  let h = '<div class="card" style="padding:0"><div class="cal" data-nowtop="' + ((nowMin() - lo) * ppm) + '"><div class="wk" data-lo="' + lo + '" data-ppm="' + ppm + '">';
  h += '<div class="wk-h"></div>';
  days.forEach((d, i) => {
    const ex = st.subjects.filter(s => s.exam === d);
    h += '<div class="wk-h ' + (d === today ? 'today ' : '') + (i > 4 ? 'weekend' : '') + '"><div class="dn">' + DS[i] + '</div><div class="dd" data-act="openDay" data-date="' + d + '">' + parse(d).getDate() + '</div>' +
      ex.map(s => '<span class="exm" style="--c:' + colorOf(s.color) + '">🎓 ' + esc(s.name) + '</span>').join('') + '</div>';
  });
  h += '<div class="time-col" style="height:' + H + 'px">';
  for (let m = lo; m <= hi; m += 60) h += '<span style="top:' + ((m - lo) * ppm) + 'px">' + (m / 60) + ':00</span>';
  h += '</div>';
  days.forEach((d, i) => {
    const off = (S.dayMin && S.dayMin[d] === 0) || (S.dayMin[d] == null && S.weekMin[i] === 0);
    h += '<div class="day-col ' + (d === today ? 'today ' : '') + (off ? 'off' : '') + '" data-col data-date="' + d + '" data-act="colClick" style="height:' + H + 'px;--hh:' + HH + 'px">';
    busyOnDay(d).forEach(b => {
      const top = (Math.max(b.s, lo) - lo) * ppm, ht = (Math.min(b.e, hi) - Math.max(b.s, lo)) * ppm;
      if (ht <= 0) return;
      h += '<div class="blk busy ' + (b.kind === 'google' ? 'ext' : '') + '" ' + (b.kind === 'busy' ? 'data-act="openBusy" data-id="' + b.id + '"' : '') + ' style="top:' + top + 'px;height:' + (ht - 2) + 'px"><b>' + esc(b.t) + '</b><span class="bm">' + (b.kind === 'google' ? 'Google' : b.kind === 'weekly' ? 'Pevný rozvrh' : 'Obsadené') + '</span></div>';
    });
    st.subjects.filter(s => s.exam === d).forEach(sb => {
      const s0 = sb.examTime || 540, top = (clamp(s0, lo, hi) - lo) * ppm;
      h += '<div class="blk exam-blk" style="top:' + top + 'px;height:' + (90 * ppm - 2) + 'px;cursor:default"><b>🎓 Skúška</b><span class="bm">' + esc(sb.name) + ' · ' + hm(s0) + '</span></div>';
    });
    st.sessions.filter(s => s.date === d).forEach(s => {
      const top = (s.start - lo) * ppm, ht = Math.max(24, s.dur * ppm - 2), k = KIND[s.kind] || KIND.custom;
      h += '<div class="blk ' + (s.done ? 'done ' : '') + (s.pinned ? 'pinned' : '') + '" data-sid="' + s.id + '" style="--c:' + subColor(s) + ';top:' + top + 'px;height:' + ht + 'px">' +
        '<span class="ico">' + (s.done ? ic('check') : ic(k.i)) + '</span><b>' + esc(title(s)) + '</b>' + (ht > 38 ? '<span class="bm">' + hm(s.start) + '–' + hm(s.start + s.dur) + ' · ' + k.n + '</span>' : '') + '</div>';
    });
    if (d === today) { const nm = nowMin(); if (nm >= lo && nm <= hi) h += '<div class="nowline" data-t="' + hm(nm) + '" style="top:' + ((nm - lo) * ppm) + 'px"></div>'; }
    h += '</div>';
  });
  return h + '</div></div></div><p class="muted tiny" style="margin:12px 6px">💡 Bloky môžeš ťahať myšou na iný deň a čas (pripnú sa). Klikni na prázdne miesto pre nový blok, na dátum pre nastavenie dňa.</p>';
}
function monthHtml() {
  const first = parse(ui.anchor); first.setDate(1);
  const start = mondayOf(ymd(first)), today = TD(), curM = first.getMonth();
  let h = '<div class="month">' + DS.map(d => '<div class="mh">' + d + '</div>').join('');
  for (let i = 0; i < 42; i++) {
    const d = add(start, i), pd = parse(d);
    if (i >= 35 && pd.getMonth() !== curM) break;
    const ss = st.sessions.filter(s => s.date === d);
    const perSub = {};
    ss.forEach(s => { perSub[s.subjectId] = (perSub[s.subjectId] || 0) + s.dur; });
    h += '<div class="mc ' + (pd.getMonth() !== curM ? 'out ' : '') + (d === today ? 'today' : '') + '" data-act="openDay" data-date="' + d + '"><span class="n">' + pd.getDate() + '</span>' +
      st.subjects.filter(s => s.exam === d).map(s => '<span class="pill exam">🎓 ' + esc(s.name) + '</span>').join('') +
      Object.keys(perSub).slice(0, 3).map(sid => { const sb = getSubj(sid); return '<span class="pill" style="--c:' + (sb ? colorOf(sb.color) : '#888') + '">' + (sb ? esc(sb.name) : 'Blok') + ' · ' + fmtMin(perSub[sid]) + '</span>'; }).join('') + '</div>';
  }
  return h + '</div>';
}

/* =====================================================================
   VIEW: PREDMETY
   ===================================================================== */
function viewSubjects() {
  const today = TD();
  const head = '<div class="page-head"><div><p class="eyebrow">Učivo a skúšky</p><h1>Predmety</h1></div><div class="head-actions"><button class="btn" data-act="preset" data-id="micro">' + ic('grad') + 'Mikrobiológia</button><button class="btn primary" data-act="addSubject">' + ic('plus') + 'Nový predmet</button></div></div>';
  if (!st.subjects.length) return head + '<div class="card empty"><div class="big">📚</div><h3>Zatiaľ žiadne predmety</h3><p>Pridaj predmet, dátum skúšky a témy.</p><button class="btn primary" data-act="addSubject">' + ic('plus') + 'Pridať predmet</button> <button class="btn" data-act="demo">Ukážka</button></div>';
  const subs = st.subjects.slice().sort((a, b) => (a.exam || '9').localeCompare(b.exam || '9'));
  return head + '<div class="subj-grid stagger">' + subs.map((sb, si) => {
    const col = colorOf(sb.color), ts = topicsOf(sb.id), b = plan.bySubj[sb.id], rd = readiness(sb.id);
    const dl = sb.exam ? diff(today, sb.exam) : null;
    const totMin = ts.reduce((a, t) => a + topicNeed(t), 0);
    return '<article class="card scard lift" style="--c:' + col + ';--i:' + si + '"><div class="scard-top"><div class="r1"><div><h3>' + esc(sb.name) + '</h3><div class="ex">' +
      (sb.exam ? '<span class="chip">🎓 ' + fShort(sb.exam) + ' · ' + hm(sb.examTime || 540) + '</span><span class="chip ' + (dl <= 3 ? '' : '') + '">' + (dl < 0 ? 'po skúške' : dl === 0 ? 'dnes!' : 'o ' + dl + ' d') + '</span>' : '<span class="chip">bez dátumu</span>') +
      '<span class="chip">' + ts.length + ' tém · ' + fmtMin(totMin) + '</span></div></div><button class="icon-btn sm" data-act="editSubject" data-id="' + sb.id + '" title="Upraviť">' + ic('edit') + '</button></div>' +
      '<div class="pbar"><i class="ghost" data-w="' + (b ? b.proj : 0) + '"></i><i data-w="' + rd + '"></i></div>' +
      '<div class="small" style="margin-top:8px;display:flex;justify-content:space-between"><span>Pripravenosť <b>' + rd + ' %</b></span><span>' + (b ? (b.left > 0 ? '<span class="late">chýba ' + fmtMin(b.left) + '</span>' : 'na skúške ≈ <b>' + b.proj + ' %</b>') : '') + '</span></div></div>' +
      '<div class="tl">' + (ts.length ? ts.map(t => topicRow(t, col)).join('') : '<div class="empty" style="padding:18px"><p style="margin:0">Pridaj prvé témy ↓</p></div>') +
      '<div class="quick" style="margin-top:10px"><input class="inp" placeholder="Nová téma… (Enter)" data-quick="' + sb.id + '"><button class="icon-btn" data-act="addTopic" data-id="' + sb.id + '" title="Podrobne">' + ic('plus') + '</button></div></div></article>';
  }).join('') + '</div>';
}
function topicRow(t, col) {
  const b = plan.byTopic[t.id];
  return '<div class="trow" data-act="editTopic" data-id="' + t.id + '"><div class="nm"><span>' + esc(t.name) + '</span></div>' +
    '<div class="mt" style="display:flex;gap:10px;align-items:center"><span class="dots5" style="--c:' + col + '">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (i <= t.difficulty ? 'on' : '') + '"></i>').join('') + '</span>' + fmtMin(topicNeed(t)) +
    '<span class="acts"><button class="icon-btn sm" data-act="delTopic" data-id="' + t.id + '" title="Odstrániť">' + ic('trash') + '</button></span></div>' +
    '<div class="pbar" style="--c:' + col + '"><i class="ghost" data-w="' + (b ? b.proj : 0) + '"></i><i data-w="' + Math.round(t.mastery || 0) + '"></i></div></div>';
}

/* =====================================================================
   VIEW: ŠTATISTIKY
   ===================================================================== */
function viewStats() {
  const today = TD();
  const head = '<div class="page-head"><div><p class="eyebrow">Tvoj pokrok</p><h1>Štatistiky</h1></div></div>';
  const done = st.sessions.filter(s => s.done);
  const total = done.reduce((a, s) => a + s.dur, 0);
  const week = doneMin(add(today, -6), today);
  const dueSoFar = st.sessions.filter(s => s.date <= today && s.auto !== false);
  const rate = dueSoFar.length ? Math.round(done.length / Math.max(1, dueSoFar.length) * 100) : 0;
  const days = [...Array(14)].map((_, i) => add(today, i - 13));
  const mins = days.map(d => doneMin(d, d)), plannedD = days.map(d => st.sessions.filter(s => s.date === d).reduce((a, s) => a + s.dur, 0));
  const mx = Math.max(60, ...mins, ...plannedD);
  const bars = days.map((d, i) => '<div class="bar-col ' + (d === today ? 'today' : '') + '"><em>' + (mins[i] ? Math.round(mins[i] / 6) / 10 + 'h' : '') + '</em><div class="b ' + (mins[i] ? 'has' : '') + '" data-h="' + Math.round(mins[i] / mx * 100) + '"></div><span>' + DS[dow(d)] + '</span></div>').join('');
  const kinds = {}; done.forEach(s => kinds[s.kind] = (kinds[s.kind] || 0) + s.dur);
  const heat = st.subjects.map(sb => '<div style="margin-bottom:16px"><div class="legend"><span style="--c:' + colorOf(sb.color) + '"><i></i><b>' + esc(sb.name) + '</b></span><span class="muted">' + readiness(sb.id) + ' % hotovo</span></div><div class="heat" style="--c:' + colorOf(sb.color) + '">' +
    topicsOf(sb.id).map(t => '<i style="--m:' + Math.round(t.mastery || 0) + '" title="' + esc(t.name) + ': ' + Math.round(t.mastery || 0) + ' %"></i>').join('') + '</div></div>').join('') || '<p class="muted">Zatiaľ nič na zobrazenie.</p>';
  return head + '<div class="grid3 gap stagger"><div class="card stat"><div class="v" data-count="' + Math.round(total / 6) / 10 + '">0</div><div class="k">odučených hodín celkom</div></div>' +
    '<div class="card stat"><div class="v" data-count="' + streak() + '">0</div><div class="k">dní v rade</div></div>' +
    '<div class="card stat"><div class="v" data-count="' + rate + '" data-suffix=" %">0</div><div class="k">splnenie plánu · ' + fmtMin(week) + ' za 7 dní</div></div></div>' +
    '<div class="grid2"><section class="card"><h2>Posledných 14 dní</h2><div class="bars">' + bars + '</div></section>' +
    '<section class="card"><h2>Čo si robil</h2>' + (Object.keys(kinds).length ? Object.keys(kinds).map(k => '<div style="margin-bottom:12px"><div class="small" style="display:flex;justify-content:space-between"><span>' + KIND[k].e + ' ' + KIND[k].n + '</span><b>' + fmtMin(kinds[k]) + '</b></div><div class="pbar" style="--c:var(--ink)"><i data-w="' + Math.round(kinds[k] / total * 100) + '"></i></div></div>').join('') : '<p class="muted">Dokonči prvý blok a uvidíš štatistiky.</p>') + '</section></div>' +
    '<section class="card"><h2>Mapa zvládnutia tém</h2><p class="muted small" style="margin-top:-8px">Tmavšie = lepšie zvládnuté. Cieľ je vyfarbiť všetko pred skúškou.</p>' + heat + '</section>';
}

/* =====================================================================
   VIEW: NASTAVENIA
   ===================================================================== */
function switchEl(on, act, extra) { return '<button class="switch ' + (on ? 'on' : '') + '" data-act="' + act + '" ' + (extra || '') + ' role="switch" aria-checked="' + !!on + '"></button>'; }
function segEl(opts, cur, act, key) { return '<div class="seg">' + opts.map(o => '<button class="' + (String(cur) === String(o[0]) ? 'on' : '') + '" data-act="' + act + '" data-k="' + key + '" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>'; }
function viewSettings() {
  const S = st.settings, conn = GCal.isConnected();
  const head = '<div class="page-head"><div><p class="eyebrow">Prispôsob si to</p><h1>Nastavenia</h1></div></div>';
  const origin = location.origin === 'null' ? '(otvor appku cez http://localhost:5173)' : location.origin;
  const weekRows = DAYS.map((d, i) => '<div class="dayrow"><span>' + d + '</span><input type="range" min="0" max="600" step="15" value="' + S.weekMin[i] + '" data-wk="' + i + '" style="--p:' + (S.weekMin[i] / 6) + '%"><output id="wk' + i + '">' + (S.weekMin[i] ? fmtMin(S.weekMin[i]) : 'voľno') + '</output></div>').join('');
  const wb = (st.weeklyBusy || []).map(b => '<div class="setrow"><div class="lbl"><b>' + esc(b.title || 'Pevný rozvrh') + '</b><small>' + DAYS[b.dow] + ' · ' + hm(b.start) + '–' + hm(b.end) + '</small></div><button class="icon-btn sm" data-act="delWeekly" data-id="' + b.id + '">' + ic('trash') + '</button></div>').join('');
  return head +
    '<h3 class="group-title">Môj čas na učenie</h3><div class="group"><div class="setrow col"><div class="lbl"><b>Čas na učenie denne</b><small>Plánovač nikdy nepresiahne tento limit.</small></div><div style="display:grid;grid-template-columns:1fr 90px;gap:14px;align-items:center"><input type="range" min="30" max="720" step="15" value="' + Math.max.apply(null, S.weekMin.concat([60])) + '" data-daily style="--p:' + ((Math.max.apply(null, S.weekMin.concat([60])) - 30) / 690 * 100) + '%"><output id="daily-o" style="text-align:right;font-weight:600">' + fmtMin(Math.max.apply(null, S.weekMin.concat([60]))) + '</output></div></div>' +
    '<div class="setrow"><div class="lbl"><b>Kedy sa najlepšie učíš?</b><small>Plánuje sa len do tohto okna</small></div><div class="ctl">' + segEl([['morning', '🌅 Ráno'], ['day', '☀️ Cez deň'], ['eve', '🌙 Večer']], S.chrono, 'chrono', 'chrono') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Okno učenia</b></div><div class="ctl" style="display:flex;gap:8px;align-items:center"><input type="time" class="inp" style="width:auto" value="' + hm(S.dayStart) + '" data-time="dayStart"> – <input type="time" class="inp" style="width:auto" value="' + hm(S.dayEnd) + '" data-time="dayEnd"></div></div></div>' +
    '<h3 class="group-title">Ako sa učiť (veda o učení)</h3><div class="group">' +
    '<div class="setrow"><div class="lbl"><b>Dĺžka bloku</b><small>25–50 min je ideálne pre sústredenie</small></div><div class="ctl">' + segEl([[25, '25'], [45, '45'], [60, '60'], [90, '90']], S.sessionLen, 'setS', 'sessionLen') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Prestávka medzi blokmi</b></div><div class="ctl">' + segEl([[5, '5'], [10, '10'], [15, '15'], [20, '20']], S.breakLen, 'setS', 'breakLen') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Rezerva pred skúškou</b><small>Posledné dni sa už len opakuje a robia sa skúšobné testy</small></div><div class="ctl"><div class="stepper"><button data-act="stepS" data-k="buffer" data-d="-1">−</button><b>' + S.buffer + (S.buffer === 1 ? ' deň' : S.buffer < 5 && S.buffer > 1 ? ' dni' : ' dní') + '</b><button data-act="stepS" data-k="buffer" data-d="1">+</button></div></div></div>' +
    '<div class="setrow"><div class="lbl"><b>Rozložené opakovanie</b><small>Opakovanie po 1, 3, 7 a 14 dňoch – tak si to zapamätáš naozaj</small></div><div class="ctl">' + switchEl(S.spaced, 'togS', 'data-k="spaced"') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Tempo</b><small>„Rovnomerne“ šetrí sily, „Čo najskôr“ nechá viac voľných dní na konci</small></div><div class="ctl">' + segEl([['even', 'Rovnomerne'], ['fast', 'Čo najskôr']], S.pace, 'setS', 'pace') + '</div></div></div>' +
    '<h3 class="group-title">Pevný rozvrh (prednášky, cvičenia, práca)</h3><div class="group">' + wb +
    '<div class="setrow col"><div class="row3" style="grid-template-columns:1.3fr 1fr 1fr"><select class="inp" id="wb-dow">' + DAYS.map((d, i) => '<option value="' + i + '">' + d + '</option>').join('') + '</select><input type="time" class="inp" id="wb-s" value="08:00"><input type="time" class="inp" id="wb-e" value="10:00"></div>' +
    '<div style="display:flex;gap:10px"><input class="inp" id="wb-t" placeholder="Názov (napr. Prednáška)"><button class="btn primary" data-act="addWeekly">' + ic('plus') + 'Pridať</button></div></div></div>' +
    '<h3 class="group-title">Google Kalendár</h3><div class="group">' +
    (location.protocol === 'file:' ? '<div class="warn-box">Google prihlásenie nefunguje zo súboru (file://). Spusti appku cez <b>start.command</b> (otvorí http://localhost:5173) alebo príkaz <code>python3 -m http.server 5173</code>.</div>' : '') +
    '<div class="setrow"><div class="lbl"><b>Stav</b><small>' + (conn ? 'Pripojené – môžeš importovať obsadený čas a odosielať plán' : 'Pripoj kalendár, aby sa plán vyhýbal tvojim udalostiam') + '</small></div><div class="ctl">' + (conn ? '<span class="chip" style="background:#d6efd0;color:#1f5a16">● Pripojené</span>' : '<span class="chip">Nepripojené</span>') + '</div></div>' +
    '<div class="setrow col"><label class="field" style="margin:0"><span>Google OAuth Client ID</span><input class="inp" id="gcid" placeholder="123456-abc.apps.googleusercontent.com" value="' + esc(S.gClientId) + '"></label>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap">' + (conn ? '<button class="btn danger" data-act="gDisconnect">Odpojiť</button>' : '<button class="btn primary" data-act="gConnect">' + ic('link') + 'Pripojiť Google Kalendár</button><button class="btn" data-act="wizard">Sprievodca</button>') +
    '<button class="btn" data-act="gImport" ' + (conn ? '' : 'disabled') + '>' + ic('download') + 'Načítať obsadený čas</button><button class="btn" data-act="gPush" ' + (conn ? '' : 'disabled') + '>' + (ui.syncing ? '<span class="spin"></span>' : ic('upload')) + 'Odoslať plán do kalendára</button></div></div>' +
    '<div class="setrow"><div class="lbl"><b>Automatická synchronizácia</b><small>Po každej zmene plánu sa kalendár aktualizuje sám</small></div><div class="ctl">' + switchEl(S.gAuto, 'togS', 'data-k="gAuto"') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Bez prihlásenia: súbor .ics</b><small>Stiahni a importuj do Google / Apple Kalendára (Nastavenia → Importovať)</small></div><div class="ctl"><button class="btn" data-act="exportICS">' + ic('download') + 'Stiahnuť .ics</button></div></div>' +
    '<details class="help"><summary>Ako získať Client ID (3 minúty, zadarmo)</summary><ol><li>Choď na <code>console.cloud.google.com</code> → vytvor nový projekt.</li><li><b>APIs &amp; Services → Library</b> → zapni <b>Google Calendar API</b>.</li><li><b>OAuth consent screen</b> → External → doplň názov, pridaj svoj e-mail ako <b>Test user</b>.</li><li><b>Credentials → Create credentials → OAuth client ID → Web application</b>.</li><li>Do <b>Authorized JavaScript origins</b> vlož: <code>' + esc(origin) + '</code></li><li>Skopíruj Client ID sem a klikni na „Pripojiť“.</li></ol></details></div>' +
    '<h3 class="group-title">Zvuk a vzhľad</h3><div class="group">' +
    '<div class="setrow"><div class="lbl"><b>Zvukové efekty</b><small>Jemné zvuky pri klikoch, dokončení a časovači</small></div><div class="ctl">' + switchEl(S.sound, 'togS', 'data-k="sound"') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Hlasitosť</b></div><div class="ctl" style="width:200px"><input type="range" min="0" max="100" value="' + Math.round(S.volume * 100) + '" data-vol style="--p:' + Math.round(S.volume * 100) + '%"></div></div>' +
    '<div class="setrow"><div class="lbl"><b>Zvuk na sústredenie</b><small>Hrá počas fokus režimu</small></div><div class="ctl">' + segEl([['off', 'Vypnuté'], ['brown', 'Hnedý šum'], ['rain', 'Dážď']], S.ambient, 'setS', 'ambient') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Vzhľad</b></div><div class="ctl">' + segEl([['auto', 'Auto'], ['light', 'Svetlý'], ['dark', 'Tmavý']], S.theme, 'setS', 'theme') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Animácie a konfety</b></div><div class="ctl">' + switchEl(S.motion !== false, 'togS', 'data-k="motion"') + '</div></div>' +
    '<div class="setrow"><div class="lbl"><b>Tvoje meno</b><small>Zobrazí sa v pozdrave</small></div><div class="ctl"><input class="inp" style="width:170px" id="uname" value="' + esc(st.name) + '" placeholder="Meno"></div></div></div>' +
    '<h3 class="group-title">Údaje</h3><div class="group"><div class="setrow"><div class="lbl"><b>Záloha</b><small>Všetko je uložené len v tomto prehliadači</small></div><div class="ctl" style="display:flex;gap:8px"><button class="btn" data-act="exportJSON">' + ic('download') + 'Export</button><button class="btn" data-act="importJSON">' + ic('upload') + 'Import</button></div></div>' +
    '<div class="setrow"><div class="lbl"><b>Ukážkové dáta</b><small>Nahradí aktuálne dáta ukážkou</small></div><div class="ctl"><button class="btn" data-act="demo">' + ic('sparkle') + 'Načítať</button></div></div>' +
    '<div class="setrow"><div class="lbl"><b>Zmazať všetko</b></div><div class="ctl"><button class="btn danger" data-act="resetAll">' + ic('trash') + 'Resetovať</button></div></div></div>' +
    '<input type="file" id="importFile" accept=".json" class="hide">';
}
const VIEWS = { today: viewToday, plan: viewPlan, subjects: viewSubjects, stats: viewStats, settings: viewSettings };

/* =====================================================================
   SHEETS
   ===================================================================== */
const sheetRoot = q('#sheet-root');
let sheetOpen = false;
function openSheet(html, wide) {
  clearTimeout(openSheet.t);
  sheetRoot.innerHTML = '<div class="backdrop" data-act="closeSheet"></div><div class="sheet ' + (wide ? 'wide' : '') + '" role="dialog">' + html + '</div>';
  void sheetRoot.offsetWidth;
  sheetRoot.classList.add('show'); sheetOpen = true; Snd.play('open');
  const f = q('[autofocus], .inp', sheetRoot); if (f && matchMedia('(pointer:fine)').matches) setTimeout(() => f.focus(), 250);
  qa('input[type=range]', sheetRoot).forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
}
function closeSheet(silent) {
  if (!sheetOpen) return;
  sheetOpen = false; sheetRoot.classList.remove('show'); if (!silent) Snd.play('close');
  clearTimeout(openSheet.t); openSheet.t = setTimeout(() => { if (!sheetOpen) sheetRoot.innerHTML = ''; }, 420);
}
const X = '<button class="icon-btn sm x" data-act="closeSheet" aria-label="Zavrieť">' + ic('x') + '</button>';
const val = n => { const e = q('[name="' + n + '"]', sheetRoot); return e ? e.value : ''; };
const stepperHtml = (id, v, min, max, step, unit) => '<div class="stepper"><button type="button" data-act="step" data-t="' + id + '" data-d="-' + step + '">−</button><b id="' + id + '-o">' + fmtH(v) + '</b><button type="button" data-act="step" data-t="' + id + '" data-d="' + step + '">+</button></div>' +
  '<input type="hidden" name="' + id + '" id="' + id + '" value="' + v + '" data-min="' + min + '" data-max="' + max + '">';

function subjectSheet(id, pre) {
  const sb = id ? getSubj(id) : null;
  const d = sb || { name: (pre && pre.name) || '', color: (pre && pre.color) || PAL[st.subjects.length % PAL.length].id, exam: add(TD(), 21), examTime: 540 };
  openSheet(X + '<h2>' + (sb ? 'Upraviť predmet' : 'Nový predmet') + '</h2><p class="sub">' + (sb ? 'Zmeny sa hneď premietnu do plánu.' : 'Názov, farba, dátum skúšky – a rovno aj témy.') + '</p>' +
    '<label class="field"><span>Názov predmetu</span><input class="inp" name="name" value="' + esc(d.name) + '" placeholder="napr. Anatómia" autofocus></label>' +
    '<div class="field"><span>Farba</span><div class="swatches">' + PAL.map(p => '<button type="button" class="sw ' + (p.id === d.color ? 'on' : '') + '" style="--c:' + p.c + '" data-act="pickColor" data-v="' + p.id + '" title="' + p.n + '"></button>').join('') + '</div><input type="hidden" name="color" value="' + d.color + '"></div>' +
    '<div class="row2"><label class="field"><span>Dátum skúšky</span><input type="date" class="inp" name="exam" value="' + (d.exam || '') + '"></label><label class="field"><span>Čas skúšky</span><input type="time" class="inp" name="examTime" value="' + hm(d.examTime || 540) + '"></label></div>' +
    (sb ? '' : '<label class="field"><span>Témy – jedna na riadok (voliteľné)</span><textarea class="inp" name="topics" placeholder="Kostra a kĺby – 3h&#10;Svaly hornej končatiny – 2h&#10;Srdce">' + esc(pre ? pre.topics : '') + '</textarea></label>' +
      '<div class="field"><span>Predvolený odhad času na tému</span>' + stepperHtml('hours', pre ? pre.hours : 2, 0.5, 20, 0.5) + '</div>') +
    '<div class="foot">' + (sb ? '<button class="btn danger sp" data-act="delSubject" data-id="' + sb.id + '">' + ic('trash') + 'Odstrániť</button>' : '') + '<button class="btn" data-act="closeSheet">Zrušiť</button><button class="btn primary" data-act="saveSubject" data-id="' + (sb ? sb.id : '') + '">Uložiť</button></div>');
}
function parseTopics(text, defH) {
  return text.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    l = l.replace(/^[-•*\d.)\s]+(?=\S)/, m => /^\d+[.)]\s/.test(m) || /^[-•*]/.test(m) ? '' : m);
    const m = l.match(/^(.*?)[\s;|,–-]+(\d+(?:[.,]\d+)?)\s*h(?:od)?\.?$/i);
    if (m && m[1].trim()) return { name: m[1].trim(), minutes: Math.round(parseFloat(m[2].replace(',', '.')) * 60) };
    return { name: l, minutes: Math.round(defH * 60) };
  });
}
function newTopic(sid, name, minutes, diff_, known) {
  const k = known || 0;
  return { id: uid(), subjectId: sid, name, minutes: minutes || 120, difficulty: diff_ || 3, known: k, m0: Math.round(k * .6), mastery: Math.round(k * .6), learnDone: 0, reviewsDone: 0, lastStudy: null, extra: 0 };
}
function topicSheet(id, sid) {
  const t = id ? getTopic(id) : null;
  const d = t || { name: '', minutes: 120, difficulty: 3, known: 0, subjectId: sid };
  const sb = getSubj(d.subjectId);
  openSheet(X + '<h2>' + (t ? 'Upraviť tému' : 'Nová téma') + '</h2><p class="sub">' + (sb ? esc(sb.name) : '') + '</p>' +
    '<label class="field"><span>Názov témy</span><input class="inp" name="name" value="' + esc(d.name) + '" placeholder="napr. Srdce a cievy" autofocus></label>' +
    '<div class="field"><span>Koľko hodín ti to zaberie, kým sa to naučíš?</span>' + stepperHtml('hours', d.minutes / 60, 0.5, 30, 0.5) + '</div>' +
    '<div class="field"><span>Náročnosť</span><div class="diff">' + [1, 2, 3, 4, 5].map(i => '<button type="button" class="' + (i === d.difficulty ? 'on' : '') + '" data-act="pickDiff" data-v="' + i + '">' + DIFFN[i] + '</button>').join('') + '</div><input type="hidden" name="difficulty" value="' + d.difficulty + '"></div>' +
    '<div class="field"><span>Koľko už vieš? <b id="known-o">' + d.known + ' %</b></span><input type="range" min="0" max="100" step="5" name="known" value="' + d.known + '" data-out="known-o" data-fmt="pct"></div>' +
    '<p class="muted small" id="tp-prev"></p>' +
    '<div class="foot">' + (t ? '<button class="btn danger sp" data-act="delTopic" data-id="' + t.id + '" data-close="1">' + ic('trash') + '</button>' : '') + '<button class="btn" data-act="closeSheet">Zrušiť</button><button class="btn primary" data-act="saveTopic" data-id="' + (t ? t.id : '') + '" data-sid="' + d.subjectId + '">Uložiť</button></div>');
  topicPreview();
}
function topicPreview() {
  const el = q('#tp-prev'); if (!el) return;
  const need = topicNeed({ minutes: +val('hours') * 60, difficulty: +val('difficulty') || 3, known: +val('known') || 0 });
  el.innerHTML = '📐 Plánovač si na túto tému vyhradí asi <b>' + fmtMin(need) + '</b> učenia + opakovania.';
}
function sessionSheet(id) {
  const s = getSess(id); if (!s) return;
  const sb = getSubj(s.subjectId), k = KIND[s.kind] || KIND.custom, t = getTopic(s.topicId);
  openSheet(X + '<div style="display:flex;gap:10px;align-items:center;margin-bottom:6px"><span class="chip" style="--c:' + subColor(s) + ';background:color-mix(in oklab,var(--c) 45%,var(--mix))">' + ic(k.i) + k.n + '</span>' + (s.pinned ? '<span class="chip">' + ic('pin') + 'Pripnuté</span>' : '<span class="chip">⚙️ Automatické</span>') + (s.done ? '<span class="chip" style="background:#d6efd0;color:#1f5a16">✓ Hotovo</span>' : '') + '</div>' +
    '<h2>' + esc(title(s)) + '</h2><p class="sub">' + (sb ? esc(sb.name) : 'Bez predmetu') + (t ? ' · zvládnuté ' + Math.round(t.mastery || 0) + ' %' : '') + '</p>' +
    (s.kind === 'custom' ? '<label class="field"><span>Názov</span><input class="inp" name="title" value="' + esc(s.title || '') + '"></label>' : '') +
    '<div class="row3"><label class="field"><span>Dátum</span><input type="date" class="inp" name="date" value="' + s.date + '"></label><label class="field"><span>Začiatok</span><input type="time" class="inp" name="start" step="300" value="' + hm(s.start) + '"></label><label class="field"><span>Dĺžka (min)</span><input type="number" class="inp" name="dur" min="5" max="300" step="5" value="' + s.dur + '"></label></div>' +
    '<p class="muted small">Ak čas zmeníš, blok sa pripne a plán sa okolo neho preusporiada.</p>' +
    '<div class="foot">' + '<button class="btn danger sp" data-act="delSession" data-id="' + s.id + '">' + ic('trash') + (s.auto && !s.pinned ? 'Vynechať' : 'Odstrániť') + '</button>' +
    (s.done ? '<button class="btn" data-act="toggleDone" data-id="' + s.id + '" data-close="1">Zrušiť hotovo</button>' : '<button class="btn" data-act="toggleDone" data-id="' + s.id + '" data-close="1">' + ic('check') + 'Hotovo</button><button class="btn pink" data-act="focus" data-id="' + s.id + '" data-close="1">' + ic('play') + 'Spustiť</button>') +
    '<button class="btn primary" data-act="saveSession" data-id="' + s.id + '">Uložiť</button></div>');
}
function blockSheet(date, start) {
  const topics = st.topics.filter(t => getSubj(t.subjectId));
  const opts = st.subjects.map(sb => '<optgroup label="' + esc(sb.name) + '">' + topicsOf(sb.id).map(t => '<option value="' + t.id + '">' + esc(t.name) + '</option>').join('') + '</optgroup>').join('');
  openSheet(X + '<h2>Nový blok</h2><p class="sub">Pridaj vlastný blok učenia alebo označ čas, kedy nemáš čas.</p>' +
    '<div class="field"><div class="seg" id="bk-seg"><button type="button" class="on" data-act="bkKind" data-v="learn">📚 Učenie</button><button type="button" data-act="bkKind" data-v="review">🔁 Opakovanie</button><button type="button" data-act="bkKind" data-v="custom">⭐ Vlastný</button><button type="button" data-act="bkKind" data-v="busy">⛔ Obsadené</button></div><input type="hidden" name="kind" value="learn"></div>' +
    '<label class="field" id="bk-topic"><span>Téma</span><select class="inp" name="topic">' + (topics.length ? opts : '<option value="">(najprv pridaj témy)</option>') + '</select></label>' +
    '<label class="field hide" id="bk-title"><span>Názov</span><input class="inp" name="title" placeholder="napr. Cvičenie / Lekár"></label>' +
    '<div class="row3"><label class="field"><span>Dátum</span><input type="date" class="inp" name="date" value="' + (date || TD()) + '"></label><label class="field"><span>Začiatok</span><input type="time" class="inp" name="start" step="300" value="' + hm(start != null ? start : Math.max(st.settings.dayStart, Math.ceil((nowMin() + 15) / 15) * 15)) + '"></label><label class="field"><span>Dĺžka (min)</span><input type="number" class="inp" name="dur" min="5" max="480" step="5" value="45"></label></div>' +
    '<div class="foot"><button class="btn" data-act="closeSheet">Zrušiť</button><button class="btn primary" data-act="saveBlock">Pridať</button></div>');
}
function busySheet(id) {
  const b = st.busy.find(x => x.id === id); if (!b) return;
  openSheet(X + '<h2>Obsadený čas</h2><p class="sub">Plán sa tomuto času vyhne.</p><label class="field"><span>Názov</span><input class="inp" name="title" value="' + esc(b.title || '') + '"></label>' +
    '<div class="row3"><label class="field"><span>Dátum</span><input type="date" class="inp" name="date" value="' + b.date + '"></label><label class="field"><span>Od</span><input type="time" class="inp" name="start" value="' + hm(b.start) + '"></label><label class="field"><span>Do</span><input type="time" class="inp" name="end" value="' + hm(b.end) + '"></label></div>' +
    '<div class="foot"><button class="btn danger sp" data-act="delBusy" data-id="' + id + '">' + ic('trash') + 'Odstrániť</button><button class="btn" data-act="closeSheet">Zrušiť</button><button class="btn primary" data-act="saveBusy" data-id="' + id + '">Uložiť</button></div>');
}
function daySheet(date) {
  const list = st.sessions.filter(s => s.date === date).sort((a, b) => a.start - b.start), S = st.settings;
  const cur = S.dayMin[date] != null ? S.dayMin[date] : S.weekMin[dow(date)];
  openSheet(X + '<h2 class="cap">' + fLong(date) + '</h2><p class="sub">' + (st.subjects.filter(s => s.exam === date).map(s => '🎓 Skúška: ' + esc(s.name)).join(' · ') || 'Prehľad blokov v tento deň.') + '</p>' +
        '<div class="stagger">' + (list.length ? list.map(sessRow).join('') : '<div class="empty" style="padding:20px"><p style="margin:0">Žiadne bloky v tento deň</p></div>') + '</div>' +
    '<div class="foot"><button class="btn sp" data-act="dayOff" data-date="' + date + '">😴 Voľný deň</button><button class="btn" data-act="addBlockDate" data-date="' + date + '">' + ic('plus') + 'Pridať blok</button><button class="btn primary" data-act="closeSheet">Hotovo</button></div>', true);
}
function optimizeSheet() {
  const r = Sc.suggest(st, new Date());
  const base = r.base;
  const row = (o, i) => '<div class="sugg ' + (i === 0 ? 'best' : '') + '"><div class="t"><b>' + o.title + (i === 0 ? ' ✨' : '') + '</b><small>' + o.desc + '</small></div><div class="res"><b>' + Math.floor(o.cov * 100 + 1e-9) + ' % · ' + o.proj + ' %</b>pokrytie · pripravenosť</div><button class="btn sm ' + (i === 0 ? 'primary' : '') + '" data-act="applySugg" data-i="' + i + '">Použiť</button></div>';
  window.__sugg = r.options;
  openSheet(X + '<h2>Ako to stihnúť na 100 %</h2><p class="sub">Teraz: pokrytie <b>' + Math.floor(base.coverage * 100 + 1e-9) + ' %</b>, predpoklad na skúške <b>' + base.proj + ' %</b>' + (base.left > 0 ? ' · chýba ' + fmtMin(base.left) : '') + '</p>' +
    (r.options.length ? r.options.map(row).join('') : '<div class="empty" style="padding:20px"><div class="big">🎉</div><h3>Lepšie to už nejde</h3><p>Tvoj plán je optimálny. Drž sa ho!</p></div>') +
    (!r.reachable && r.options.length ? '<p class="muted small">Ani s ďalším časom sa nedostaneš na 90 %+ – opakovanie potrebuje odstup dní. Skús začať skôr, zjednodušiť témy alebo presunúť skúšku.</p>' : '') +
    '<div class="foot"><button class="btn primary" data-act="closeSheet">Zavrieť</button></div>', true);
}

/* =====================================================================
   AKCIE
   ===================================================================== */
function applyDone(s, rating) {
  const mult = { hard: .45, ok: 1, great: 1.2 }[rating] || 1;
  s.done = true; s.rating = rating; s.gain = 0; s.extra = 0; s.gainAll = 0;
  const t = s.topicId && getTopic(s.topicId);
  if (t) {
    t.lastStudy = s.date; let g = 0;
    if (s.kind === 'learn') { t.learnDone = (t.learnDone || 0) + s.dur; g = s.dur / topicNeed(t) * Math.max(0, 60 - (t.m0 || 0)) * mult; }
    else if (s.kind === 'review') { t.reviewsDone = (t.reviewsDone || 0) + 1; g = 10 * mult; }
    else if (s.kind === 'final') g = 6 * mult;
    if (rating === 'hard') { s.extra = 15; t.extra = (t.extra || 0) + 15; if (s.kind !== 'learn') g -= 3; }
    t.mastery = clamp((t.mastery || 0) + g, 0, 100); s.gain = g;
  } else if (s.kind === 'test') {
    const g = rating === 'hard' ? -2 : rating === 'great' ? 6 : 4; s.gainAll = g;
    topicsOf(s.subjectId).forEach(x => { x.mastery = clamp((x.mastery || 0) + g, 0, 100); if (rating === 'hard') x.extra = (x.extra || 0) + 10; });
    if (rating === 'hard') s.extra = 10;
  }
}
function revertDone(s) {
  const t = s.topicId && getTopic(s.topicId);
  if (t) {
    t.mastery = clamp((t.mastery || 0) - (s.gain || 0), 0, 100);
    if (s.kind === 'learn') t.learnDone = Math.max(0, (t.learnDone || 0) - s.dur);
    if (s.kind === 'review') t.reviewsDone = Math.max(0, (t.reviewsDone || 0) - 1);
    t.extra = Math.max(0, (t.extra || 0) - (s.extra || 0));
    const others = st.sessions.filter(x => x.done && x.id !== s.id && x.topicId === t.id).map(x => x.date).sort();
    t.lastStudy = others.length ? others[others.length - 1] : null;
  } else if (s.kind === 'test') {
    topicsOf(s.subjectId).forEach(x => { x.mastery = clamp((x.mastery || 0) - (s.gainAll || 0), 0, 100); x.extra = Math.max(0, (x.extra || 0) - (s.extra || 0)); });
  }
  s.done = false; s.rating = null; s.gain = 0; s.extra = 0; s.gainAll = 0;
}
function completeSession(id, rating, srcEl) {
  const s = getSess(id); if (!s || s.done) return;
  snap(); const wasDone = streakInfo().todayDone; applyDone(s, rating || 'ok');
  const today = TD(), todays = st.sessions.filter(x => x.date === today);
  const all = todays.length && todays.every(x => x.done);
  Snd.play(all ? 'big' : 'success');
  if (srcEl) burstAt(srcEl, all ? 110 : 36); else confetti(innerWidth / 2, innerHeight / 2, all ? 130 : 50);
  commit();
  { const sf = streakInfo(); if (!wasDone && sf.todayDone) setTimeout(() => streakFire(sf), 900); }
  toast(all ? 'Dnešný plán splnený! 🎉' : 'Skvelé! Ako ti to išlo?', {
    emoji: all ? '🏆' : '✅', dur: 6500,
    actions: all ? [] : [{ label: '😵 Ťažko', fn: () => rateSession(id, 'hard') }, { label: '🙂 Ok', fn: () => { } }, { label: '🤩 Skvele', fn: () => rateSession(id, 'great') }]
  });
}
function rateSession(id, rating) {
  const s = getSess(id); if (!s || !s.done) return;
  revertDone(s); applyDone(s, rating); Snd.play(rating === 'hard' ? 'pop' : 'success');
  toast(rating === 'hard' ? 'Rozumiem – pridal som tému na opakovanie.' : 'Úžasné, zaznamenané!', { emoji: rating === 'hard' ? '💪' : '🚀' });
  commit();
}
function uncomplete(id) { const s = getSess(id); if (!s || !s.done) return; snap(); revertDone(s); Snd.play('off'); commit(); }

function removeSessionRaw(s) { if (s.gcal) st.gOrphans.push(s.gcal); st.sessions = st.sessions.filter(x => x.id !== s.id); }

const A = {
  nav(el) { const v = el.dataset.v; if (ui.view === v) return; Snd.play('nav'); setView(v); },
  closeSheet() { closeSheet(); },
  replan() { Snd.play('sync'); const r = replan(true); save(); render(); toast('Plán prepočítaný', { emoji: '🔄' }); },
  demo() { snap(); loadDemo(); Snd.play('big'); confetti(innerWidth / 2, innerHeight / 3, 90); toast('Ukážkové dáta načítané', { emoji: '✨' }); setView('today'); },
  addSubject() { subjectSheet(); },
  preset(el) { subjectSheet(null, window.PRESETS[el.dataset.id]); toast('Nastav dátum skúšky a ulož', { emoji: '📅' }); },
  editSubject(el) { subjectSheet(el.dataset.id); },
  pickColor(el) { qa('.sw', sheetRoot).forEach(b => b.classList.toggle('on', b === el)); q('[name=color]', sheetRoot).value = el.dataset.v; Snd.play('pick'); },
  pickDiff(el) { qa('.diff button', sheetRoot).forEach(b => b.classList.toggle('on', b === el)); q('[name=difficulty]', sheetRoot).value = el.dataset.v; Snd.play('pick'); topicPreview(); },
  step(el) {
    const inp = q('#' + el.dataset.t, sheetRoot), d = parseFloat(el.dataset.d);
    const v = clamp(Math.round((parseFloat(inp.value) + d) * 100) / 100, +inp.dataset.min, +inp.dataset.max);
    inp.value = v; q('#' + el.dataset.t + '-o', sheetRoot).textContent = fmtH(v); Snd.play('tap'); topicPreview();
  },
  saveSubject(el) {
    const name = val('name').trim(); if (!name) { Snd.play('error'); const i = q('[name=name]', sheetRoot); i.focus(); i.style.borderColor = '#e5534b'; return; }
    snap();
    let sb = el.dataset.id ? getSubj(el.dataset.id) : null;
    if (!sb) { sb = { id: uid() }; st.subjects.push(sb); }
    Object.assign(sb, { name, color: val('color'), exam: val('exam') || null, examTime: unhm(val('examTime')) });
    if (!el.dataset.id) {
      const tx = val('topics'); if (tx.trim()) parseTopics(tx, +val('hours') || 2).forEach(p => st.topics.push(newTopic(sb.id, p.name, p.minutes)));
    }
    closeSheet(true); Snd.play('success'); commit(); toast('Predmet uložený', { emoji: '📚' });
  },
  delSubject(el) {
    const id = el.dataset.id; snap();
    st.sessions.filter(s => s.subjectId === id).forEach(removeSessionRaw);
    st.topics = st.topics.filter(t => t.subjectId !== id); st.subjects = st.subjects.filter(s => s.id !== id);
    closeSheet(true); Snd.play('delete'); commit(); undoToast('Predmet odstránený');
  },
  addTopic(el) { topicSheet(null, el.dataset.id); },
  editTopic(el, e) { if (e.target.closest('[data-act=delTopic]')) return; topicSheet(el.dataset.id); },
  saveTopic(el) {
    const name = val('name').trim(); if (!name) { Snd.play('error'); q('[name=name]', sheetRoot).focus(); return; }
    snap();
    const known = +val('known') || 0, mins = Math.round(+val('hours') * 60), df = +val('difficulty') || 3;
    if (el.dataset.id) {
      const t = getTopic(el.dataset.id), m0n = Math.round(known * .6);
      t.mastery = clamp((t.mastery || 0) + (m0n - (t.m0 || 0)), 0, 100); t.m0 = m0n;
      Object.assign(t, { name, minutes: mins, difficulty: df, known });
    } else st.topics.push(newTopic(el.dataset.sid, name, mins, df, known));
    closeSheet(true); Snd.play('success'); commit();
  },
  delTopic(el, e) {
    e && e.stopPropagation(); const id = el.dataset.id; snap();
    st.sessions.filter(s => s.topicId === id).forEach(removeSessionRaw); st.topics = st.topics.filter(t => t.id !== id);
    if (el.dataset.close) closeSheet(true); Snd.play('delete'); commit(); undoToast('Téma odstránená');
  },
  openSession(el) { sessionSheet(el.dataset.id); },
  toggleDone(el) {
    const id = el.dataset.id, s = getSess(id); if (!s) return;
    if (el.dataset.close) closeSheet(true);
    if (s.done) uncomplete(id); else completeSession(id, 'ok', el.classList.contains('chk') ? el : null);
  },
  saveSession(el) {
    const s = getSess(el.dataset.id); snap();
    const date = val('date') || s.date, start = clamp(unhm(val('start')), 0, 1435), dur = clamp(+val('dur') || s.dur, 5, 480);
    if (date !== s.date || start !== s.start || dur !== s.dur) s.pinned = true;
    Object.assign(s, { date, start, dur }); if (s.kind === 'custom') s.title = val('title');
    closeSheet(true); Snd.play('drop'); commit();
  },
  delSession(el) {
    const s = getSess(el.dataset.id); snap();
    if (s.auto && !s.pinned && !s.done) st.busy.push({ id: uid(), date: s.date, start: s.start, end: s.start + s.dur, title: 'Voľno', src: 'skip' });
    removeSessionRaw(s); closeSheet(true); Snd.play('delete'); commit(); undoToast(s.auto ? 'Vynechané – čas ostane voľný' : 'Blok odstránený');
  },
  focus(el) { if (el.dataset.close) closeSheet(true); startFocus(el.dataset.id); },
  addBlock() { blockSheet(); },
  addBlockDate(el) { blockSheet(el.dataset.date); },
  bkKind(el) {
    qa('#bk-seg button', sheetRoot).forEach(b => b.classList.toggle('on', b === el)); q('[name=kind]', sheetRoot).value = el.dataset.v; Snd.play('pick');
    const k = el.dataset.v; q('#bk-topic', sheetRoot).classList.toggle('hide', !(k === 'learn' || k === 'review')); q('#bk-title', sheetRoot).classList.toggle('hide', !(k === 'custom' || k === 'busy'));
  },
  saveBlock() {
    const kind = val('kind'), date = val('date'), start = unhm(val('start')), dur = clamp(+val('dur') || 45, 5, 480);
    snap();
    if (kind === 'busy') st.busy.push({ id: uid(), date, start, end: Math.min(1440, start + dur), title: val('title') || 'Obsadené', src: 'manual' });
    else if (kind === 'custom') st.sessions.push({ id: uid(), topicId: null, subjectId: null, date, start, dur, kind: 'custom', title: val('title') || 'Vlastný blok', done: false, pinned: true });
    else { const t = getTopic(val('topic')); if (!t) { Snd.play('error'); toast('Najprv pridaj tému', { emoji: '🤔' }); return; } st.sessions.push({ id: uid(), topicId: t.id, subjectId: t.subjectId, date, start, dur, kind, done: false, pinned: true }); }
    closeSheet(true); Snd.play('success'); if (date >= TD()) { ui.anchor = date; } commit();
  },
  openBusy(el, e) { e.stopPropagation(); busySheet(el.dataset.id); },
  saveBusy(el) { const b = st.busy.find(x => x.id === el.dataset.id); snap(); Object.assign(b, { title: val('title'), date: val('date'), start: unhm(val('start')), end: unhm(val('end')) }); closeSheet(true); Snd.play('drop'); commit(); },
  delBusy(el) { snap(); st.busy = st.busy.filter(x => x.id !== el.dataset.id); closeSheet(true); Snd.play('delete'); commit(); undoToast('Obsadený čas odstránený'); },
  openDay(el) { daySheet(el.dataset.date); },
  dayOff(el) { closeSheet(true); const d = el.dataset.date; snap(); st.settings.dayMin[d] = 0; Snd.play('off'); commit(); undoToast('Dnes voľno – plán sa prispôsobil'); },
  resetDay(el) { delete st.settings.dayMin[el.dataset.date]; closeSheet(true); Snd.play('tap'); commit(); },
  colClick(el, e) {
    if (e.target.closest('.blk') || e.target.closest('.dd')) return;
    const w = q('.wk'), lo = +w.dataset.lo, ppm = +w.dataset.ppm, y = e.clientY - el.getBoundingClientRect().top;
    blockSheet(el.dataset.date, clamp(Math.round((lo + y / ppm) / 15) * 15, 0, 1380));
  },
  calPrev() { ui.anchor = ui.cal === 'week' ? add(ui.anchor, -7) : ymd(new Date(parse(ui.anchor).getFullYear(), parse(ui.anchor).getMonth() - 1, 1)); Snd.play('nav'); ui.scroll = false; vt(render, true); },
  calNext() { ui.anchor = ui.cal === 'week' ? add(ui.anchor, 7) : ymd(new Date(parse(ui.anchor).getFullYear(), parse(ui.anchor).getMonth() + 1, 1)); Snd.play('nav'); ui.scroll = false; vt(render, false); },
  calToday() { ui.anchor = TD(); Snd.play('nav'); ui.scroll = true; vt(render, false); },
  calMode(el) { ui.cal = el.dataset.v; Snd.play('pick'); ui.scroll = true; render({ enter: true }); },
  optimize() { optimizeSheet(); },
  applySugg(el) {
    const o = window.__sugg[+el.dataset.i]; snap(); Object.assign(st.settings, JSON.parse(JSON.stringify(o.patch)));
    closeSheet(true); Snd.play('big'); confetti(innerWidth / 2, innerHeight / 3, 70); commit(); toast('Plán upravený: ' + o.title, { emoji: '🎯' });
  },
  /* nastavenia */
  setS(el) {
    const k = el.dataset.k; let v = el.dataset.v; if (!isNaN(+v) && k !== 'pace' && k !== 'theme' && k !== 'ambient') v = +v;
    st.settings[k] = v; Snd.play('pick'); if (k === 'theme' || k === 'ambient') applyPrefs(); commit(k === 'theme' || k === 'ambient' ? { replan: false } : undefined);
  },
  stepS(el) { const k = el.dataset.k; st.settings[k] = clamp(st.settings[k] + (+el.dataset.d), 0, 10); Snd.play('tap'); commit(); },
  togS(el) {
    const k = el.dataset.k; st.settings[k] = !st.settings[k]; if (k === 'sound') { Snd.enabled = st.settings[k]; } if (k === 'motion') applyPrefs();
    Snd.play(st.settings[k] ? 'on' : 'off'); commit(k === 'spaced' ? undefined : { replan: false });
    if (k === 'gAuto' && st.settings.gAuto) queueSync();
  },
  chrono(el) {
    const m = { morning: [420, 840], day: [540, 1290], eve: [900, 1410] }[el.dataset.v];
    st.settings.chrono = el.dataset.v; st.settings.dayStart = m[0]; st.settings.dayEnd = m[1]; Snd.play('pick'); commit();
  },
  addWeekly() {
    const s = unhm(q('#wb-s').value), e = unhm(q('#wb-e').value); if (e <= s) { Snd.play('error'); toast('Koniec musí byť po začiatku', { emoji: '⏰' }); return; }
    st.weeklyBusy.push({ id: uid(), dow: +q('#wb-dow').value, start: s, end: e, title: q('#wb-t').value.trim() || 'Pevný rozvrh' }); Snd.play('success'); commit();
  },
  delWeekly(el) { st.weeklyBusy = st.weeklyBusy.filter(b => b.id !== el.dataset.id); Snd.play('delete'); commit(); },
  exportICS, exportJSON,
  importJSON() { q('#importFile').click(); },
  resetAll() { snap(); st = defaults(); Snd.play('delete'); commit(); undoToast('Všetko zmazané'); },
  wizard() { gWizard(); }, copyOrigin() { navigator.clipboard && navigator.clipboard.writeText(location.origin); toast('Skopírované', { emoji: '📋' }); },
  wizConnect() { const v = val('cid').trim(); if (!v) { Snd.play('error'); return; } st.settings.gClientId = v; save(); const g = q('#gcid'); if (g) g.value = v; closeSheet(true); gConnect(); },
  gConnect: gConnect, gDisconnect() { GCal.disconnect(); st.settings.gConnected = false; st.gBusy = []; Snd.play('off'); commit(); toast('Google odpojený'); },
  gImport() { gImport(); }, gPush() { gSync({}); }
};
function undoToast(msg) { toast(msg, { emoji: '🗑', actions: [{ label: 'Späť', fn: undo }] }); }
function undo() {
  const s = undoStack.pop(); if (!s) return;
  st = JSON.parse(s); Snd.play('undo'); applyPrefs(); replan(true); save(); render(); queueSync();
}

/* ---------- delegované udalosti ---------- */
document.addEventListener('click', e => {
  Snd.init();
  const b = e.target.closest('.btn,.icon-btn');
  if (b && !b.disabled) {
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), rp = document.createElement('span');
    rp.className = 'ripple'; rp.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.style.overflow = 'hidden'; b.appendChild(rp); setTimeout(() => rp.remove(), 650);
  }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const f = A[el.dataset.act];
  if (f) {
    f(el, e);
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.type === 'range') t.style.setProperty('--p', ((t.value - t.min) / (t.max - t.min) * 100) + '%');
  if (t.dataset.out) { q('#' + t.dataset.out).textContent = t.value + ' %'; topicPreview(); }
  if (t.dataset.daily != null) { const v = +t.value; st.settings.weekMin = [v, v, v, v, v, v, v]; q('#daily-o').textContent = fmtMin(v); Snd.play('tap'); softReplan(); }
  if (t.dataset.wk != null) {
    const i = +t.dataset.wk, v = +t.value; st.settings.weekMin[i] = v; q('#wk' + i).textContent = v ? fmtMin(v) : 'voľno'; Snd.play('tap'); softReplan();
  }
  if (t.dataset.vol != null) { st.settings.volume = t.value / 100; Snd.volume = st.settings.volume; clearTimeout(input.vt); input.vt = setTimeout(() => Snd.play('pop'), 120); save(); }
  if (t.dataset.day) {
    const v = +t.value; st.settings.dayMin[t.dataset.day] = v; q('#dm-o').textContent = v ? fmtMin(v) : 'voľno'; softReplan();
  }
});
function input() {}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.wk != null || t.dataset.day || t.dataset.daily != null) { clearTimeout(rpTimer); commit(); }
  if (t.dataset.time) { st.settings[t.dataset.time] = unhm(t.value); commit(); }
  if (t.id === 'gcid') { st.settings.gClientId = t.value.trim(); save(); }
  if (t.id === 'uname') { st.name = t.value.trim(); save(); renderChrome(); }
  if (t.id === 'importFile' && t.files[0]) importJSON(t.files[0]);
  if (sheetOpen && t.closest('#sheet-root') && t.name === 'hours') topicPreview();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (q('.sfx')) { A.sfxClose(); return; } if (focus) closeFocus(); else closeSheet(); }
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.quick) {
    const name = e.target.value.trim(); if (!name) return;
    snap(); st.topics.push(newTopic(e.target.dataset.quick, name, 120)); Snd.play('pop'); commit();
    setTimeout(() => { const i = q('[data-quick="' + e.target.dataset.quick + '"]'); i && i.focus(); }, 30);
  } else if (e.key === 'Enter' && sheetOpen && e.target.tagName === 'INPUT') { const p = q('.foot .btn.primary', sheetRoot); p && p.click(); }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
  if (e.key === ' ' && focus && !/BUTTON|INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); toggleFocus(); }
});
function vt(fn, back) {
  if (!document.startViewTransition || st.settings.motion === false || matchMedia('(prefers-reduced-motion: reduce)').matches) return fn();
  document.documentElement.classList.toggle('vt-back', !!back); document.startViewTransition(fn);
}
function setView(v) {
  const back = NAV.findIndex(n => n.id === v) < NAV.findIndex(n => n.id === ui.view);
  vt(() => { ui.view = v; if (v === 'plan') ui.scroll = true; if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); render({ enter: true }); }, back);
}
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS[v] && v !== ui.view) setView(v); });

/* ---------- drag & drop v týždni ---------- */
let drag = null;
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.blk[data-sid]'); if (!b || e.button) return;
  const s = getSess(b.dataset.sid); if (!s) return;
  const w = q('.wk'); drag = { id: s.id, el: b, x: e.clientX, y: e.clientY, s, moved: false, lo: +w.dataset.lo, ppm: +w.dataset.ppm, pid: e.pointerId, done: s.done };
  try { b.setPointerCapture(e.pointerId); } catch (er) {}
});
document.addEventListener('pointermove', e => {
  if (!drag || drag.pid !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved) { if (drag.done || Math.hypot(dx, dy) < 6) return; drag.moved = true; drag.el.classList.add('dragging'); Snd.play('lift'); drag.ghost = document.createElement('div'); drag.ghost.className = 'ghost'; }
  drag.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  const cols = qa('.day-col'); let col = cols[0];
  cols.forEach(c => { const r = c.getBoundingClientRect(); if (e.clientX >= r.left) col = c; });
  const raw = drag.s.start + dy / drag.ppm, start = clamp(Math.round(raw / 15) * 15, 0, 1440 - drag.s.dur);
  if (drag.ghost.parentNode !== col) col.appendChild(drag.ghost);
  drag.ghost.style.top = ((start - drag.lo) * drag.ppm) + 'px'; drag.ghost.style.height = (drag.s.dur * drag.ppm - 2) + 'px'; drag.ghost.textContent = hm(start);
  drag.tgt = { date: col.dataset.date, start };
});
function endDrag(e) {
  if (!drag || drag.pid !== e.pointerId) return;
  const d = drag; drag = null;
  if (d.ghost) d.ghost.remove();
  if (!d.moved) { sessionSheet(d.id); return; }
  d.el.classList.remove('dragging'); d.el.style.transform = '';
  if (e.type === 'pointercancel' || !d.tgt) return;
  if (d.tgt.date !== d.s.date || d.tgt.start !== d.s.start) {
    snap(); d.s.date = d.tgt.date; d.s.start = d.tgt.start; d.s.pinned = true; Snd.play('drop'); commit();
    toast('Blok presunutý a pripnutý', { emoji: '📌', actions: [{ label: 'Späť', fn: undo }] });
  }
}
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* =====================================================================
   FOKUS REŽIM
   ===================================================================== */
let focus = null, wake = null;
function startFocus(id) {
  const s = getSess(id); if (!s) return;
  focus = { id, total: s.dur * 60, left: s.dur * 60, running: true, last: performance.now(), over: false };
  const col = subColor(s), k = KIND[s.kind] || KIND.custom, sb = getSubj(s.subjectId);
  const root = q('#focus-root');
  root.innerHTML = '<div class="focus" style="--c:' + col + '"><button class="icon-btn top" data-act="closeFocus">' + ic('x') + '</button><div class="focus-in"><div class="k">' + k.e + ' ' + k.n + (sb ? ' · ' + esc(sb.name) : '') + '</div><h2>' + esc(title(s)) + '</h2>' +
    '<div class="ring-wrap">' + ringSvg(300, 18, 1, 'var(--ink)') + '<div class="ring-label"><b id="f-time">' + fmt(focus.left) + '</b><span id="f-sub">zostáva</span></div></div>' +
    '<div class="ctrls" id="f-ctrls"><button class="icon-btn" data-act="fPlus" title="+5 min"><b style="font-size:13px">+5</b></button><button class="big-btn" id="f-toggle" data-act="fToggle">' + ic('pause') + '</button><button class="icon-btn" data-act="fDone" title="Hotovo">' + ic('check') + '</button></div>' +
    '<div class="amb"><div class="seg">' + [['off', 'Ticho'], ['brown', 'Hnedý šum'], ['rain', 'Dážď']].map(o => '<button class="' + (st.settings.ambient === o[0] ? 'on' : '') + '" data-act="fAmb" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div></div></div></div>';
  const f = q('.focus', root); void f.offsetWidth; f.classList.add('show'); root.style.pointerEvents = 'auto';
  qa('.ring-fg', root).forEach(c => { c.style.transition = 'stroke-dashoffset .5s linear'; c.style.strokeDashoffset = 0; });
  Snd.play('start'); Snd.ambient(st.settings.ambient);
  try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => wake = w).catch(() => { }); } catch (e) { }
  focus.timer = setInterval(tickFocus, 250);
}
const fmt = sec => { sec = Math.max(0, Math.ceil(sec)); return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60); };
function tickFocus() {
  if (!focus) return; const now = performance.now();
  if (focus.running && !focus.over) { focus.left -= (now - focus.last) / 1000; }
  focus.last = now;
  const t = q('#f-time'); if (!t) return;
  const sec = Math.max(0, Math.ceil(focus.left)); t.textContent = pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  document.title = (focus.over ? '✅ ' : '⏱ ' + t.textContent + ' · ') + 'Na100';
  const c = q('#focus-root .ring-fg'); if (c) c.style.strokeDashoffset = (+c.dataset.c) * (1 - Math.max(0, focus.left) / focus.total);
  if (focus.left <= 0 && !focus.over) { focus.over = true; finishFocus(true); }
}
function finishFocus(timeUp) {
  const id = focus.id; focus.over = true; Snd.stopAmbient(); Snd.play('bell'); confetti(innerWidth / 2, innerHeight / 2.2, 140, 1.3);
  const s = getSess(id); if (s && !s.done) { focus.wasDone = streakInfo().todayDone; snap(); applyDone(s, 'ok'); }
  const box = q('#focus-root .focus-in');
  box.innerHTML = '<div class="k">' + (timeUp ? 'Čas vypršal' : 'Skvelá práca') + '</div><h2>Blok dokončený 🎉</h2><p class="muted" style="margin:-14px 0 6px">Ako ti to išlo? Podľa toho upravím opakovanie.</p>' +
    '<div class="rate"><button data-act="fRate" data-v="hard"><span>😵</span>Ťažko</button><button data-act="fRate" data-v="ok"><span>🙂</span>Ok</button><button data-act="fRate" data-v="great"><span>🤩</span>Skvele</button></div>';
  replan(true); save(); renderChrome();
}
function toggleFocus() { if (!focus || focus.over) return; focus.running = !focus.running; focus.last = performance.now(); q('#f-toggle').innerHTML = ic(focus.running ? 'pause' : 'play'); Snd.play(focus.running ? 'on' : 'off'); const c = q('#focus-root .focus-in'); c.classList.toggle('pulse', !focus.running); q('#f-sub').textContent = focus.running ? 'zostáva' : 'pozastavené'; if (focus.running) Snd.ambient(st.settings.ambient); else Snd.stopAmbient(); }
function closeFocus() {
  if (!focus) return; clearInterval(focus.timer); const over = focus.over; focus = null; Snd.stopAmbient(); document.title = 'Na100 – plánovač skúšok';
  try { wake && wake.release(); wake = null; } catch (e) { }
  const root = q('#focus-root'), f = q('.focus', root); if (f) f.classList.remove('show'); root.style.pointerEvents = 'none';
  setTimeout(() => { if (!focus) root.innerHTML = ''; }, 520); Snd.play('close'); render();
}
Object.assign(A, {
  sfxClose() { const e = q('.sfx'); if (!e) return; e.classList.remove('show'); setTimeout(() => e.remove(), 520); Snd.play('close'); },
  closeFocus() { closeFocus(); }, fToggle() { toggleFocus(); }, fPlus() { if (!focus || focus.over) return; focus.left += 300; focus.total += 300; Snd.play('pop'); },
  fDone() { if (focus && !focus.over) finishFocus(false); },
  fAmb(el) { st.settings.ambient = el.dataset.v; save(); qa('.focus .amb button').forEach(b => b.classList.toggle('on', b === el)); Snd.ambient(focus && focus.running ? el.dataset.v : 'off'); Snd.play('pick'); },
  fRate(el) { const id = focus.id, r = el.dataset.v, wasDone = focus.wasDone; const s = getSess(id); if (s && s.rating !== r) { revertDone(s); applyDone(s, r); } Snd.play('success'); closeFocus(); commit(); { const sf = streakInfo(); if (wasDone === false && sf.todayDone) setTimeout(() => streakFire(sf), 700); } toast(r === 'hard' ? 'Pridal som tému na opakovanie 💪' : 'Super, ide ti to! 🚀'); }
});

/* =====================================================================
   GOOGLE KALENDÁR + ICS + ZÁLOHA
   ===================================================================== */
function gWizard() {
  GCal.preload();
  const L = (u, t) => '<a href="' + u + '" target="_blank" rel="noopener">' + t + ' ↗</a>';
  openSheet(X + '<h2>Pripojenie Google Kalendára</h2><p class="sub">Jednorazové nastavenie (~3 min). Google vyžaduje vlastné Client ID – tvoje dáta ostávajú len u teba.</p><ol class="wiz">' +
    '<li>' + L('https://console.cloud.google.com/projectcreate', 'Vytvor projekt') + ' (napr. „Na100“).</li>' +
    '<li>' + L('https://console.cloud.google.com/apis/library/calendar-json.googleapis.com', 'Zapni Google Calendar API') + ' – tlačidlo Enable.</li>' +
    '<li>' + L('https://console.cloud.google.com/auth/overview', 'Nastav OAuth obrazovku') + ' → Get started → typ <b>External</b>. V časti Audience pridaj svoj e-mail do <b>Test users</b>.</li>' +
    '<li>' + L('https://console.cloud.google.com/auth/clients', 'Vytvor OAuth klienta') + ' → <b>Web application</b> → v „Authorized JavaScript origins“ pridaj: <code>' + esc(location.origin) + '</code> <button class="btn sm" data-act="copyOrigin">Kopírovať</button></li>' +
    '<li>Skopíruj <b>Client ID</b> a vlož sem. Pri prihlásení klikni na „Advanced → Pokračovať“ (appka je v testovacom režime).</li></ol>' +
    '<input class="inp" name="cid" placeholder="123…apps.googleusercontent.com" value="' + esc(st.settings.gClientId) + '">' +
    '<div class="foot"><button class="btn" data-act="closeSheet">Zavrieť</button><button class="btn primary" data-act="wizConnect">' + ic('link') + 'Pripojiť</button></div>', true);
}
async function gConnect() {
  const cid = (q('#gcid') && q('#gcid').value.trim()) || st.settings.gClientId.trim();
  if (!cid) { gWizard(); return; }
  if (location.protocol === 'file:') { Snd.play('error'); toast('Spusti appku cez localhost (start.command)', { emoji: '🌐' }); return; }
  st.settings.gClientId = cid; save();
  try { await GCal.connect(cid); st.settings.gConnected = true; save(); Snd.play('big'); toast('Google Kalendár pripojený', { emoji: '🗓' }); render(); await gImport(true); }
  catch (e) { Snd.play('error'); toast(esc(e.message || 'Pripojenie zlyhalo'), { emoji: '⚠️', dur: 6000 }); }
}
async function gImport(quiet) {
  if (!GCal.isConnected()) { toast('Najprv pripoj Google', { emoji: '🔗' }); return; }
  try {
    const from = TD(), to = add(st.subjects.reduce((m, s) => s.exam && s.exam > m ? s.exam : m, add(from, 30)), 1);
    st.gBusy = await GCal.fetchBusy(from, to); st.settings.gImported = new Date().toISOString(); save();
    commit(); if (!quiet || st.gBusy.length) toast('Načítaných ' + st.gBusy.length + ' udalostí – plán sa im vyhýba', { emoji: '📥' });
  } catch (e) { gErr(e); }
}
function gErr(e) {
  Snd.play('error');
  if (e.message === 'auth') { st.settings.gConnected = false; save(); render(); toast('Relácia Google vypršala – pripoj sa znova', { emoji: '🔒', actions: [{ label: 'Pripojiť', fn: gConnect }] }); }
  else toast(esc(e.message), { emoji: '⚠️', dur: 7000 });
}
function evBody(s) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, k = KIND[s.kind] || KIND.custom, sb = getSubj(s.subjectId);
  const dt = (d, m) => d + 'T' + hm(Math.min(m, 1439)) + ':00';
  return { summary: k.e + ' ' + title(s), description: 'Na100 · ' + k.n + (sb ? ' · ' + sb.name : ''), start: { dateTime: dt(s.date, s.start), timeZone: tz }, end: { dateTime: dt(s.date, s.start + s.dur), timeZone: tz },
    colorId: sb ? (PAL.find(p => p.id === sb.color) || PAL[0]).g : '8', reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 10 }] }, extendedProperties: { private: { na100: '1' } } };
}
function examBody(sb) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, t0 = sb.examTime || 540, dt = (m) => sb.exam + 'T' + hm(Math.min(m, 1439)) + ':00';
  return { summary: '🎓 Skúška: ' + sb.name, description: 'Na100', start: { dateTime: dt(t0), timeZone: tz }, end: { dateTime: dt(t0 + 90), timeZone: tz }, colorId: '11', reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 60 }, { method: 'popup', minutes: 1440 }] }, extendedProperties: { private: { na100: '1' } } };
}
async function pool(fns, n) { let i = 0; const run = async () => { while (i < fns.length) { const f = fns[i++]; await f(); } }; await Promise.all([...Array(Math.min(n, fns.length))].map(run)); }
let syncing = false;
async function gSync(o) {
  o = o || {};
  if (!GCal.isConnected()) { if (!o.silent) { Snd.play('error'); toast('Najprv pripoj Google Kalendár', { emoji: '🔗' }); } return; }
  if (syncing) return; syncing = true; ui.syncing = true; if (ui.view === 'settings') render();
  const today = TD(); let c = 0, u = 0, d = 0; const jobs = [];
  try {
    st.gOrphans.splice(0).forEach(id => jobs.push(async () => { await GCal.remove(id); d++; }));
    st.sessions.forEach(s => {
      if (s.date < today || s.done) return;
      const b = evBody(s), h = JSON.stringify([b.summary, b.start, b.end, b.colorId]);
      if (!s.gcal) jobs.push(async () => { const r = await GCal.insert(b); s.gcal = r.id; s.gh = h; c++; });
      else if (s.gh !== h) jobs.push(async () => { await GCal.patch(s.gcal, b); s.gh = h; u++; });
    });
    st.subjects.forEach(sb => {
      if (!sb.exam || sb.exam < today) return; const b = examBody(sb), h = JSON.stringify([b.summary, b.start]);
      if (!sb.gcal) jobs.push(async () => { const r = await GCal.insert(b); sb.gcal = r.id; sb.gh = h; c++; });
      else if (sb.gh !== h) jobs.push(async () => { await GCal.patch(sb.gcal, b); sb.gh = h; u++; });
    });
    await pool(jobs, 4); save();
    if (!o.silent || c + u + d) { Snd.play('sync'); toast('Kalendár aktualizovaný: +' + c + ' · ✎' + u + ' · −' + d, { emoji: '🗓' }); }
  } catch (e) { gErr(e); }
  syncing = false; ui.syncing = false; if (ui.view === 'settings') render();
}
let syncT = null;
function queueSync() { if (!st.settings.gAuto || !GCal.isConnected()) return; clearTimeout(syncT); syncT = setTimeout(() => gSync({ silent: true }), 3500); }

function download(name, mime, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function exportICS() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, today = TD();
  const f = (d, m) => d.replace(/-/g, '') + 'T' + pad(Math.floor(Math.min(m, 1439) / 60)) + pad(m % 60) + '00';
  const e = t => String(t).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Na100//SK', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Na100 – učenie'];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  st.sessions.filter(s => s.date >= today && !s.done).forEach(s => {
    const k = KIND[s.kind] || KIND.custom, sb = getSubj(s.subjectId);
    L.push('BEGIN:VEVENT', 'UID:' + s.id + '@na100', 'DTSTAMP:' + stamp, 'DTSTART;TZID=' + tz + ':' + f(s.date, s.start), 'DTEND;TZID=' + tz + ':' + f(s.date, s.start + s.dur),
      'SUMMARY:' + e(k.e + ' ' + title(s)), 'DESCRIPTION:' + e(k.n + (sb ? ' · ' + sb.name : '')), 'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:Za 10 minút', 'END:VALARM', 'END:VEVENT');
  });
  st.subjects.filter(s => s.exam && s.exam >= today).forEach(sb => {
    const t0 = sb.examTime || 540;
    L.push('BEGIN:VEVENT', 'UID:exam-' + sb.id + '@na100', 'DTSTAMP:' + stamp, 'DTSTART;TZID=' + tz + ':' + f(sb.exam, t0), 'DTEND;TZID=' + tz + ':' + f(sb.exam, t0 + 90), 'SUMMARY:' + e('🎓 Skúška: ' + sb.name), 'END:VEVENT');
  });
  L.push('END:VCALENDAR'); download('na100-plan.ics', 'text/calendar', L.join('\r\n'));
  Snd.play('success'); toast('Súbor .ics stiahnutý – importuj ho do kalendára', { emoji: '📅' });
}
function exportJSON() { download('na100-zaloha-' + TD() + '.json', 'application/json', JSON.stringify(st, null, 1)); Snd.play('success'); toast('Záloha stiahnutá', { emoji: '💾' }); }
function importJSON(file) {
  const r = new FileReader();
  r.onload = () => { try { const o = JSON.parse(r.result); if (!o.subjects) throw 0; snap(); const d = defaults(); o.settings = Object.assign(d.settings, o.settings || {}); st = Object.assign(d, o); applyPrefs(); Snd.play('big'); commit(); toast('Záloha obnovená', { emoji: '✅' }); } catch (e) { Snd.play('error'); toast('Súbor sa nepodarilo načítať', { emoji: '⚠️' }); } };
  r.readAsText(file);
}

/* ---------- ukážkové dáta ---------- */
function loadDemo() {
  const d = defaults(); d.settings = Object.assign(d.settings, { gClientId: st.settings.gClientId, sound: st.settings.sound, theme: st.settings.theme, volume: st.settings.volume }); d.name = st.name; st = d;
  const t = TD(), mk = (name, color, days, topics) => { const sb = { id: uid(), name, color, exam: add(t, days), examTime: 540 }; st.subjects.push(sb); topics.forEach(x => st.topics.push(newTopic(sb.id, x[0], x[1] * 60, x[2], x[3] || 0))); };
  mk('Anatómia', 'blue', 16, [['Kostra a kĺby', 3, 3], ['Svaly hornej a dolnej končatiny', 4, 4], ['Srdce a cievy', 3, 4, 20], ['Dýchacia sústava', 2, 2, 30], ['Tráviaca sústava', 3, 3], ['Nervová sústava', 4, 5]]);
  mk('Biochémia', 'pink', 23, [['Aminokyseliny a bielkoviny', 3, 3], ['Enzýmy', 2.5, 4], ['Metabolizmus sacharidov', 4, 5], ['Metabolizmus lipidov', 3, 4], ['Nukleové kyseliny', 2, 3, 40]]);
  mk('Fyziológia', 'yellow', 29, [['Bunková fyziológia', 2, 3, 30], ['Svaly a nervy', 3, 4], ['Kardiovaskulárna fyziológia', 4, 4], ['Respirácia', 2.5, 3], ['Obličky a acidobázická rovnováha', 3.5, 5], ['Endokrinológia', 3, 4]]);
  st.weeklyBusy.push({ id: uid(), dow: 0, start: 600, end: 720, title: 'Prednáška' }, { id: uid(), dow: 2, start: 840, end: 960, title: 'Cvičenie' });
  replan(true); save();
}

/* ---------- štart ---------- */
function boot() {
  applyPrefs();
  const h = location.hash.slice(1); if (VIEWS[h]) ui.view = h;
  const r = replan(true);
  if (r.missed > 0) setTimeout(() => toast('Presunul som ' + r.missed + (r.missed === 1 ? ' zmeškaný blok' : ' zmeškané bloky') + ' na nový čas', { emoji: '🔄' }), 700);
  if (st.settings.gClientId) GCal.preload();
  render({ enter: true });
  setInterval(() => { if (ui.view === 'plan' && !drag && !sheetOpen) { const n = q('.nowline'); if (n) { const w = q('.wk'); n.style.top = ((nowMin() - +w.dataset.lo) * +w.dataset.ppm) + 'px'; n.dataset.t = hm(nowMin()); } } if (st.planStamp !== TD()) { replan(); render(); } }, 30000);
  window.na100 = { get st() { return st; }, plan: () => plan, replan, render, loadDemo, Sched: Sc };
}
boot();
})();
