{
const $ = s => document.querySelector(s);
const app = $('#app'), sheet = $('#sheet');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const MIN = 3, MAX = 20, STORE = 'crumbluff.v1', OLD_STORE = 'bluffet.v1', TIMES = [0, 1, 2, 3, 4, 5, 7, 10];
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const X = svg('M5 5l14 14M19 5L5 19'), TICK = svg('M5 13l5 5L19 7'), UP = svg('M12 20V5M5 11l7-7 7 7'), GRIP = svg('M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01'), BIN = svg('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13');

// ---------- State ----------
const seat = (id, cast) => ({ id, name: '', cast, score: 0 });
const fresh = () => ({
  players: [0, 1, 2, 3].map(i => seat(i + 1, i)), nextId: 5,
  bluffers: 1, // how many imposters; the key keeps its first name so saved settings still load
  surprise: false, clue: 'clue', minutes: 0,
  on: PACKS.filter(p => !p.adult).map(p => p.id), custom: [], used: {},
  screen: 'home', round: null,
});
let S = fresh();
function adopt(saved) {
  if (!saved || !Array.isArray(saved.players) || saved.players.length < MIN) return;
  S = { ...fresh(), ...saved };
  if (!S.round) S.screen = 'home';
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch {} }

// ---------- Rules ----------
const pick = n => { // unbiased random integer in [0, n)
  const a = new Uint32Array(1), limit = Math.floor(2 ** 32 / n) * n;
  do crypto.getRandomValues(a); while (a[0] >= limit);
  return a[0] % n;
};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const maxImposters = () => Math.max(1, Math.floor(S.players.length / 2));
const maxSurprise = () => Math.ceil(S.players.length / 2);
const packs = () => [...S.custom, ...PACKS];
const chosen = () => packs().filter(p => S.on.includes(p.id));
const label = (p, i) => p.name.trim() || `Player ${i + 1}`;

function deal() {
  const pool = chosen(), p = pool[pick(pool.length)];
  let used = S.used[p.id] || [], left = p.words.filter(x => !used.includes(x.w));
  if (!left.length) { // pack finished: start it again, but never repeat the last word straight away
    left = p.words.filter(x => p.words.length < 2 || x.w !== used.at(-1));
    used = [];
  }
  const word = left[pick(left.length)];
  S.used[p.id] = [...used, word.w];
  const count = S.surprise ? 1 + pick(maxSurprise()) : S.bluffers;
  const people = S.players.map((q, i) => ({ id: q.id, name: label(q, i), cast: q.cast }));
  S.round = {
    word: word.w, clue: word.c || p.name, pack: p.name, people,
    fakes: shuffle(people.map(q => q.id)).slice(0, count),
    first: pick(people.length), turn: 0, seen: false, left: S.minutes * 60, endAt: null, outcome: null,
  };
  S.screen = 'deal';
}
// Points: everyone who was honest +1 for a clean catch; imposters +2 for escaping, +1 for guessing the word.
function award(outcome) {
  const R = S.round, give = (o, sign) => S.players.forEach(p => {
    const fake = R.fakes.includes(p.id);
    if (o === 'caught' && !fake) p.score += sign;
    if (o === 'escaped' && fake) p.score += 2 * sign;
    if (o === 'guessed' && fake) p.score += sign;
  });
  give(R.outcome, -1);
  R.outcome = R.outcome === outcome ? null : outcome;
  give(R.outcome, 1);
}

// ---------- Sound and wake lock ----------
// Inside the iPhone app, these messages reach ios/Crumbluff/GameView.swift. On the web they do nothing.
const native = msg => window.webkit?.messageHandlers?.game?.postMessage(msg);
let audio, wake;
const unlock = () => { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
function ding() {
  native('time'); navigator.vibrate?.([200, 100, 200]);
  if (!audio) return;
  [0, .28, .56].forEach((t, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t;
    o.frequency.value = [880, 880, 1175][i]; o.connect(g).connect(audio.destination);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.35, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + .5);
    o.start(at); o.stop(at + .55);
  });
}
async function awake() { try { if (!wake || wake.released) wake = await navigator.wakeLock?.request('screen'); } catch {} }

// ---------- Screens ----------
const head = p => `<span class="head" style="background:${CAST[p.cast].bg}">${portrait(p.cast)}</span>`;
const clockText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const leftNow = () => { const R = S.round; return R.endAt ? Math.max(0, Math.ceil((R.endAt - Date.now()) / 1000)) : R.left; };

// Offline copy: the service worker saves every file before it reports ready.
let saved = false;
const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const offlineNote = () => !saved ? '' : installed()
  ? `<p class="offline">${TICK}Saved on this phone. Plays offline.</p>`
  : `<p class="offline">To play offline, add this page to your Home Screen, then open it from there once while online.</p>`;

// Small wordmark so clips and screenshots show the game's name. It sits in the top bar while talking and on
// the results, and on the lid's rim while dealing: always in frame, and never beside the secret word.
const MARK = '<span class="mark" aria-hidden="true">Crumbluff</span>';

const views = {
  home() {
    const n = S.players.length, c = chosen(), heads = S.players.slice(0, n > 5 ? 4 : 5);
    const crew = [...S.players, ...CAST.map((_, i) => ({ cast: i }))].filter((p, i, a) => a.findIndex(q => q.cast === p.cast) === i).slice(0, 4);
    return `<header class="hero"><div class="wrap"><div><h1>Crumbluff</h1><p>Everyone gets the word. Someone is faking it.</p></div>
      <button class="round" data-do="rules" aria-label="How to play">?</button></div>
      <div class="crew">${crew.map(p => portrait(p.cast)).join('')}</div><div class="cloth"></div></header>
    <section class="counter"><div class="wrap"><div class="ticket">
      <button class="row" data-do="players"><span><b>${n} players</b><small>Names and characters</small></span>
        <span class="heads">${heads.map(head).join('')}${n > 5 ? `<span class="head more">+${n - 4}</span>` : ''}</span></button>
      <div class="row"><span><b>Imposters</b><small>${S.surprise ? 'Nobody knows how many' : `Up to ${maxImposters()} with ${n} players`}</small></span>
        <span class="step"><button data-do="fewer" aria-label="Fewer imposters" ${S.surprise || S.bluffers < 2 ? 'disabled' : ''}>−</button><output>${S.surprise ? '?' : S.bluffers}</output>
        <button data-do="extra" aria-label="More imposters" ${S.surprise || S.bluffers >= maxImposters() ? 'disabled' : ''}>+</button></span></div>
      <button class="row" data-do="surprise" role="switch" aria-checked="${S.surprise}"><span><b>Chef’s surprise</b><small>A random number of imposters each round, from 1 to ${maxSurprise()}</small></span><span class="switch"></span></button>
      <div class="row col"><span><b>What the imposter sees</b><small>${{ none: 'Nothing at all. Good luck.', pack: 'Only which pack the word came from', clue: 'A one-word clue, loosely related' }[S.clue]}</small></span>
        <span class="seg">${[['none', 'Nothing'], ['pack', 'Pack name'], ['clue', 'A clue']].map(([k, t]) => `<button data-do="clue" data-v="${k}" aria-pressed="${S.clue === k}">${t}</button>`).join('')}</span></div>
      <button class="row" data-do="packs"><span><b>${c.length} word pack${c.length === 1 ? '' : 's'}</b><small>${esc(c.slice(0, 3).map(p => p.name).join(', '))}${c.length > 3 ? ' and more' : ''}</small></span><span class="link" style="display:grid;place-items:center">Choose</span></button>
      <div class="row"><span><b>Talk time</b><small>${S.minutes ? 'A bell rings when it’s up' : 'Talk as long as you like'}</small></span>
        <span class="step"><button data-do="shorter" aria-label="Less time" ${S.minutes ? '' : 'disabled'}>−</button><output>${S.minutes ? S.minutes + ':00' : 'Off'}</output>
        <button data-do="longer" aria-label="More time" ${S.minutes === TIMES.at(-1) ? 'disabled' : ''}>+</button></span></div>
    </div><div id="offline">${offlineNote()}</div></div></section>
    <div class="dock"><div class="wrap"><button class="go" data-do="start">Start round</button></div></div>`;
  },
  deal() {
    const R = S.round, p = R.people[R.turn], next = R.people[R.turn + 1], bg = CAST[p.cast].bg;
    const [r, g, b] = [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16));
    return `<section class="stage ${r * .3 + g * .59 + b * .11 > 125 ? 'dark' : ''}" style="background:${bg}">
      <div class="wrap bar"><span>${R.turn + 1} of ${R.people.length}</span><button class="round" data-do="quit" aria-label="End this round">${X}</button></div>
      <div class="wrap who"><p>Phone goes to</p><h2>${esc(p.name)}</h2></div>
      <div class="table"><div class="serve"><div class="plate"></div><div class="word" aria-live="polite" hidden></div>
        <button class="lid" aria-label="Lift the lid to see your word"><span class="rider">${portrait(p.cast)}</span>${LID}${MARK}<i>${UP}Slide up</i></button></div></div>
      <div class="wrap foot">${R.seen
        ? `<button class="go alt" data-do="next">${next ? 'Got it. Pass the phone' : 'Got it. Let’s talk'}</button><p class="hint">${next ? `${esc(next.name)} is next` : 'That’s everyone'}</p>`
        : '<p>Slide the lid up to see your word.<br>Keep it to yourself.</p>'}</div></section>`;
  },
  talk() {
    const R = S.round, p = R.people[R.first], left = leftNow(), timed = R.endAt || R.left || R.rang;
    return `<section class="stage talk"><div class="wrap bar"><span>${S.surprise ? 'Imposters: ?' : R.fakes.length === 1 ? '1 imposter' : `${R.fakes.length} imposters`}</span>${MARK}<button class="round" data-do="quit" aria-label="End this round">${X}</button></div>
      <div class="wrap mid"><div class="big" style="background:${CAST[p.cast].bg}">${portrait(p.cast)}</div><h2>${esc(p.name)} goes first</h2>
      <p>Take turns saying one word about the secret. Then argue, point fingers and vote.</p>
      ${timed ? `<div class="clock ${left ? '' : 'end'}" role="timer">${left ? clockText(left) : 'Time!'}</div>
        <div class="pair"><button class="pill" data-do="pause" ${left ? '' : 'disabled'}>${R.endAt ? 'Pause' : 'Resume'}</button><button class="pill" data-do="more">Add 30 sec</button></div>` : ''}</div>
      <div class="wrap" style="padding-bottom:5px"><button class="go" data-do="reveal">Unmask the imposter</button></div></section>`;
  },
  result() {
    const R = S.round, f = R.people.filter(p => R.fakes.includes(p.id)), one = f.length === 1;
    const top = S.players.map((p, i) => ({ n: label(p, i), s: p.score })).filter(p => p.s > 0).sort((a, b) => b.s - a.s);
    return `<section class="stage result"><div class="wrap bar"><span></span>${MARK}<button class="round" data-do="menu" aria-label="Back to setup">${X}</button></div>
      <div class="wrap mid"><h2>${one ? 'The imposter was' : 'The imposters were'}</h2>
      <div class="fakes ${f.length > 2 ? 'n3' : ''}">${f.map(p => `<div><span style="background:${CAST[p.cast].bg}">${portrait(p.cast, true)}</span>${esc(p.name)}</div>`).join('')}</div>
      <div class="answer">The word was<strong>${esc(R.word)}</strong><span class="note">${esc(R.pack)}${S.clue === 'clue' ? ` · clue: ${esc(R.clue)}` : ''}</span></div>
      <div class="score"><p><b>How did it go?</b></p><div class="seg">${[['caught', 'Caught'], ['guessed', 'Caught, but guessed it'], ['escaped', 'Got away']].map(([k, t]) => `<button data-do="award" data-v="${k}" aria-pressed="${R.outcome === k}">${t}</button>`).join('')}</div>
      ${top.length ? `<ul class="tally" aria-label="Scores">${top.map(p => `<li>${esc(p.n)}: ${p.s}</li>`).join('')}</ul>` : ''}</div></div>
      <div class="wrap ends"><button class="go alt" data-do="menu">Setup</button><button class="go" data-do="start">Next round</button></div></section>`;
  },
};

function draw() {
  const y = app.dataset.screen === S.screen ? scrollY : 0;
  app.innerHTML = views[S.screen]();
  app.dataset.screen = S.screen;
  scrollTo(0, y);
  $('meta[name=theme-color]').content = S.screen === 'deal' ? CAST[S.round.people[S.round.turn].cast].bg : S.screen === 'result' ? '#e5391f' : '#ffc62e';
  if (S.screen === 'deal') bindLid();
  if (S.screen !== 'home') awake();
  native(S.screen === 'home' ? 'sleep' : 'awake');
  save();
}

// The word only exists in the page while the lid is being lifted.
function bindLid() {
  const lid = $('.lid'), word = $('.word'), R = S.round, p = R.people[R.turn];
  let from = null, far = false;
  const fill = () => {
    if (!word.hidden) return;
    const fake = R.fakes.includes(p.id);
    word.className = 'word' + (fake ? ' fake' : '') + (!fake && R.word.length > 11 ? ' long' : '');
    word.innerHTML = fake
      ? `<strong>Imposter!</strong><span>${{ none: 'You don’t know the word. Blend in.', pack: `Pack: ${esc(R.pack)}`, clue: `Clue: ${esc(R.clue)}` }[S.clue]}</span>`
      : `<strong>${esc(R.word)}</strong><span>${esc(R.pack)}</span>`;
    word.hidden = false;
  };
  const lift = y => { lid.style.transform = y ? `translateY(${-y}px)` : ''; };
  const close = () => {
    if (from === null && !lid.dataset.up) return;
    from = null; delete lid.dataset.up; lid.classList.remove('drag'); lift(0);
    setTimeout(() => {
      if (!lid.isConnected || from !== null || lid.dataset.up) return;
      word.hidden = true; word.textContent = '';
      if (far && !R.seen) { R.seen = true; draw(); }
    }, 290);
  };
  lid.onpointerdown = e => { if (e.button) return; from = e.clientY; lid.classList.add('drag'); try { lid.setPointerCapture(e.pointerId); } catch {} };
  lid.onpointermove = e => {
    if (from === null) return;
    const y = Math.max(0, Math.min(from - e.clientY, lid.offsetWidth * .72));
    if (y > 4) fill();
    if (y > lid.offsetWidth * .42 && !far) { far = true; native('tap'); }
    lift(y);
  };
  lid.onpointerup = lid.onpointercancel = close;
  // Keyboard and screen reader route: activate to lift, activate again to lower.
  lid.onclick = e => {
    if (e.detail !== 0) return;
    if (lid.dataset.up) return close();
    lid.dataset.up = 1; far = true; fill(); lift(lid.offsetWidth * .72);
  };
  document.onvisibilitychange = () => { if (document.hidden) close(); else if (S.screen !== 'home') awake(); };
}

setInterval(() => {
  const R = S.round;
  if (S.screen !== 'talk' || !R?.endAt) return;
  const left = leftNow(), el = $('.clock');
  if (left) { if (el) el.textContent = clockText(left); return; }
  R.endAt = null; R.left = 0; R.rang = true; ding(); draw();
}, 250);

// ---------- Sheets ----------
let editing = null;
const top = t => `<div class="top"><h2 id="sheet-title" tabindex="-1" autofocus>${t}</h2><button class="round" data-do="close" aria-label="Close">${X}</button></div>`;
const sheets = {
  rules: () => top('How to play') + `<div class="scroll"><ol>
    <li>Pass the phone around. Each player slides the lid up, reads, and lets go.</li>
    <li>Everyone sees the same secret word, except the imposter. They have to act like they know it.</li>
    <li>Take turns saying one word about the secret. Too obvious helps the imposter. Too vague makes you look guilty.</li>
    <li>Go round again if you like, then vote on who’s faking.</li>
    <li>If you catch the imposter, they get one guess at the word to save themselves.</li></ol>
    <p class="note">Scores are optional. A clean catch gives everyone else 1 point. An imposter earns 1 for guessing the word, or 2 for getting away with it.</p>
    <div class="tools"><button data-do="privacy">Privacy</button></div></div>
    <div class="bottom"><button class="go" data-do="close">Let’s play</button></div>`,
  players: () => top(`${S.players.length} players`) + `<div class="scroll"><div class="seats">${S.players.map((p, i) => `<div class="seat" data-id="${p.id}">
      <button class="grip" id="grip-${p.id}" aria-label="Move ${esc(label(p, i))}. Drag, or use the up and down arrow keys">${GRIP}</button>
      <button data-do="swap" data-v="${p.id}" aria-label="Change character for ${esc(label(p, i))}">${head(p)}</button>
      <input id="name-${p.id}" data-id="${p.id}" value="${esc(p.name)}" placeholder="Player ${i + 1}" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="next" aria-label="Name of player ${i + 1}">
      <button class="bin" data-do="drop" data-v="${p.id}" aria-label="Remove ${esc(label(p, i))}" ${S.players.length <= MIN ? 'disabled' : ''}>${BIN}</button></div>`).join('')}</div><p class="sr" id="moved" role="status"></p>
      <p class="note">Drag the dots to change who gets the phone when. Tap a character to swap it. You need at least ${MIN} players.</p>
      <div class="tools"><button data-do="add" ${S.players.length >= MAX ? 'disabled' : ''}>Add player</button>${S.players.some(p => p.score) ? '<button data-do="zero">Reset scores</button>' : ''}</div></div>
    <div class="bottom"><button class="go" data-do="close">Done</button></div>`,
  packs: () => top('Word packs') + `<div class="scroll"><div class="tools"><button data-do="make">Make your own</button><button data-do="all">All</button><button data-do="none">None</button></div>
    ${packs().map(p => `<div class="pack"><button class="row" role="checkbox" aria-checked="${S.on.includes(p.id)}" data-do="pack" data-v="${p.id}">
      <span><b>${esc(p.name)}${p.adult ? ' <span class="tag">18+</span>' : ''}</b><small>${esc(p.blurb || `${p.words.length} words of your own`)}</small></span><span class="tick">${TICK}</span></button>
      ${p.mine ? `<button class="link" data-do="edit" data-v="${p.id}">Edit</button>` : ''}</div>`).join('')}</div>
    <div class="bottom"><button class="go" data-do="close" ${S.on.length ? '' : 'disabled'}>${S.on.length ? 'Done' : 'Pick at least one'}</button></div>`,
  make: () => top(editing.id ? 'Edit pack' : 'Your own pack') + `<div class="scroll">
    <label class="field"><span>Pack name</span><input id="pack-name" maxlength="28" value="${esc(editing.name)}" placeholder="Our holiday" autocomplete="off"></label>
    <label class="field"><span>Words, one per line</span><textarea id="pack-words" placeholder="Sunburn, Red&#10;Lost luggage, Panic&#10;Hotel breakfast">${esc(editing.text)}</textarea></label>
    <p class="note">Add a comma and a clue if you want one. Words without a clue show the pack name instead.</p><p class="note" id="pack-error" role="alert" style="color:#a3200c;font-weight:800"></p></div>
    <div class="bottom"><button class="go" data-do="keep">Save pack</button>${editing.id ? '<button class="link" data-do="bin">Delete this pack</button>' : ''}</div>`,
  privacy: () => top('Privacy') + `<div class="scroll"><p style="padding-block:12px">Player names, word packs, scores and settings stay on this device. Crumbluff has no accounts, ads or tracking, and never sends what you type anywhere.</p>
    <p>To erase everything, delete the app, or clear this site’s data in your browser.</p></div>
    <div class="bottom"><button class="go" data-do="rules">Back to the rules</button></div>`,
  quit: () => top('End this round?') + `<div class="bottom" style="border:0"><button class="go" data-do="menu">End round</button><button class="link" data-do="close">Keep playing</button></div>`,
};
let open = null;
function show(name) {
  const y = open === name ? sheet.querySelector('.scroll')?.scrollTop : 0;
  open = name; sheet.innerHTML = sheets[name]();
  if (!sheet.open) sheet.showModal();
  const s = sheet.querySelector('.scroll'); if (s) s.scrollTop = y || 0;
}
sheet.addEventListener('close', () => {
  open = null; editing = null;
  if (!S.on.length) S.on = fresh().on; // never leave the game with nothing to deal
  if (S.screen === 'home') draw();
});
sheet.addEventListener('click', e => { if (e.target === sheet && open !== 'make') sheet.close(); });

function addPlayer() {
  if (S.players.length >= MAX) return;
  const taken = S.players.map(p => p.cast), free = CAST.map((_, i) => i).filter(i => !taken.includes(i));
  const p = seat(S.nextId++, free.length ? free[0] : pick(CAST.length));
  S.players.push(p); show('players'); $('#name-' + p.id).focus();
}
// Drag a player's handle to reorder. Positions are measured against the list itself, so scrolling
// mid-drag stays in step. Placeholder numbers follow the order the rows would land in.
function movePlayer(from, to) {
  S.players.splice(to, 0, ...S.players.splice(from, 1));
  save(); show('players');
}
sheet.addEventListener('pointerdown', e => {
  const grip = e.target.closest('.grip');
  if (!grip || e.button || !e.isPrimary) return;
  const row = grip.closest('.seat'), list = row.parentElement, box = list.parentElement, rows = [...list.children];
  const from = rows.indexOf(row), h = row.offsetHeight, last = rows.length - 1;
  const inList = () => y - list.getBoundingClientRect().top;
  sheet.getAnimations().forEach(a => a.finish()); // measure from where the sheet will rest, not mid-slide
  let y = e.clientY, to = from, frame;
  const grab = inList();
  const place = () => {
    const dy = Math.max(-from * h, Math.min(inList() - grab, (last - from) * h));
    row.style.transform = `translateY(${dy}px)`;
    const now = from + Math.round(dy / h);
    if (now === to) return;
    to = now;
    rows.forEach((r, i) => {
      const at = i === from ? to : i > from && i <= to ? i - 1 : i < from && i >= to ? i + 1 : i;
      if (i !== from) r.style.transform = at === i ? '' : `translateY(${(at - i) * h}px)`;
      r.querySelector('input').placeholder = `Player ${at + 1}`;
    });
  };
  const tick = () => { // scroll long lists when held near an edge
    if (!row.isConnected) return;
    const b = box.getBoundingClientRect(), edge = 48;
    const pull = y < b.top + edge ? y - b.top - edge : y > b.bottom - edge ? y - b.bottom + edge : 0;
    if (pull) { box.scrollTop += Math.max(-10, Math.min(10, pull / 4)); place(); }
    frame = requestAnimationFrame(tick);
  };
  const end = ok => { cancelAnimationFrame(frame); if (row.isConnected) movePlayer(from, ok ? to : from); };
  e.preventDefault();
  grip.setPointerCapture(e.pointerId);
  row.classList.add('held'); list.classList.add('sorting');
  grip.onpointermove = m => { y = m.clientY; place(); };
  grip.onpointerup = () => end(true);
  grip.onpointercancel = () => end(false);
  frame = requestAnimationFrame(tick);
});
sheet.addEventListener('keydown', e => {
  const row = e.target.closest('.grip')?.closest('.seat'), step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (!row || !step) return;
  e.preventDefault();
  const from = S.players.findIndex(p => p.id === +row.dataset.id), to = from + step;
  if (to < 0 || to >= S.players.length) return;
  movePlayer(from, to);
  $('#grip-' + row.dataset.id).focus();
  $('#moved').textContent = `${label(S.players[to], to)} is now number ${to + 1} of ${S.players.length}`;
});
const player = id => S.players.find(p => p.id === +id);

// ---------- Actions ----------
const home = f => () => { f(); draw(); };
const acts = {
  rules: () => show('rules'), privacy: () => show('privacy'), players: () => show('players'), packs: () => show('packs'), quit: () => show('quit'), close: () => sheet.close(),
  fewer: home(() => S.bluffers--), extra: home(() => S.bluffers++), surprise: home(() => S.surprise = !S.surprise),
  clue: v => { S.clue = v; draw(); },
  shorter: home(() => S.minutes = TIMES[TIMES.indexOf(S.minutes) - 1]), longer: home(() => S.minutes = TIMES[TIMES.indexOf(S.minutes) + 1]),
  start: home(() => { unlock(); deal(); }),
  next() {
    const R = S.round; R.seen = false;
    if (++R.turn >= R.people.length) { R.turn = R.people.length - 1; unlock(); S.screen = 'talk'; if (R.left) R.endAt = Date.now() + R.left * 1000; }
    draw();
  },
  pause: home(() => { const R = S.round; if (R.endAt) { R.left = leftNow(); R.endAt = null; } else R.endAt = Date.now() + R.left * 1000; }),
  more: home(() => { const R = S.round; unlock(); if (R.endAt) R.endAt += 30000; else if (R.left) R.left += 30; else { R.left = 30; R.endAt = Date.now() + 30000; } }),
  reveal: home(() => { S.round.endAt = null; S.screen = 'result'; }),
  award: v => { award(v); draw(); },
  menu() { S.round = null; S.screen = 'home'; if (sheet.open) sheet.close(); else draw(); },
  add: addPlayer,
  drop(v) { S.players = S.players.filter(p => p.id !== +v); S.bluffers = Math.min(S.bluffers, maxImposters()); save(); show('players'); },
  swap(v) {
    const p = player(v), taken = S.players.filter(q => q !== p).map(q => q.cast);
    let c = p.cast; do c = (c + 1) % CAST.length; while (taken.includes(c) && c !== p.cast);
    p.cast = c === p.cast ? (c + 1) % CAST.length : c; save(); show('players');
  },
  zero() { S.players.forEach(p => p.score = 0); save(); show('players'); },
  pack(v) { S.on = S.on.includes(v) ? S.on.filter(i => i !== v) : [...S.on, v]; save(); show('packs'); },
  all() { S.on = packs().filter(p => !p.adult || S.on.includes(p.id)).map(p => p.id); save(); show('packs'); },
  none() { S.on = []; show('packs'); },
  make() { editing = { name: '', text: '' }; show('make'); },
  edit(v) { const p = S.custom.find(q => q.id === v); editing = { id: v, name: p.name, text: p.words.map(x => x.w + (x.c ? ', ' + x.c : '')).join('\n') }; show('make'); },
  keep() {
    const name = $('#pack-name').value.trim(), seen = new Set(), words = [];
    for (const line of $('#pack-words').value.split('\n')) {
      const [w, ...c] = line.split(','), k = w.trim().slice(0, 40);
      if (k && !seen.has(k.toLowerCase())) { seen.add(k.toLowerCase()); words.push({ w: k, c: c.join(',').trim().slice(0, 40) }); }
    }
    if (!name || words.length < 3) { $('#pack-error').textContent = name ? 'Add at least 3 different words.' : 'Give your pack a name.'; return; }
    const id = editing.id || 'my' + Date.now(), pack = { id, name, words, mine: true };
    S.custom = editing.id ? S.custom.map(p => p.id === id ? pack : p) : [pack, ...S.custom];
    if (!S.on.includes(id)) S.on.push(id);
    save(); show('packs');
  },
  bin() { S.custom = S.custom.filter(p => p.id !== editing.id); S.on = S.on.filter(i => i !== editing.id); delete S.used[editing.id]; save(); show('packs'); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) acts[b.dataset.do](b.dataset.v); });
sheet.addEventListener('input', e => { const p = e.target.dataset.id && player(e.target.dataset.id); if (p) { p.name = e.target.value; save(); } });
sheet.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.id) return;
  const all = [...sheet.querySelectorAll('input')], n = all[all.indexOf(e.target) + 1];
  if (n) n.focus(); else if (e.target.value.trim()) addPlayer(); else e.target.blur();
});

// ---------- Boot ----------
function boot(handed) {
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(STORE) || localStorage.getItem(OLD_STORE)); } catch {}
  adopt(stored || handed);
  draw();
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js')
  .then(() => navigator.serviceWorker.ready)
  .then(() => { saved = true; const el = $('#offline'); if (el) el.innerHTML = offlineNote(); return navigator.storage?.persist?.(); })
  .catch(() => {});
}
