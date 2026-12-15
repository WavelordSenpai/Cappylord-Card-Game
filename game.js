'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const COL = {
  R: ['Red', '#e53935', '#ff8a65'],
  O: ['Orange', '#fb8c00', '#ffcc80'],
  Y: ['Yellow', '#fdd835', '#fff59d'],
  G: ['Green', '#43a047', '#a5d6a7'],
  B: ['Blue', '#1e88e5', '#90caf9'],
  I: ['Indigo', '#3949ab', '#9fa8da'],
  V: ['Violet', '#8e24aa', '#ce93d8'],
  W: ['White', '#9e9e9e', '#ffffff']
};
const CN = { Red: 'R', Orange: 'O', Yellow: 'Y', Green: 'G', Blue: 'B', Indigo: 'I', Violet: 'V', White: 'W' };
const TR = { 'CappyForm': 'C', 'Fusion CappyForm': 'F', 'Spell': 'S', 'Trap': 'T', 'Relic': 'R', 'Field': 'D', 'Fusion Spell': 'X' };
const RR = { Common: 'c', Rare: 'r', Epic: 'e', Legendary: 'l', 'God-tier': 'g' };
const RAR = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', g: 'God-tier' };
const ICON = { C: '🦫', F: '✨', S: '📜', T: '🪤', R: '💎', D: '🌐', X: '🌀' };

let CARDS = {}, BASE = {}, DECKS = [];
(window.CARDS_DATA || []).forEach(d => {
  let k = DECKS.find(z => z.name === d.deck);
  if (!k) DECKS.push(k = { name: d.deck, list: [] });
  BASE[d.name] = {
    n: d.name, c: CN[d.color] || 'W', t: TR[d.type] || 'C',
    p: d.power || 0, h: d.hp || 0, x: d.text || '',
    r: RR[d.rarity] || 'c', k: d.kind || 'cappy',
    bf: d.befriended_by || null, lo: d.lore || '',
    ap: d.art_prompt || '', file: d.file || ''
  };
  k.list.push([d.name, d.qty || 1]);
});

let S = Object.assign({ sound: 1, anim: 1, shine: 1, dark: 1 }, ls('cl_set') || {});
let U = null, scr = 'login', D = { edits: {}, art: {}, back: null, stats: { w: 0, l: 0 } }, edit = false;
let IS_ADMIN = sessionStorage.getItem('cl_admin') === '1';

const loadCards = () => {
  CARDS = {};
  Object.keys(BASE).forEach(n => CARDS[n] = { ...BASE[n], ...(D.edits[n] || {}) });
};
loadCards();

const save = () => { if (U) ls('cl_d_' + U, D); };
const who = () => {
  const el = $('#who');
  if (el) el.innerHTML = U ? `👤 ${esc(U)} · ${D.stats.w}W/${D.stats.l}L` : '⚠ Guest: progress will not save';
};
const USERS_KEY = 'cappylord_users';
const getUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; } };
const isNameTaken = n => getUsers().some(u => String(u).trim().toLowerCase() === n.trim().toLowerCase());

// WebAudio SFX
let audioCtx = null;
function sfx(type) {
  if (!S.sound) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const playTone = (freq, dur, wave = 'triangle', delay = 0, vol = 0.08) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = wave; o.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now + delay); o.stop(now + delay + dur);
    };
    if (type === 'summon') { playTone(330, 0.1); playTone(494, 0.14, 'triangle', 0.07); }
    else if (type === 'attack') { playTone(220, 0.08, 'sawtooth'); playTone(140, 0.14, 'sawtooth', 0.06); }
    else if (type === 'hit') { playTone(110, 0.16, 'square', 0, 0.09); }
    else if (type === 'destroy') { playTone(180, 0.12, 'sawtooth'); playTone(95, 0.25, 'sawtooth', 0.09); }
    else if (type === 'spell') { playTone(523, 0.1, 'sine'); playTone(659, 0.14, 'sine', 0.07); }
    else if (type === 'trap') { playTone(620, 0.09, 'square'); playTone(440, 0.16, 'square', 0.08); }
    else if (type === 'fusion') { playTone(392, 0.12); playTone(523, 0.12, 'triangle', 0.1); playTone(784, 0.28, 'sine', 0.2); }
    else if (type === 'win') { playTone(523, 0.12); playTone(659, 0.12, 'triangle', 0.12); playTone(784, 0.3, 'triangle', 0.24); }
    else if (type === 'lose') { playTone(300, 0.16); playTone(210, 0.28, 'sawtooth', 0.14); }
    else playTone(440, 0.05, 'sine', 0, 0.04);
  } catch (e) {}
}

function doLogin(name) {
  name = (name || '').trim();
  if (!name) return msg('Type a username first');
  if (name.length < 3) return msg('Name must be 3+ letters');
  const exists = isNameTaken(name);
  if (!exists) { const u = getUsers(); u.push(name); localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
  U = name;
  D = Object.assign({ edits: {}, art: {}, back: null, stats: { w: 0, l: 0 } }, ls('cl_d_' + name) || {});
  ls('cl_last', name);
  loadCards(); who(); go('menu');
  msg(exists ? `Welcome back, ${name}!` : `Welcome new player, ${name}!`);
}
function doGuest() {
  U = null;
  D = { edits: {}, art: {}, back: null, stats: { w: 0, l: 0 } };
  loadCards(); who(); go('menu');
}

function go(id) {
  scr = id;
  document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id));
  const t = $('#top'); if (t) t.style.display = id === 'login' ? 'none' : 'flex';
  const pv = $('#pv'); if (pv) pv.hidden = true;
  if (id === 'col') renderCol();
  if (id === 'fb') renderFb();
  if (id === 'play') renderPlay();
  if (id === 'set') renderSet();
  if (id === 'playbook') renderPlaybook();
}

const modal = h => { $('#mb').innerHTML = h; $('#md').hidden = false; };
const closeM = () => { $('#md').hidden = true; };
const soon = t => modal(`<h3>Coming Soon</h3><p>${esc(t || 'Not ready yet.')}</p>`);
const msg = t => {
  const e = $('#ts'); if (!e) return;
  e.textContent = t; e.style.display = 'block';
  clearTimeout(msg.t);
  msg.t = setTimeout(() => e.style.display = 'none', 2400);
};

function applyS() {
  document.body.classList.toggle('light', !S.dark);
  document.body.classList.toggle('noanim', !S.anim);
  document.body.classList.toggle('noshine', !S.shine);
  ls('cl_set', S);
}

function backSVG() {
  return `<svg viewBox="0 0 180 260" width="100%" height="100%"><rect width="180" height="260" rx="14" fill="#1b0f4d"/><rect x="6" y="6" width="168" height="248" rx="10" fill="none" stroke="#D4AF37" stroke-width="3"/><text x="90" y="42" text-anchor="middle" font-size="18" font-weight="900" fill="#FFE27A" font-family="Georgia">CAPPYLORD</text><circle cx="90" cy="135" r="55" fill="none" stroke="#FFD75E" stroke-width="4"/><ellipse cx="90" cy="142" rx="21" ry="16" fill="#d9a441"/><circle cx="74" cy="128" r="5" fill="#d9a441"/><circle cx="106" cy="128" r="5" fill="#d9a441"/><circle cx="83" cy="139" r="2.3" fill="#2a1766"/><circle cx="97" cy="139" r="2.3" fill="#2a1766"/><text x="90" y="236" text-anchor="middle" font-size="8.5" fill="#FFE27A">CAPPYLORD · CappyVerse</text></svg>`;
}
function backEl() {
  const d = document.createElement('div'); d.className = 'card back nt';
  if (D.back) d.innerHTML = `<img src="${D.back}" style="width:100%;height:100%;border-radius:12px;object-fit:cover">`;
  else d.innerHTML = `<img src="assets/card-back.png" onerror="this.style.display='none';this.parentNode.innerHTML='${backSVG().replace(/'/g, "\\'")}'" style="width:100%;height:100%;border-radius:12px;object-fit:cover">`;
  return d;
}

function cardArtHtml(n, c, cl) {
  const u = D.art[n];
  if (u) return `<img src="${u}" alt="${esc(n)}">`;
  const ph = `<div class="ph" style="background:linear-gradient(145deg,${cl[1]},${cl[2]})"><span>${ICON[c.t] || '🦫'}</span><b>${esc(n)}</b></div>`;
  if (c.file) {
    return `<img src="${esc(c.file)}" alt="${esc(n)}" onerror="this.outerHTML=this.dataset.fb" data-fb="${esc(ph)}">`;
  }
  return ph;
}

function cardEl(n, o = {}) {
  const c = CARDS[n]; if (!c) return document.createElement('div');
  const cl = COL[c.c] || COL.W, cr = c.t === 'C' || c.t === 'F';
  const d = document.createElement('div');
  d.className = 'card r-' + c.r + ' col-' + c.c + (o.sm ? ' sm' : '') + (o.hd ? ' hd' : '') + (o.nt ? ' nt' : '');
  d.dataset.n = n;
  const tagTxt = (c.k === 'familiar' ? 'FAMILIAR - ' + (c.bf || '') : c.k === 'spirit' ? 'SPIRIT' : c.k === 'cappy' ? 'CAPPY' : c.t === 'D' ? 'FIELD' : c.t === 'R' ? 'RELIC' : c.t === 'T' ? 'TRAP' : c.t === 'X' ? 'FUSION' : 'SPELL') + ' · ' + cl[0];
  d.innerHTML = `<div class="in"><div class="nm">${esc(n)}</div><div class="bar"></div><div class="art" style="box-shadow:inset 0 0 16px ${cl[1]}">${cardArtHtml(n, c, cl)}</div><div class="tp">${esc(tagTxt)}</div><div class="tx">${esc(c.x)}</div>${cr ? `<div class="pw">${o.p ?? c.p}</div><div class="hp">${o.h ?? c.h}</div>` : ''}<i class="gem"></i></div><div class="holo"></div>`;
  if (o.tag) d.insertAdjacentHTML('beforeend', `<em class="tag">${esc(o.tag)}</em>`);
  return d;
}

let V = { rx: -8, ry: 20, z: 1.4, auto: 1, t: null }, raf = 0;
function view(n) {
  const c = CARDS[n]; if (!c) return;
  $('#ff').replaceChildren(cardEl(n, { nt: 1 })); $('#fk').replaceChildren(backEl());
  $('#vi').innerHTML = `<div class="tb">${esc(c.k.toUpperCase())} · ${esc(RAR[c.r])}</div><h3>${esc(n)}</h3>${c.k === 'familiar' ? `<p><b>Bond (${esc(c.bf || '')}):</b> +1 Power, +1 HP for both when on the same field.</p>` : ''}<p><b>Color:</b> ${COL[c.c][0]} · <b>Rarity:</b> ${RAR[c.r]}</p>${c.t === 'C' || c.t === 'F' ? `<p><b>Power</b> ${c.p} · <b>HP</b> ${c.h}</p>` : ''}<p><b>Ability:</b> ${esc(c.x)}</p>${c.lo ? `<p><b>Lore:</b> ${esc(c.lo)}</p>` : ''}`;
  V = { rx: -8, ry: 20, z: 1.4, auto: 1, t: null }; $('#va').textContent = 'Spin: On'; $('#vw').hidden = false;
  cancelAnimationFrame(raf);
  (function f() {
    if ($('#vw').hidden) return;
    if (V.t !== null) { V.ry += (V.t - V.ry) * 0.18; if (Math.abs(V.t - V.ry) < 0.5) V.t = null; }
    else if (V.auto) V.ry += 0.5;
    $('#cube').style.transform = `scale(${V.z}) rotateX(${V.rx}deg) rotateY(${V.ry}deg)`;
    raf = requestAnimationFrame(f);
  })();
}

function renderCol() {
  const sel = $('#cf'); if (sel && sel.options.length < 2) Object.keys(COL).forEach(k => sel.add(new Option(COL[k][0], k)));
  const g = $('#cg'); if (!g) return;
  const kf = $('#ck') ? $('#ck').value : '*';
  const rf = $('#cr') ? $('#cr').value : '*';
  const q = ($('#csearch') ? $('#csearch').value : '').toLowerCase().trim();
  g.replaceChildren();
  const list = Object.keys(CARDS).filter(n => {
    const c = CARDS[n];
    if (sel && sel.value !== '*' && c.c !== sel.value) return false;
    if (rf !== '*' && c.r !== rf) return false;
    if (kf === 'fusion') { if (!(c.t === 'X' || c.t === 'F')) return false; }
    else if (kf !== '*' && c.k !== kf) return false;
    if (q && !n.toLowerCase().includes(q) && !c.x.toLowerCase().includes(q)) return false;
    return true;
  });
  if (!list.length) { g.innerHTML = '<p style="opacity:.7">No cards match those filters.</p>'; return; }
  list.forEach(n => { const e = cardEl(n); e.onclick = () => edit ? editCard(n) : view(n); g.append(e); });
}

function editCard(n) {
  const c = CARDS[n], cr = c.t === 'C' || c.t === 'F';
  modal(`<h3>Edit ${esc(n)}</h3><div style="text-align:center"><div id="ep"></div></div>${cr ? `<p>Power <input id="e1" type="number" value="${c.p}" style="width:70px"> HP <input id="e2" type="number" value="${c.h}" style="width:70px"></p>` : ''}<textarea id="e3" rows="3" style="width:100%">${esc(c.x)}</textarea><p><button id="e6" class="g">Reset card</button></p>`);
  $('#ep').replaceChildren(cardEl(n, { nt: 1 }));
  const up = () => { const q = CARDS[n]; if (cr) { q.p = +$('#e1').value || 0; q.h = +$('#e2').value || 0; } q.x = $('#e3').value; D.edits[n] = { p: q.p, h: q.h, x: q.x }; save(); };
  document.querySelectorAll('#mb input[type=number],#e3').forEach(i => i.oninput = up);
  $('#e6').onclick = () => { delete D.edits[n]; CARDS[n] = { ...BASE[n] }; save(); editCard(n); renderCol(); };
}

// === PLAY SETUP (SOLO + LOCAL PASS-AND-PLAY 2-4 PLAYERS) ===
let localPlayerCount = 2;
function renderPlay() {
  const pd = $('#pd'); if (!pd) return;
  pd.innerHTML = '';
  DECKS.forEach(d => {
    const b = document.createElement('button');
    b.textContent = `▶ ${d.name} (${d.list.reduce((a, x) => a + x[1], 0)} cards)`;
    b.onclick = () => startSoloGame(d.name);
    pd.append(b);
  });
  if (!DECKS.length) pd.innerHTML = '<p>No decks found. Check cards.js</p>';
  document.querySelectorAll('[data-lmode]').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.lmode) === localPlayerCount);
    btn.onclick = () => { localPlayerCount = Number(btn.dataset.lmode); renderPlay(); };
  });
  renderLocalDecks();
}

function renderLocalDecks() {
  const wrap = $('#localDecks'); if (!wrap || !DECKS.length) return;
  let html = '';
  for (let i = 0; i < localPlayerCount; i++) {
    const defDeck = DECKS[i % DECKS.length].name;
    html += `<div class="local-player-row">
      <input id="lpName${i}" value="${i === 0 && U ? esc(U) : 'Player ' + (i + 1)}" maxlength="16" placeholder="Player ${i + 1}">
      <select id="lpDeck${i}">${DECKS.map(d => `<option value="${esc(d.name)}" ${d.name === defDeck ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
    </div>`;
  }
  html += `<button id="startLocalBtn" style="width:100%;margin-top:8px">▶ Start ${localPlayerCount}-Player Pass-and-Play</button>`;
  wrap.innerHTML = html;
  const goBtn = $('#startLocalBtn');
  if (goBtn) goBtn.onclick = () => {
    const configs = [];
    for (let i = 0; i < localPlayerCount; i++) {
      const nm = ($('#lpName' + i)?.value || '').trim() || `Player ${i + 1}`;
      const dk = $('#lpDeck' + i)?.value || DECKS[0].name;
      configs.push({ name: nm, deck: dk });
    }
    startLocalGame(configs);
  };
}

// === UNIFIED DUEL ENGINE ===
let G = null;

function buildDeckPools(deckName) {
  const d = DECKS.find(x => x.name === deckName) || DECKS[0];
  const main = [], extra = [];
  d.list.forEach(([name, qty]) => {
    const c = CARDS[name];
    for (let i = 0; i < qty; i++) {
      if (c && c.t === 'F') extra.push(name);
      else main.push(name);
    }
  });
  return { deck: shuffle(main), extra };
}

function makePlayer(idx, name, deckName, isAI) {
  const { deck, extra } = buildDeckPools(deckName);
  const hand = [];
  for (let i = 0; i < 5; i++) if (deck.length) hand.push(deck.shift());
  return {
    idx, name, deckName, isAI,
    hp: 20, maxHp: 20,
    deck, extra, hand,
    field: [], // { n, hp, maxHp, p, hasAttacked, frozen, atkBonus, seraphShieldUsed }
    spell: [null, null, null],
    grave: [],
    fieldZone: null,
    fm: 0,
    shieldTurns: 0,
    griffinUsed: false,
    wavelordChainUsed: false,
    prismaluxUsed: false,
    lastSpell: null
  };
}

function startSoloGame(deckName) {
  const aiDeck = DECKS.find(x => x.name !== deckName) || DECKS[0];
  G = {
    mode: 'solo',
    players: [
      makePlayer(0, U || 'You', deckName, false),
      makePlayer(1, 'AI', aiDeck.name, true)
    ],
    turnIdx: 0,
    viewOppIdx: 1,
    turnNum: 1,
    ply: 1,
    phase: 'main',
    summonedThisTurn: false,
    spellSetThisTurn: false,
    selectedSlot: null,
    pickedHandIdx: null,
    pendingDiscard: false,
    passLocked: false,
    chainState: null, // { left, slotIdx } for Cosmic Wavelord Collapse Chain
    log: [`Solo Duel started! ${U || 'You'} (${deckName}) vs AI (${aiDeck.name})`]
  };
  sfx('summon');
  go('game');
  renderGame();
}

function startLocalGame(configs) {
  const players = configs.map((cfg, idx) => makePlayer(idx, cfg.name, cfg.deck, false));
  G = {
    mode: 'local',
    players,
    turnIdx: 0,
    viewOppIdx: 1,
    turnNum: 1,
    ply: 1,
    phase: 'main',
    summonedThisTurn: false,
    spellSetThisTurn: false,
    selectedSlot: null,
    pickedHandIdx: null,
    pendingDiscard: false,
    passLocked: true,
    chainState: null,
    log: [`${players.length}-Player Pass-and-Play started!`]
  };
  sfx('summon');
  go('game');
  renderGame();
}

function activePlayer() { return G.players[G.turnIdx]; }
function aliveOpponents(fromIdx = G.turnIdx) {
  return G.players.filter(p => p.idx !== fromIdx && p.hp > 0);
}
function viewedOpponent() {
  const cur = G.players[G.viewOppIdx];
  if (cur && cur.idx !== G.turnIdx && cur.hp > 0) return cur;
  const opps = aliveOpponents();
  if (opps.length) { G.viewOppIdx = opps[0].idx; return opps[0]; }
  return G.players[1] || G.players[0];
}

// Compute effective Power/HP including Familiar Bond, Field Spells, Relics, Continuous Cappys
function getBoardColors(player) {
  const cols = new Set();
  player.field.forEach(m => {
    const c = CARDS[m.n];
    if (!c) return;
    if (m.n === 'Prismalux the Vortex Crown') Object.keys(COL).forEach(k => cols.add(k));
    else cols.add(c.c);
  });
  return cols;
}

function isBonded(player, m) {
  const c = CARDS[m.n]; if (!c) return false;
  if (c.k === 'familiar' && c.bf) {
    return player.field.some(x => x.n === c.bf);
  }
  return player.field.some(x => {
    const xc = CARDS[x.n];
    return xc && xc.k === 'familiar' && xc.bf === m.n;
  });
}

function getEffectiveStats(player, m, isDefending = false) {
  const c = CARDS[m.n];
  let p = m.p + (m.atkBonus || 0), h = m.hp;
  if (isBonded(player, m)) { p += 1; h += 1; }
  // Global Field Spells across all players
  const fields = G.players.map(pl => pl.fieldZone).filter(Boolean);
  if (fields.includes('Solar Field') && c.c === 'Y') h += 1;
  if (fields.includes('Ocean Field') && c.c === 'B' && (isDefending || m.pos === 'DEF')) p += 1;
  // Player's continuous Cappys & Relics
  if (player.field.some(x => x.n === 'Bard Cappy') && c.c === 'Y') p += 1;
  if (player.field.some(x => x.n === 'Tide Bard') && c.c === 'B') h += 1;
  if (player.spell.includes('Crown of Courage') && c.c === 'R') p += 2;
  if (m.n === 'Warrior Cappy' && player.field.filter(x => x !== m && CARDS[x.n].c === 'R').length > 0) p += 1;
  if (m.n === 'Cyberpunk Cappy' && player.field.some(x => CARDS[x.n].c === 'G')) p += 1;
  if (m.n === 'Colorburst Myconid') p += getBoardColors(player).size;
  return { p: Math.max(0, p), h: Math.max(0, h), bonded: isBonded(player, m) };
}

function showFx(text, cls = 'fx-dmg') {
  const fx = $('#fxLayer'); if (!fx) return;
  fx.innerHTML = `<div class="${cls}">${esc(text)}</div>`;
  clearTimeout(showFx.t);
  showFx.t = setTimeout(() => { if ($('#fxLayer')) $('#fxLayer').innerHTML = ''; }, 1050);
}

function shakeBoard() {
  const b = $('#ygoBoard'); if (!b || !S.anim) return;
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
}

function showFusionAnim(cardName, cb) {
  const ov = $('#fusionOverlay'), pv = $('#fusionCardPreview');
  if (!ov || !pv || !S.anim) { if (cb) cb(); return; }
  pv.replaceChildren(cardEl(cardName, { nt: 1 }));
  ov.hidden = false;
  shakeBoard();
  sfx('fusion');
  setTimeout(() => { ov.hidden = true; if (cb) cb(); }, 1300);
}

function slotEl(content, cls = '', onClick) {
  const s = document.createElement('div');
  s.className = 'slot' + (cls ? ' ' + cls : '');
  if (content) s.append(content); else s.innerHTML = '<span style="opacity:.45">—</span>';
  if (onClick) s.onclick = onClick;
  return s;
}

function renderGame() {
  if (!G) return;
  const me = activePlayer();
  const opp = viewedOpponent();

  // Pass-and-Play privacy overlay
  const passOv = $('#passOverlay');
  if (passOv) {
    if (G.mode === 'local' && G.passLocked && !me.isAI) {
      $('#passTitle').textContent = `Pass to ${me.name}`;
      $('#passSub').textContent = `Turn ${G.turnNum} · Tap below when ready so only ${me.name} sees this hand.`;
      passOv.hidden = false;
    } else {
      passOv.hidden = true;
    }
  }

  // Board Field tint & visual Field Banner
  const board = $('#ygoBoard');
  const fz = me.fieldZone || opp.fieldZone;
  const FIELD_DESC = {
    'Solar Field': '☀️ SOLAR FIELD ACTIVE — All Yellow Cappys gain +1 HP',
    'Ocean Field': '🌊 OCEAN FIELD ACTIVE — Blue Cappys gain +1 Power when defending',
    'Garden Field': '🌿 GARDEN FIELD ACTIVE — Heal 1 HP at start of each of your turns'
  };
  const fieldCls = fz === 'Solar Field' ? 'field-solar' : fz === 'Ocean Field' ? 'field-ocean' : fz === 'Garden Field' ? 'field-garden' : '';
  if (board) {
    board.classList.remove('field-solar', 'field-ocean', 'field-garden');
    if (fieldCls) board.classList.add(fieldCls);
  }
  const fbEl = $('#fieldBanner');
  if (fbEl) {
    if (fz) {
      fbEl.hidden = false;
      fbEl.className = 'field-banner' + (fieldCls ? ' ' + fieldCls : '');
      fbEl.textContent = FIELD_DESC[fz] || ('🌐 ' + fz);
    } else {
      fbEl.hidden = true;
    }
  }

  // Multi-player HUD (3-4 players or 2p local)
  const mhud = $('#multiHud');
  if (mhud) {
    if (G.mode === 'local') {
      mhud.hidden = false;
      mhud.innerHTML = G.players.map(p => {
        const isTurn = p.idx === G.turnIdx;
        const isView = p.idx === opp.idx;
        const ko = p.hp <= 0;
        return `<div class="multi-chip ${isTurn ? 'active' : ''} ${isView ? 'viewing' : ''} ${ko ? 'ko' : ''}" data-pview="${p.idx}">
          <div><b>${esc(p.name)}</b> ${isTurn ? '⭐' : ''} ${ko ? '💀' : ''}</div>
          <div>❤️ ${p.hp}/${p.maxHp} · 🃏 ${p.hand.length} · 🦫 ${p.field.length}</div>
        </div>`;
      }).join('');
      mhud.querySelectorAll('[data-pview]').forEach(el => {
        el.onclick = () => {
          const idx = Number(el.dataset.pview);
          if (idx !== G.turnIdx && G.players[idx].hp > 0) {
            G.viewOppIdx = idx;
            renderGame();
          }
        };
      });
    } else {
      mhud.hidden = true;
    }
  }

  // Opponent header
  const hpPct = (v, max = 20) => Math.max(0, Math.min(100, v / max * 100)) + '%';
  $('#oppAv').textContent = opp.isAI ? '🤖' : '🧢';
  $('#oppLabel').textContent = opp.name;
  $('#aiDeckName').textContent = opp.deckName;
  $('#aiHpBar').style.width = hpPct(opp.hp, opp.maxHp);
  $('#aiHpTxt').textContent = `${opp.hp} / ${opp.maxHp} HP`;
  $('#h1').textContent = `Hand ${opp.hand.length} · Deck ${opp.deck.length} · FM ${opp.fm}`;

  // Active player header
  $('#youName').textContent = `${me.name} (${me.deckName})`;
  $('#youHpBar').style.width = hpPct(me.hp, me.maxHp);
  $('#youHpTxt').textContent = `${me.hp} / ${me.maxHp} HP`;
  $('#h0').textContent = `FM ${me.fm} · Deck ${me.deck.length}${me.shieldTurns ? ' · 🛡️Shield' : ''}`;

  // Turn / Phase badge & prompt
  const isHumanTurn = !me.isAI && !(G.mode === 'local' && G.passLocked);
  const selCard = G.selectedSlot != null ? me.field[G.selectedSlot] : null;
  const canAttackNow = isHumanTurn && (G.ply || 1) >= 2;
  const canDirectNow = Boolean(canAttackNow && selCard && selCard.pos !== 'DEF' && !selCard.hasAttacked && !selCard.frozen && opp.field.length === 0);

  $('#turnBadge').textContent = `Turn ${G.turnNum} (Step ${G.ply || 1}) · ${me.name}'s ${G.phase.toUpperCase()} PHASE${G.mode === 'local' ? ' · Pass-and-Play' : ''}`;
  $('#ph').textContent = `${me.name} — ${G.phase} phase`;

  const oppBar = $('#oppTopBar');
  if (oppBar) {
    oppBar.classList.toggle('direct-target', canDirectNow);
    oppBar.onclick = canDirectNow ? () => attackTarget(-1) : null;
  }
  const directBtn = $('#directAtkBtn');
  if (directBtn) {
    directBtn.hidden = !canDirectNow;
    directBtn.onclick = () => attackTarget(-1);
  }

  const bm = $('#battleMsg');
  if (bm) {
    if (me.isAI) bm.textContent = 'AI is thinking…';
    else if (G.pendingDiscard) bm.textContent = `Hand limit 7! Tap a card in hand to discard (${me.hand.length}/7)`;
    else if (G.chainState) bm.textContent = `Collapse Chain! Play a Spell free (${G.chainState.left} left) or press End Turn`;
    else if (selCard && selCard.pos === 'DEF') bm.textContent = `${selCard.n} is in DEFENSE mode (horizontal). Switch to ATK to attack!`;
    else if (canDirectNow) bm.textContent = `${opp.name} has NO Cappys! Tap ⚡ Direct Attack, empty slot, or ${opp.name}'s banner!`;
    else if (selCard && opp.field.length > 0 && canAttackNow) bm.textContent = `Attacker picked — tap an enemy Cappy (${opp.name}) first!`;
    else if (selCard && (G.ply || 1) === 1) bm.textContent = `Turn 1: switch ATK/DEF freely — attacking unlocks Turn 2+`;
    else if (G.phase === 'battle') bm.textContent = 'Battle Phase — tap your ATK Cappy to attack';
    else bm.textContent = 'Main Phase — play cards, or tap your Cappy to switch ATK/DEF or attack';
  }

  // Buttons state
  $('#np').disabled = !isHumanTurn || G.phase === 'battle' || G.pendingDiscard;
  $('#endTurn').disabled = !isHumanTurn || G.pendingDiscard;
  const swBtn = $('#sw');
  if (swBtn) {
    swBtn.disabled = !isHumanTurn || !me.field.length;
    swBtn.textContent = selCard ? (selCard.pos === 'DEF' ? '🔄 To ATK' : '🔄 To DEF') : '🔄 ATK ↔ DEF';
  }
  const hasShiftTarget = isHumanTurn && (
    (me.field.some(m => m.n === 'Ember Cat') && me.fm >= 2) ||
    (me.field.some(m => m.n === 'Prismalux the Vortex Crown') && !me.prismaluxUsed)
  );
  $('#ps').disabled = !hasShiftTarget;

  // Opponent Monster Zone (#f1)
  const f1 = $('#f1');
  if (f1) {
    f1.replaceChildren();
    for (let i = 0; i < 5; i++) {
      const m = opp.field[i];
      if (m) {
        const isDef = m.pos === 'DEF';
        const st = getEffectiveStats(opp, m, true);
        const e = cardEl(m.n, { p: st.p, h: st.h });
        const cls = 'filled' + (isDef ? ' pos-def' : ' pos-atk') + (canAttackNow && selCard && selCard.pos !== 'DEF' ? ' targetable' : '');
        const sl = slotEl(e, cls, () => {
          if (selCard && isHumanTurn) attackTarget(i);
          else view(m.n);
        });
        sl.insertAdjacentHTML('beforeend', `<span class="pos-badge ${isDef ? 'def' : 'atk'}">${isDef ? '🛡️ DEF' : '⚔️ ATK'}</span>`);
        if (st.bonded) sl.insertAdjacentHTML('beforeend', '<span class="bond-badge">BOND +1/+1</span>');
        if (m.frozen) sl.insertAdjacentHTML('beforeend', '<span class="frozen-badge">FROZEN</span>');
        f1.append(sl);
      } else {
        const sl = slotEl(null, canDirectNow ? 'targetable' : '', () => {
          if (selCard && isHumanTurn) attackTarget(-1);
        });
        f1.append(sl);
      }
    }
  }

  // Opponent Spell/Trap Zone (#s1)
  const s1 = $('#s1');
  if (s1) {
    s1.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const n = opp.spell[i];
      if (n) {
        const c = CARDS[n];
        if (c && c.t === 'T') {
          const td = document.createElement('div'); td.className = 'trap-face-down'; td.textContent = '🪤 SET TRAP';
          s1.append(slotEl(td, 'filled', () => msg('Face-down Trap')));
        } else {
          const e = cardEl(n, {});
          s1.append(slotEl(e, 'filled', () => view(n)));
        }
      } else s1.append(slotEl(null, 'spell-slot'));
    }
  }

  // Active Player Spell/Trap Zone (#s0)
  const s0 = $('#s0');
  if (s0) {
    s0.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const n = me.spell[i];
      if (n) {
        const e = cardEl(n, { tag: CARDS[n].t === 'T' ? 'TRAP' : 'RELIC' });
        s0.append(slotEl(e, 'filled', () => view(n)));
      } else s0.append(slotEl(null, 'spell-slot'));
    }
  }

  // Active Player Monster Zone (#f0)
  const f0 = $('#f0');
  if (f0) {
    f0.replaceChildren();
    for (let i = 0; i < 5; i++) {
      const m = me.field[i];
      if (m) {
        const isDef = m.pos === 'DEF';
        const st = getEffectiveStats(me, m, isDef);
        const e = cardEl(m.n, { p: st.p, h: st.h });
        const isSel = G.selectedSlot === i;
        if (isSel) e.classList.add('sel');
        const sl = slotEl(e, 'filled' + (isDef ? ' pos-def' : ' pos-atk') + (isSel ? ' selected' : ''), () => {
          if (!isHumanTurn) return;
          G.selectedSlot = (G.selectedSlot === i) ? null : i;
          if (G.selectedSlot != null && canAttackNow && !m.frozen && !m.hasAttacked && m.pos !== 'DEF' && G.phase !== 'battle') {
            G.phase = 'battle';
          }
          renderGame();
        });
        const posBtn = document.createElement('button');
        posBtn.type = 'button';
        posBtn.className = `pos-badge ${isDef ? 'def' : 'atk'}`;
        posBtn.textContent = isDef ? '🛡️ DEF ↻' : '⚔️ ATK ↻';
        posBtn.title = 'Switch Attack / Defense';
        posBtn.onclick = ev => {
          ev.stopPropagation();
          if (isHumanTurn) toggleCardPos(i);
        };
        sl.append(posBtn);
        if (st.bonded) sl.insertAdjacentHTML('beforeend', '<span class="bond-badge">BOND +1/+1</span>');
        if (m.frozen) sl.insertAdjacentHTML('beforeend', '<span class="frozen-badge">FROZEN</span>');
        f0.append(sl);
      } else f0.append(slotEl(null, ''));
    }
  }

  // Field Cappy Action Bar (Switch ATK/DEF, Direct Attack, 3D View)
  const fabBar = $('#fieldActionBar');
  if (fabBar) {
    if (isHumanTurn && selCard) {
      const isDef = selCard.pos === 'DEF';
      const st = getEffectiveStats(me, selCard, isDef);
      fabBar.hidden = false;
      fabBar.innerHTML = `<div class="hand-action-info"><b>${esc(selCard.n)}</b> · <span>${isDef ? '🛡️ DEFENSE (90° Horizontal — protected from 1-hit KO)' : '⚔️ ATTACK (Vertical)'}</span> · P${st.p}/H${st.h}</div>
        <div class="hand-action-btns"><button id="fabTogglePos">${isDef ? '⚔️ Switch to ATK' : '🛡️ Switch to DEF'}</button>${canDirectNow ? '<button id="fabDirectAtk">⚡ Direct Attack</button>' : ''}<button class="g" id="fabView">3D View</button><button class="g" id="fabCancel">Done</button></div>`;
      $('#fabTogglePos').onclick = () => toggleCardPos(G.selectedSlot);
      if ($('#fabDirectAtk')) $('#fabDirectAtk').onclick = () => attackTarget(-1);
      $('#fabView').onclick = () => view(selCard.n);
      $('#fabCancel').onclick = () => { G.selectedSlot = null; renderGame(); };
    } else {
      fabBar.hidden = true;
    }
  }

  // Hand (hidden when passLocked)
  const hd = $('#hd'); hd.replaceChildren();
  const hab = $('#handActionBar');
  if (!(G.mode === 'local' && G.passLocked) && !me.isAI) {
    me.hand.forEach((n, i) => {
      const e = cardEl(n, {});
      if (G.pickedHandIdx === i) e.classList.add('picked');
      e.onclick = () => {
        if (G.pendingDiscard) { discardFromHand(i); return; }
        G.pickedHandIdx = (G.pickedHandIdx === i) ? null : i;
        renderGame();
      };
      hd.append(e);
    });
    if (hab && G.pickedHandIdx != null && me.hand[G.pickedHandIdx]) {
      const pn = me.hand[G.pickedHandIdx], pc = CARDS[pn];
      hab.hidden = false;
      const actLabel = pc.t === 'C' ? 'Summon Cappy' : pc.t === 'T' ? 'Set Trap' : pc.t === 'R' ? 'Equip Relic' : pc.t === 'D' ? 'Activate Field' : pc.t === 'X' ? 'Fusion Summon' : 'Cast Spell';
      hab.innerHTML = `<div class="hand-action-info"><b>${esc(pn)}</b> (${COL[pc.c][0]} · ${pc.t === 'C' ? `P${pc.p}/H${pc.h}` : pc.k})<br><span style="opacity:.85">${esc(pc.x)}</span></div>
        <div class="hand-action-btns"><button id="habPlay">${actLabel}</button><button class="g" id="habView">3D View</button><button class="g" id="habCancel">Cancel</button></div>`;
      $('#habPlay').onclick = () => { const idx = G.pickedHandIdx; G.pickedHandIdx = null; playCard(idx); };
      $('#habView').onclick = () => view(pn);
      $('#habCancel').onclick = () => { G.pickedHandIdx = null; renderGame(); };
    } else if (hab) hab.hidden = true;
  } else if (hab) hab.hidden = true;

  // Mini slots
  const setMini = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  setMini('#aiFieldZone', opp.fieldZone || '—');
  setMini('#youFieldZone', me.fieldZone || '—');
  setMini('#aiDeckPile', opp.deck.length);
  setMini('#youDeckPile', me.deck.length);
  setMini('#aiGravePile', opp.grave.length);
  setMini('#youGravePile', me.grave.length);

  $('#aiGravePile').onclick = () => modal(`<h3>${esc(opp.name)} Grave (${opp.grave.length})</h3><p>${opp.grave.length ? opp.grave.map(esc).join('<br>') : 'Empty'}</p>`);
  $('#youGravePile').onclick = () => modal(`<h3>${esc(me.name)} Grave (${me.grave.length})</h3><p>${me.grave.length ? me.grave.map(esc).join('<br>') : 'Empty'}</p>`);
  $('#aiDeckPile').onclick = () => msg(`${opp.name} Deck: ${opp.deck.length} cards`);
  $('#youDeckPile').onclick = () => msg(`${me.name} Deck: ${me.deck.length} cards (Fusion Pool: ${me.extra.length})`);
  $('#aiFieldZone').onclick = () => { if (opp.fieldZone) view(opp.fieldZone); };
  $('#youFieldZone').onclick = () => { if (me.fieldZone) view(me.fieldZone); };
  $('#deckPile').textContent = `Deck: ${me.deck.length}`;
  $('#gravePile').textContent = `Grave: ${me.grave.length} · ${opp.name} Grave: ${opp.grave.length}`;
  $('#discardPick').textContent = G.pendingDiscard ? '⚠ Tap a card in hand to discard to 7!' : '';
  $('#lg').innerHTML = G.log.slice(-8).map(l => `<div>${esc(l)}</div>`).join('');
}

function discardFromHand(i) {
  const me = activePlayer();
  const [rem] = me.hand.splice(i, 1);
  me.grave.push(rem);
  G.log.push(`${me.name} discarded ${rem}`);
  if (me.hand.length <= 7) G.pendingDiscard = false;
  renderGame();
}

function checkGriffinNegate(caster, cardName) {
  const c = CARDS[cardName];
  if (!c || c.c !== 'R') return false;
  for (const opp of aliveOpponents(caster.idx)) {
    if (!opp.griffinUsed && opp.field.some(m => m.n === 'Sapphire Griffin')) {
      opp.griffinUsed = true;
      G.log.push(`Sapphire Griffin negated ${caster.name}'s Red card (${cardName})!`);
      showFx('NEGATED!', 'fx-trap');
      sfx('trap');
      return true;
    }
  }
  return false;
}

function checkTrapOnSpell(caster, spellName) {
  const opp = viewedOpponent();
  const idx = opp.spell.findIndex(n => n === 'Toroidal Mirror');
  if (idx >= 0) {
    opp.spell[idx] = null;
    opp.grave.push('Toroidal Mirror');
    caster.hp = Math.max(0, caster.hp - 3);
    G.log.push(`TRAP ACTIVATED! ${opp.name}'s Toroidal Mirror negated ${spellName} and dealt 3 dmg!`);
    showFx('TRAP ACTIVATED! -3', 'fx-trap');
    sfx('trap');
    return true;
  }
  return false;
}

function resolveSpellEffect(caster, opp, name) {
  const c = CARDS[name];
  caster.lastSpell = name;
  // Torus of Ken relic bonus
  if (caster.spell.includes('Torus of Ken')) caster.fm += 1;
  // Cosmic Sage bonus on Blue card
  if (c.c === 'B' && caster.field.some(m => m.n === 'Cosmic Sage')) caster.fm += 1;
  // Earth Shaman bonus on Green card
  if (c.c === 'G' && caster.field.some(m => m.n === 'Earth Shaman')) caster.fm += 1;

  if (name === 'Solar Flare') {
    if (opp.field.length) {
      const t = opp.field[0]; t.hp -= 3;
      G.log.push(`${caster.name} cast Solar Flare — 3 dmg to ${t.n}!`);
      if (t.hp <= 0) { opp.grave.push(t.n); opp.field.shift(); G.log.push(`${t.n} destroyed!`); }
    } else { opp.hp = Math.max(0, opp.hp - 2); G.log.push(`${caster.name} cast Solar Flare — 2 direct dmg!`); }
  } else if (name === 'Fractal Pulse') {
    const dmg = Math.max(1, getBoardColors(caster).size);
    if (opp.field.length) {
      const t = opp.field[0]; t.hp -= dmg;
      G.log.push(`${caster.name} cast Fractal Pulse — ${dmg} dmg to ${t.n}!`);
      if (t.hp <= 0) { opp.grave.push(t.n); opp.field.shift(); G.log.push(`${t.n} destroyed!`); }
    } else { opp.hp = Math.max(0, opp.hp - dmg); G.log.push(`${caster.name} cast Fractal Pulse — ${dmg} dmg!`); }
  } else if (name === 'Rage of Root') {
    caster.field.forEach(m => { if (CARDS[m.n].c === 'R') m.atkBonus = (m.atkBonus || 0) + 2; });
    G.log.push(`${caster.name} cast Rage of Root — Red Cappys +2 Power this turn!`);
  } else if (name === 'Sun Shield' || name === 'Vortex Shield') {
    caster.shieldTurns = 1;
    G.log.push(`${caster.name} cast ${name} — Cappys protected until next turn!`);
  } else if (name === 'War Drum') {
    const reds = caster.field.filter(m => CARDS[m.n].c === 'R').length;
    if (reds >= 2 && caster.deck.length) { caster.hand.push(caster.deck.shift()); G.log.push(`${caster.name} cast War Drum — drew 1 card!`); }
    else G.log.push(`${caster.name} cast War Drum (need 2+ Red Cappys to draw).`);
  } else if (name === 'Herb Bloom') {
    caster.hp = Math.min(caster.maxHp, caster.hp + 6);
    G.log.push(`${caster.name} cast Herb Bloom — healed 6 HP!`);
  } else if (name === 'Vine Growth') {
    caster.field.forEach(m => { if (CARDS[m.n].c === 'G') { m.hp += 1; m.atkBonus = (m.atkBonus || 0) + 1; } });
    G.log.push(`${caster.name} cast Vine Growth — Green Cappys +1/+1!`);
  } else if (name === 'Deep Freeze') {
    if (opp.field.length) { opp.field[0].frozen = true; G.log.push(`${caster.name} cast Deep Freeze — froze ${opp.field[0].n}!`); }
    else G.log.push(`${caster.name} cast Deep Freeze.`);
  } else if (name === 'Mind Tide') {
    if (opp.hand.length) { const d = opp.hand.splice(Math.floor(Math.random() * opp.hand.length), 1)[0]; opp.grave.push(d); G.log.push(`${caster.name} cast Mind Tide — ${opp.name} discarded ${d}!`); }
  } else if (name === 'Mystic Draw') {
    for (let k = 0; k < 2; k++) if (caster.deck.length) caster.hand.push(caster.deck.shift());
    if (caster.hand.length) { const d = caster.hand.pop(); caster.grave.push(d); }
    G.log.push(`${caster.name} cast Mystic Draw — drew 2, discarded 1!`);
  } else if (name === 'Orange Spark') {
    opp.hp = Math.max(0, opp.hp - 2);
    if (caster.deck.length) caster.hand.push(caster.deck.shift());
    G.log.push(`${caster.name} cast Orange Spark — 2 dmg & drew 1!`);
  } else if (name === 'Harmony Bloom') {
    if (getBoardColors(caster).size >= 3) {
      for (let k = 0; k < 2; k++) if (caster.deck.length) caster.hand.push(caster.deck.shift());
      G.log.push(`${caster.name} cast Harmony Bloom — drew 2 cards!`);
    } else G.log.push(`${caster.name} cast Harmony Bloom (need 3+ colors on field).`);
  } else if (name === 'Aether Rebalance') {
    caster.hp = Math.min(caster.maxHp, caster.hp + 3);
    caster.field.forEach(m => { m.p = Math.max(m.p, CARDS[m.n].p); m.frozen = false; });
    G.log.push(`${caster.name} cast Aether Rebalance — cleansed & healed 3 HP!`);
  } else if (name === 'Nature Shield') {
    caster.hp = Math.min(caster.maxHp, caster.hp + 3);
    G.log.push(`${caster.name} cast Nature Shield (+3 HP buffer)!`);
  } else if (name === 'Alchemist Transmute') {
    if (caster.deck.length) { caster.hand.push(caster.deck.shift()); G.log.push(`${caster.name} cast Alchemist Transmute — drew 1 card!`); }
  } else if (name === 'Echo Wave' && caster.lastSpell && caster.lastSpell !== 'Echo Wave') {
    G.log.push(`${caster.name} cast Echo Wave copying ${caster.lastSpell}!`);
    resolveSpellEffect(caster, opp, caster.lastSpell);
    return;
  } else {
    opp.hp = Math.max(0, opp.hp - 2);
    G.log.push(`${caster.name} cast ${name} — 2 damage to ${opp.name}!`);
  }
  showFx(name, 'fx-spell');
  sfx('spell');
}

function tryFusionCast(caster, spellName, handIdx) {
  let targetFusion = null, matIndices = [];
  if (spellName === 'Phoenix Rebirth') {
    targetFusion = 'Violet Phoenix';
    const redIdx = caster.field.findIndex(m => CARDS[m.n].c === 'R');
    const otherIdx = caster.field.findIndex((m, idx) => idx !== redIdx && CARDS[m.n].c !== 'R');
    if (redIdx >= 0 && otherIdx >= 0) matIndices = [redIdx, otherIdx];
  } else if (spellName === 'Vortex Fusion') {
    targetFusion = 'Spectral Wanderer';
    const wIdx = caster.field.findIndex(m => m.n === 'Water Vortex Cappy');
    const sIdx = caster.field.findIndex(m => m.n === 'Shadow Ninja Cappy');
    if (wIdx >= 0 && sIdx >= 0) matIndices = [wIdx, sIdx];
  } else if (spellName === 'Verdant Fusion') {
    targetFusion = 'Toxic Vine Lord';
    const greens = [];
    caster.field.forEach((m, idx) => { if (CARDS[m.n].c === 'G' && greens.length < 2) greens.push(idx); });
    if (greens.length === 2) matIndices = greens;
  }

  if (!targetFusion || matIndices.length < 2) {
    if (!caster.isAI) msg(`Need required materials on your field for ${spellName}!`);
    return false;
  }

  // Consume spell + materials
  caster.hand.splice(handIdx, 1);
  caster.grave.push(spellName);
  matIndices.sort((a, b) => b - a).forEach(idx => {
    const [sac] = caster.field.splice(idx, 1);
    caster.grave.push(sac.n);
  });

  // Summon from extra pool (or create if already used)
  const exIdx = caster.extra.indexOf(targetFusion);
  if (exIdx >= 0) caster.extra.splice(exIdx, 1);
  const fc = CARDS[targetFusion];
  caster.field.push({ n: targetFusion, hp: fc.h, maxHp: fc.h, p: fc.p, pos: 'ATK', switchedThisTurn: false, defProtected: false, hasAttacked: false, frozen: false, atkBonus: 0 });
  caster.fm += 2;
  G.log.push(`FUSION SUMMON! ${caster.name} fused into ${targetFusion} (${fc.p}/${fc.h})!`);

  // Fusion enter-field effects
  if (targetFusion === 'Violet Phoenix') {
    const opp = viewedOpponent();
    opp.field.forEach(m => m.hp -= 2);
    opp.field = opp.field.filter(m => { if (m.hp <= 0) { opp.grave.push(m.n); return false; } return true; });
    G.log.push('Violet Phoenix dealt 2 damage to all enemy Cappys!');
  }
  showFusionAnim(targetFusion, () => renderGame());
  return true;
}

function playCard(i) {
  if (!G) return;
  const me = activePlayer(), opp = viewedOpponent();
  if (me.isAI) return;
  if (G.phase === 'battle' && !G.chainState) return msg('Switch to Main Phase or only cast free Collapse Chain spells in Battle!');
  const n = me.hand[i]; const c = CARDS[n]; if (!c) return;

  if (G.chainState) {
    if (c.t !== 'S') return msg('Collapse Chain lets you play a Spell only!');
  }

  if (c.t === 'X') {
    tryFusionCast(me, n, i);
    checkVictory();
    return;
  }

  if (c.t === 'S' || c.t === 'D' || c.t === 'R' || c.t === 'T') {
    if ((c.t === 'T' || c.t === 'R') && G.spellSetThisTurn) return msg('You already set a Trap/Relic this turn');
    if (checkGriffinNegate(me, n)) {
      me.hand.splice(i, 1); me.grave.push(n); renderGame(); return;
    }
    if (c.t === 'S' && checkTrapOnSpell(me, n)) {
      me.hand.splice(i, 1); me.grave.push(n);
      if (me.hp <= 0) checkVictory(); else renderGame();
      return;
    }

    me.hand.splice(i, 1);
    if (c.t === 'D') {
      if (me.fieldZone) me.grave.push(me.fieldZone);
      me.fieldZone = n;
      G.log.push(`${me.name} activated Field: ${n} (${c.x})`);
      showFx(`${n.toUpperCase()}!`, 'fx-spell'); sfx('spell');
    } else if (c.t === 'T' || c.t === 'R') {
      const free = me.spell.findIndex(x => !x);
      if (free >= 0) {
        me.spell[free] = n; G.spellSetThisTurn = true;
        G.log.push(`${me.name} ${c.t === 'T' ? 'set Trap face-down' : 'equipped Relic ' + n}`);
        sfx('click');
      } else {
        me.grave.push(n); G.log.push(`Spell/Trap Zone full — ${n} went to Grave`);
      }
    } else if (c.t === 'S') {
      const oppFieldBefore = opp.field.length;
      me.grave.push(n);
      resolveSpellEffect(me, opp, n);
      if (G.chainState) {
        G.chainState.left -= 1;
        if (opp.field.length < oppFieldBefore && G.chainState.left > 0) {
          msg('Collapse Chain! Play 1 more Spell free!');
        } else {
          G.chainState = null;
        }
      }
    }
    if (checkVictory()) return;
    renderGame();
    return;
  }

  // Monster summon (Cappy / Familiar / Spirit)
  if (G.summonedThisTurn && c.k !== 'spirit') return msg('1 Normal Summon per turn! (Spirits can quick-summon)');
  if (me.field.length >= 5) return msg('Cappy Zone full (5 max)');
  if (checkGriffinNegate(me, n)) { me.hand.splice(i, 1); me.grave.push(n); renderGame(); return; }

  me.hand.splice(i, 1);
  if (c.k !== 'spirit') G.summonedThisTurn = true;
  me.field.push({ n, hp: c.h, maxHp: c.h, p: c.p, pos: 'ATK', switchedThisTurn: false, defProtected: false, hasAttacked: false, frozen: false, atkBonus: 0, seraphShieldUsed: false });
  me.fm += 1;
  sfx('summon');
  G.log.push(`${me.name} summoned ${n} (${c.p}/${c.h})`);

  // On-summon triggers
  if (n === 'Solar Cappy') { me.fm += 1; G.log.push('Solar Cappy gained +1 Fusion Meter!'); }
  if (n === 'Forest Guardian') { me.hp = Math.min(me.maxHp, me.hp + 2); G.log.push('Forest Guardian healed 2 HP!'); }
  if (n === 'Trickster Cappy' && opp.fm > 0) { opp.fm -= 1; me.fm += 1; G.log.push(`Trickster Cappy stole 1 FM from ${opp.name}!`); }
  if (n === 'Oceanic Mystic') {
    const ti = opp.spell.findIndex(x => x && CARDS[x].t === 'T');
    if (ti >= 0) { const ret = opp.spell[ti]; opp.spell[ti] = null; opp.hand.push(ret); G.log.push(`Oceanic Mystic returned ${opp.name}'s Trap to hand!`); }
  }
  if (n === 'Strategist Cappy' && me.deck.length >= 1) {
    const top = me.deck.splice(0, Math.min(3, me.deck.length));
    top.sort((a, b) => CARDS[b].p - CARDS[a].p);
    me.hand.push(top.shift());
    me.deck.push(...top);
    G.log.push('Strategist Cappy looked at top 3 cards and kept 1!');
  }

  renderGame();
}

function animateBattleSlots(attackerEl, defenderEl) {
  if (!S.anim) return;
  if (attackerEl) { attackerEl.classList.add('lunge-up'); setTimeout(() => attackerEl.classList.remove('lunge-up'), 340); }
  if (defenderEl) { defenderEl.classList.add('hit-flash'); setTimeout(() => defenderEl.classList.remove('hit-flash'), 360); }
}

function toggleCardPos(slotIdx) {
  if (!G) return false;
  const me = activePlayer();
  if (me.isAI || (G.mode === 'local' && G.passLocked)) return false;
  const m = me.field[slotIdx];
  if (!m) return false;
  if (m.frozen) { msg(`${m.n} is frozen and cannot change mode!`); return false; }
  m.pos = m.pos === 'DEF' ? 'ATK' : 'DEF';
  m.switchedThisTurn = true;
  if (G.phase === 'battle' && m.pos === 'DEF' && G.selectedSlot === slotIdx) {
    // keep selected so player can see DEF action bar & toggle back if desired
  }
  sfx('click');
  G.log.push(`${me.name} switched ${m.n} to ${m.pos === 'DEF' ? 'Defense Mode (Horizontal)' : 'Attack Mode (Vertical)'}`);
  renderGame();
  return true;
}

function attackTarget(oppIdx) {
  if (!G) return;
  const me = activePlayer(), opp = viewedOpponent();
  if ((G.ply || 1) === 1) return msg('Turn 1: First player cannot attack on Turn 1!');
  if (G.selectedSlot == null) return msg('Tap one of your Cappys first');
  const atk = me.field[G.selectedSlot];
  if (!atk) return;
  if (atk.pos === 'DEF') return msg('Switch your Cappy from Defense (DEF) to Attack (ATK) before attacking!');
  if (atk.hasAttacked) return msg('That Cappy already attacked');
  if (atk.frozen) return msg('Frozen Cappys cannot attack this turn');

  if (oppIdx === -1 && opp.field.length > 0) {
    return msg(`Attack ${opp.name}'s Cappy first before attacking directly!`);
  }

  // Check opponent Traps on attack (unless Shadow Ninja Cappy)
  if (atk.n !== 'Shadow Ninja Cappy') {
    const trapIdx = opp.spell.findIndex(x => x === 'Radiant Counter' || x === 'Vine Snare');
    if (trapIdx >= 0) {
      const tName = opp.spell[trapIdx];
      opp.spell[trapIdx] = null;
      opp.grave.push(tName);
      atk.hasAttacked = true;
      G.selectedSlot = null;
      sfx('trap');
      showFx('TRAP ACTIVATED!', 'fx-trap');
      if (tName === 'Radiant Counter') {
        me.hp = Math.max(0, me.hp - 2);
        G.log.push(`TRAP ACTIVATED! ${opp.name}'s Radiant Counter negated attack and dealt 2 dmg!`);
      } else {
        atk.frozen = true;
        G.log.push(`TRAP ACTIVATED! ${opp.name}'s Vine Snare froze ${atk.n}!`);
      }
      if (!checkVictory()) renderGame();
      return;
    }
  }

  const atkSt = getEffectiveStats(me, atk, false);
  const f0Slots = $('#f0')?.children, f1Slots = $('#f1')?.children;
  animateBattleSlots(f0Slots?.[G.selectedSlot], oppIdx >= 0 ? f1Slots?.[oppIdx] : null);

  atk.hasAttacked = true;

  if (oppIdx === -1) {
    let dmg = atkSt.p + (atk.n === 'Viking Cappy' ? 1 : 0);
    opp.hp = Math.max(0, opp.hp - dmg);
    sfx('attack');
    showFx(`-${dmg} HP DIRECT!`, 'fx-dmg');
    shakeBoard();
    G.log.push(`⚡ DIRECT ATTACK! ${atk.n} hit ${opp.name} directly for ${dmg} HP!`);
  } else {
    const def = opp.field[oppIdx];
    if (!def) return;
    if (opp.shieldTurns > 0) {
      G.log.push(`${opp.name}'s Shield prevented all damage to ${def.n}!`);
      showFx('SHIELDED!', 'fx-spell');
      G.selectedSlot = null; renderGame(); return;
    }
    if (def.n === 'Solar Seraph of the Golden Light' && !def.seraphShieldUsed) {
      def.seraphShieldUsed = true;
      G.log.push("Solar Seraph's Radiant Shield prevented the attack!");
      showFx('RADIANT SHIELD!', 'fx-spell');
      G.selectedSlot = null; renderGame(); return;
    }

    const isDefMode = def.pos === 'DEF';
    const defSt = getEffectiveStats(opp, def, isDefMode);
    if (atk.n === 'Water Vortex Cappy' || atk.n === 'Shadow Ninja Cappy' || atk.n === 'Toxic Vine Lord') {
      def.p = Math.max(0, def.p - 1);
    }

    const defHpBefore = def.hp;
    let incomingDmg = isDefMode ? Math.max(1, Math.floor(atkSt.p / 2)) : atkSt.p;
    def.hp -= incomingDmg;

    let protectedByDef = false;
    if (isDefMode && def.hp <= 0 && !def.defProtected && (atkSt.p > defSt.p || defHpBefore > 1)) {
      def.hp = 1;
      def.defProtected = true;
      protectedByDef = true;
    }

    const recoilDmg = isDefMode ? Math.max(0, defSt.p - atkSt.p) : defSt.p;
    atk.hp -= recoilDmg;

    sfx('hit');
    showFx(protectedByDef ? '🛡️ DEFENDED!' : `-${incomingDmg}`, protectedByDef ? 'fx-spell' : 'fx-dmg');
    G.log.push(
      isDefMode
        ? `🛡️ ${atk.n} (${atkSt.p}) hit ${def.n} in DEFENSE (halved to ${incomingDmg} dmg${protectedByDef ? ', Defense prevented destruction at 1 HP!' : ''})`
        : `${atk.n} (${atkSt.p}) attacked ${def.n} (${defSt.p})`
    );

    if (atk.n === 'Viking Cappy') {
      opp.hp = Math.max(0, opp.hp - 1);
      G.log.push(`Viking Cappy dealt +1 raid damage to ${opp.name}!`);
    }

    let defDestroyed = false;
    if (def.hp <= 0) {
      defDestroyed = true;
      opp.grave.push(def.n);
      opp.field.splice(oppIdx, 1);
      sfx('destroy');
      G.log.push(`💥 ${def.n} DESTROYED!`);
      if (def.n === 'Dreamwalker' && opp.deck.length) {
        opp.hand.push(opp.deck.shift());
        G.log.push(`${opp.name} drew 1 from Dreamwalker!`);
      }
    }
    if (atk.hp <= 0) {
      me.grave.push(atk.n);
      me.field.splice(G.selectedSlot, 1);
      sfx('destroy');
      G.log.push(`💥 ${atk.n} DESTROYED!`);
      if (atk.n === 'Dreamwalker' && me.deck.length) me.hand.push(me.deck.shift());
    } else if (atk.n === 'Enlightened Sage' && me.deck.length) {
      me.hand.push(me.deck.shift());
      G.log.push('Enlightened Sage survived battle — drew 1 card!');
    }

    // Cosmic Wavelord Collapse Chain
    if (defDestroyed && atk.n === 'Cosmic Wavelord' && !me.wavelordChainUsed && atk.hp > 0) {
      me.wavelordChainUsed = true;
      G.chainState = { left: 2 };
      G.log.push('🌀 COLLAPSE CHAIN triggered! Play up to 2 Spells!');
      showFx('COLLAPSE CHAIN!', 'fx-spell');
    }
  }

  G.selectedSlot = null;
  if (!checkVictory()) renderGame();
}

function applyStartOfTurnEffects(pl) {
  pl.field.forEach(m => { m.hasAttacked = false; m.atkBonus = 0; m.seraphShieldUsed = false; m.switchedThisTurn = false; m.defProtected = false; });
  pl.griffinUsed = false;
  if (pl.shieldTurns > 0) pl.shieldTurns -= 1;

  if (pl.fieldZone === 'Garden Field') {
    pl.hp = Math.min(pl.maxHp, pl.hp + 1);
    G.log.push(`Garden Field healed ${pl.name} 1 HP.`);
  }
  if (pl.spell.includes("Philosopher's Vial")) {
    pl.fm += 1;
    G.log.push(`Philosopher's Vial gave ${pl.name} +1 FM.`);
  }
  const opp = aliveOpponents(pl.idx)[0];
  if (opp) {
    pl.field.forEach(m => {
      if (m.n === 'Solar Seraph of the Golden Light' && opp.field.length) {
        opp.field.forEach(em => em.hp -= 1);
        opp.field = opp.field.filter(em => { if (em.hp <= 0) { opp.grave.push(em.n); return false; } return true; });
        G.log.push('Solar Pulse dealt 1 damage to all enemy Cappys!');
      }
      if (m.n === 'Fire Sage Cappy' && opp.field.length) {
        opp.field[0].hp -= 1;
        if (opp.field[0].hp <= 0) { const dead = opp.field.shift(); opp.grave.push(dead.n); }
        G.log.push('Fire Sage Cappy dealt 1 burn damage!');
      }
      if (m.n === 'Cyber Mage' && opp.hand.length) {
        const si = opp.hand.findIndex(x => CARDS[x].t === 'S');
        if (si >= 0) { const d = opp.hand.splice(si, 1)[0]; opp.grave.push(d); G.log.push(`Cyber Mage made ${opp.name} discard ${d}!`); }
      }
      if (m.n === 'Herbalist Cappy' && pl.field.length) {
        pl.field[0].hp += 2;
      }
      if (m.n === 'Solunara Timeworn Star') {
        const si = pl.grave.findIndex(x => CARDS[x].t === 'S');
        if (si >= 0) {
          const sp = pl.grave.splice(si, 1)[0];
          G.log.push(`Solunara replayed ${sp} from Grave!`);
          resolveSpellEffect(pl, opp, sp);
          pl.grave.push(sp);
        }
      }
    });
  }
}

function endTurn() {
  if (!G || G.pendingDiscard) return;
  const cur = activePlayer();
  cur.field.forEach(m => { m.frozen = false; }); // Freeze wears off after owner's turn ends
  G.selectedSlot = null;
  G.pickedHandIdx = null;
  G.chainState = null;

  // Advance to next living player
  let nextIdx = (G.turnIdx + 1) % G.players.length;
  let guard = 0;
  while (G.players[nextIdx].hp <= 0 && guard < G.players.length) {
    nextIdx = (nextIdx + 1) % G.players.length;
    guard++;
  }
  if (nextIdx <= G.turnIdx) G.turnNum += 1;
  G.ply = (G.ply || 1) + 1;
  G.turnIdx = nextIdx;
  G.phase = 'main';
  G.summonedThisTurn = false;
  G.spellSetThisTurn = false;

  const nextP = activePlayer();
  if (G.mode === 'local' && !nextP.isAI) G.passLocked = true;

  // Draw 1 (except very first turn of game)
  if ((G.ply || 1) > 1 && nextP.deck.length) {
    nextP.hand.push(nextP.deck.shift());
    G.log.push(`${nextP.name} drew 1 card`);
  }
  applyStartOfTurnEffects(nextP);
  if (checkVictory()) return;

  if (!nextP.isAI && nextP.hand.length > 7) {
    G.pendingDiscard = true;
    msg('Hand limit 7 — tap a card to discard');
  }

  // Update viewed opponent if needed
  if (G.viewOppIdx === G.turnIdx || G.players[G.viewOppIdx].hp <= 0) {
    const o = aliveOpponents()[0];
    if (o) G.viewOppIdx = o.idx;
  }

  renderGame();

  if (nextP.isAI) {
    setTimeout(aiTurn, 550);
  }
}

function aiTurn() {
  if (!G) return;
  const ai = activePlayer();
  const you = G.players[0];
  try {
    // 1. Guarantee AI has a CappyForm to summon if deck has one
    if (!ai.hand.some(n => CARDS[n].t === 'C') && ai.deck.length) {
      while (ai.deck.length && !ai.hand.some(n => CARDS[n].t === 'C')) {
        ai.hand.push(ai.deck.shift());
      }
    }
    // 2. Play Field or Relic if available
    const fieldIdx = ai.hand.findIndex(n => CARDS[n].t === 'D');
    if (fieldIdx >= 0) {
      const fn = ai.hand.splice(fieldIdx, 1)[0];
      if (ai.fieldZone) ai.grave.push(ai.fieldZone);
      ai.fieldZone = fn; G.log.push(`AI activated Field: ${fn}`);
    }
    const relicIdx = ai.hand.findIndex(n => CARDS[n].t === 'R');
    const freeS = ai.spell.findIndex(x => !x);
    if (relicIdx >= 0 && freeS >= 0) {
      const rn = ai.hand.splice(relicIdx, 1)[0];
      ai.spell[freeS] = rn; G.log.push(`AI equipped Relic: ${rn}`);
    }
    // 3. Set Trap if player has Cappys
    const trapIdx = ai.hand.findIndex(n => CARDS[n].t === 'T');
    const freeS2 = ai.spell.findIndex(x => !x);
    if (trapIdx >= 0 && freeS2 >= 0 && you.field.length > 0) {
      const tn = ai.hand.splice(trapIdx, 1)[0];
      ai.spell[freeS2] = tn; G.log.push('AI set a face-down Trap.');
    }
    // 4. Play 1 useful Spell
    const spellIdx = ai.hand.findIndex(n => CARDS[n].t === 'S');
    if (spellIdx >= 0 && (ai.hp < 15 || you.field.length > 0)) {
      const sn = ai.hand.splice(spellIdx, 1)[0];
      ai.grave.push(sn);
      if (!checkGriffinNegate(ai, sn)) resolveSpellEffect(ai, you, sn);
      if (checkVictory()) return;
    }
    // 5. Try Fusion if materials ready
    const fusIdx = ai.hand.findIndex(n => CARDS[n].t === 'X');
    if (fusIdx >= 0) tryFusionCast(ai, ai.hand[fusIdx], fusIdx);

    // 6. Summon STRONGEST Cappy guaranteed
    let bestIdx = -1, bestP = -1;
    ai.hand.forEach((n, i) => {
      if (CARDS[n].t === 'C' && CARDS[n].p > bestP) { bestP = CARDS[n].p; bestIdx = i; }
    });
    if (bestIdx >= 0 && ai.field.length < 5) {
      const n = ai.hand.splice(bestIdx, 1)[0];
      const c = CARDS[n];
      ai.field.push({ n, hp: c.h, maxHp: c.h, p: c.p, pos: 'ATK', switchedThisTurn: false, defProtected: false, hasAttacked: false, frozen: false, atkBonus: 0, seraphShieldUsed: false });
      ai.fm += 1;
      sfx('summon');
      G.log.push(`AI summoned ${n} (${c.p}/${c.h})`);
    }
    // 7. Attack weakest player Cappy with strongest AI Cappy (or direct if empty)
    for (let aIdx = 0; aIdx < ai.field.length; aIdx++) {
      const attacker = ai.field[aIdx];
      if (!attacker || attacker.frozen || attacker.hasAttacked || attacker.pos === 'DEF') continue;
      const aSt = getEffectiveStats(ai, attacker, false);
      attacker.hasAttacked = true;
      if (you.field.length > 0) {
        let dIdx = 0;
        you.field.forEach((m, i) => { if (m.hp < you.field[dIdx].hp) dIdx = i; });
        const def = you.field[dIdx];
        const isDefMode = def.pos === 'DEF';
        const dSt = getEffectiveStats(you, def, isDefMode);
        if (you.shieldTurns > 0) { G.log.push(`Your Shield blocked ${attacker.n}!`); continue; }
        const defHpBefore = def.hp;
        const dmg = isDefMode ? Math.max(1, Math.floor(aSt.p / 2)) : aSt.p;
        def.hp -= dmg;
        let saved = false;
        if (isDefMode && def.hp <= 0 && !def.defProtected && (aSt.p > dSt.p || defHpBefore > 1)) {
          def.hp = 1; def.defProtected = true; saved = true;
        }
        const recoil = isDefMode ? Math.max(0, dSt.p - aSt.p) : dSt.p;
        attacker.hp -= recoil;
        G.log.push(isDefMode
          ? `🛡️ AI ${attacker.n} (${aSt.p}) hit your defending ${def.n} for ${dmg}${saved ? ' (Defense saved at 1 HP!)' : ''}`
          : `AI ${attacker.n} (${aSt.p}) attacked ${def.n} (${dSt.p})`);
        if (def.hp <= 0) { you.grave.push(def.n); you.field.splice(dIdx, 1); G.log.push(`💥 ${def.n} destroyed!`); }
        if (attacker.hp <= 0) { ai.grave.push(attacker.n); ai.field.splice(aIdx, 1); aIdx--; G.log.push(`💥 ${attacker.n} destroyed!`); }
      } else {
        you.hp = Math.max(0, you.hp - aSt.p);
        G.log.push(`⚡ AI ${attacker.n} hit you directly for ${aSt.p}!`);
        showFx(`-${aSt.p} HP DIRECT!`, 'fx-dmg');
      }
      if (checkVictory()) return;
    }
    while (ai.hand.length > 7) ai.grave.push(ai.hand.pop());
  } catch (e) {
    G.log.push('AI skipped action.');
  }
  endTurn();
}

function checkVictory() {
  if (!G) return true;
  const alive = G.players.filter(p => p.hp > 0);
  if (alive.length <= 1) {
    const winner = alive[0] || G.players[0];
    endGame(winner.idx === 0 && !winner.isAI, winner.name);
    return true;
  }
  return false;
}

function endGame(won, winnerName = '') {
  if (!G) return;
  const isLocal = G.mode === 'local';
  if (!isLocal && U) {
    D.stats.w += won ? 1 : 0;
    D.stats.l += won ? 0 : 1;
    save(); who();
  }
  sfx(isLocal || won ? 'win' : 'lose');
  const title = isLocal ? `🏆 ${esc(winnerName)} Wins!` : (won ? '🏆 Victory!' : '💀 Defeat');
  const summary = G.players.map(p => `${esc(p.name)}: ${p.hp} HP`).join(' · ');
  modal(`<h2>${title}</h2><p>${summary}</p><p><button id="againBtn">Play Again</button> <button class="g" id="endMenuBtn">Menu</button></p>`);
  $('#againBtn').onclick = () => { closeM(); go('play'); };
  $('#endMenuBtn').onclick = () => { closeM(); go('menu'); };
  G = null;
}

// === PLAYBOOK & STRATEGY GUIDE ===
let pbTab = 'decks';
function renderPlaybook() {
  const el = $('#playbookContent'); if (!el) return;
  const tabs = [
    ['decks', '🃏 Decks'],
    ['colors', '🌈 Colors'],
    ['rarity', '💎 Rarity Audit'],
    ['glossary', '📘 Glossary'],
    ['tactics', '⚔️ Tactics'],
    ['multi', '👥 3-4P & Balance']
  ];
  let html = `<div class="playbook-tabs">${tabs.map(([id, label]) => `<button class="${pbTab === id ? '' : 'g'}" data-pbtab="${id}">${label}</button>`).join('')}</div>`;

  if (pbTab === 'decks') {
    html += `
      <div class="pb-card">
        <h3>☀️ Solar Vanguard — Aggro / Burn · ⭐⭐☆☆☆ (2/5)</h3>
        <p><b>Playstyle:</b> Fast Aggro &amp; Direct Damage · <b>Win Condition:</b> Flood Red/Yellow Cappys, buff with Bard Cappy &amp; Rage of Root, finish with Solar Seraph or Violet Phoenix.</p>
        <p><b>Pros:</b> Highest burst potential, 2 Fusion paths (Ember Cat → Fire Lynx + Phoenix Rebirth → Violet Phoenix), strong direct damage (Viking Cappy, Solar Flare).</p>
        <p><b>Cons:</b> Lower average HP (4.23), weak healing, relies on keeping Red/Yellow allies alive.</p>
        <p><b>Best Combo:</b> <i>Warrior Cappy + Bard Cappy + Rage of Root</i> → huge Power swing; or <i>Ember Cat + Solar Cappy (+1 FM)</i> → Phase Shift into <i>Fire Lynx</i> (5/4 + 2 burn).</p>
        <p><b>Weakness:</b> Board wipes and Traps (Vine Snare / Radiant Counter) punish aggressive single-Cappy pushes.</p>
      </div>
      <div class="pb-card">
        <h3>🌊 Vortex Mystic — Control / Tempo · ⭐⭐⭐⭐☆ (4/5)</h3>
        <p><b>Playstyle:</b> Disruption &amp; Spell Tempo · <b>Win Condition:</b> Lock enemy threats with Deep Freeze &amp; Toroidal Mirror, strip Spells with Cyber Mage, close with Cosmic Wavelord's Collapse Chain.</p>
        <p><b>Pros:</b> Highest average Cappy HP (4.80), Trap bounce (Oceanic Mystic), Red-card negation (Sapphire Griffin), hand disruption (Mind Tide / Cyber Mage).</p>
        <p><b>Cons:</b> Lowest base Power (3.76), slower win clock if Wavelord is buried.</p>
        <p><b>Best Combo:</b> <i>Cosmic Wavelord</i> destroys an enemy → triggers <b>Collapse Chain</b> → cast <i>Mystic Draw</i> + <i>Deep Freeze</i> free for huge tempo swing.</p>
        <p><b>Weakness:</b> Fast Red/Orange rushes before Blue defense locks in.</p>
      </div>
      <div class="pb-card">
        <h3>🌿 Verdant Alchemist — Sustain / Combo · ⭐⭐⭐☆☆ (3/5)</h3>
        <p><b>Playstyle:</b> Ramp, Heal &amp; Multi-Color Value · <b>Win Condition:</b> Outlast with 24+ HP healing, build multi-color board for Colorburst Myconid &amp; Prismalux, overwhelm late game.</p>
        <p><b>Pros:</b> Best sustain (Herb Bloom +6, Forest Guardian +2, Herbalist +2/turn, Garden Field +1/turn), only God-tier boss (Prismalux 7/7) + Solunara Spell recursion.</p>
        <p><b>Cons:</b> Needs setup turns to assemble Green + Orange multi-color synergy.</p>
        <p><b>Best Combo:</b> <i>Herbalist Cappy + Colorburst Myconid</i> (Bond +1/+1 + multi-color boost) + <i>Solunara</i> replaying <i>Herb Bloom</i> from Grave every turn.</p>
        <p><b>Weakness:</b> Heavy hand-discard / burst combo before healing engine stabilizes.</p>
      </div>`;
  } else if (pbTab === 'colors') {
    html += `<div class="pb-card"><h3>🌈 Color Balance Matrix</h3>
      <table class="pb-table">
        <tr><th>Color</th><th>Role</th><th>Strength</th><th>Weakness</th></tr>
        <tr><td>🔴 Red</td><td>Aggro</td><td>High Power, +Power buffs, raid damage</td><td>Low HP, vulnerable to Traps &amp; Sapphire Griffin</td></tr>
        <tr><td>🟠 Orange</td><td>Trick / Tech</td><td>FM steal, card cycling, Phase Shift</td><td>Fragile bodies (3 HP avg)</td></tr>
        <tr><td>🟡 Yellow</td><td>Aura / Burn</td><td>Team buffs, Shields, Solar Seraph burn</td><td>Relies on board presence</td></tr>
        <tr><td>🟢 Green</td><td>Sustain</td><td>Healing, +HP buffs, permanent Corruption</td><td>Slower early burst</td></tr>
        <tr><td>🔵 Blue</td><td>Control</td><td>High HP, Freeze, Spell/Trap disruption</td><td>Lower attack Power</td></tr>
        <tr><td>🟣 Indigo</td><td>Combo / Counter</td><td>Collapse Chain, Trap/Spell negation</td><td>Needs setup &amp; timing</td></tr>
        <tr><td>🟣 Violet</td><td>Boss / Fusion</td><td>High-impact Fusions &amp; Spell recursion</td><td>Requires Fusion or late-game</td></tr>
        <tr><td>⚪ White</td><td>Omni (Prismalux)</td><td>Counts as all colors, 7/7 God-tier</td><td>Single copy (1/40)</td></tr>
      </table></div>`;
  } else if (pbTab === 'rarity') {
    html += `<div class="pb-card"><h3>💎 Rarity &amp; Deck Audit (from cards.js)</h3>
      <p><b>Target Rule:</b> God-tier max 1 per deck · Legendary max 2 · Epic max 3 · 40 cards total.</p>
      <table class="pb-table">
        <tr><th>Deck</th><th>God-tier</th><th>Legendary</th><th>Epic (unique)</th><th>Fusion Spells</th><th>Status</th></tr>
        <tr><td>Solar Vanguard (40)</td><td>0</td><td>1 (Solar Seraph)</td><td>3 (Fire Lynx, Phoenix Rebirth, Violet Phoenix)</td><td>1</td><td>✅ Legal (At Epic cap)</td></tr>
        <tr><td>Vortex Mystic (40)</td><td>0</td><td>1 (Cosmic Wavelord)</td><td>2 (Vortex Fusion, Spectral Wanderer)</td><td>1</td><td>✅ Legal</td></tr>
        <tr><td>Verdant Alchemist (40)</td><td>1 (Prismalux)</td><td>1 (Solunara)</td><td>2 (Verdant Fusion, Toxic Vine Lord)</td><td>1</td><td>⚠ Flagged: Holds ONLY God-tier + Legendary</td></tr>
      </table>
      <div class="pb-flag"><b>Balance Flag:</b> Verdant Alchemist holds both the game's sole God-tier card (Prismalux 7/7) AND a Legendary (Solunara) plus 18 HP of Herb Bloom healing. Recommended fix: cap Verdant healing (Herb Bloom 6 → 4 HP) or give Solar Vanguard / Vortex Mystic a 1-per-deck God-tier finisher in v2.</div>
      </div>`;
  } else if (pbTab === 'glossary') {
    html += `<div class="pb-card"><h3>📘 Card Mechanics Glossary</h3>
      <ul>
        <li><b>Normal Summon:</b> Play 1 Cappy/Familiar from hand onto your 5-slot Cappy Zone each turn. (Spirits can quick-summon).</li>
        <li><b>Fusion Summon:</b> Cast a Fusion Spell with required materials on field to summon a high-stat Fusion CappyForm from the Fusion Pool.</li>
        <li><b>Phase Shift:</b> Pay 2 Fusion Meter to evolve <i>Ember Cat → Fire Lynx</i>, or trigger <i>Prismalux's</i> once-per-duel Fractal Implosion Burst.</li>
        <li><b>Collapse Chain:</b> Cosmic Wavelord's signature: once per duel when it destroys a Cappy in battle, play 1 Spell free (max 2 if first Spell destroys a Cappy).</li>
        <li><b>Bond (+1/+1):</b> When a Familiar and its befriended Cappy share the same field, BOTH gain +1 Power and +1 HP.</li>
        <li><b>Piercing / Raid:</b> Standard battles do NOT bleed excess damage to HP unless an effect specifies (like Viking Cappy's +1 raid damage).</li>
        <li><b>Direct Attack:</b> When an opponent has 0 Cappys on field, tap any empty opponent slot to hit their HP directly.</li>
        <li><b>Trap Trigger:</b> Set face-down in Spell/Trap Zone; fires automatically on opponent's attack or Spell.</li>
        <li><b>Field Effect &amp; Relic:</b> Field Spells tint the entire board with passive buffs; Relics stay in Spell/Trap Zone for continuous bonuses.</li>
      </ul></div>`;
  } else if (pbTab === 'tactics') {
    html += `<div class="pb-card"><h3>🌱 First 5 Turns (Beginner Blueprint)</h3>
      <ol>
        <li><b>Turn 1:</b> Summon a high-HP or FM-generating Cappy (Forest Guardian, Solar Cappy, Oceanic Mystic) and set a Trap if you have one. Remember: Player 1 cannot attack Turn 1.</li>
        <li><b>Turn 2:</b> Develop a second Cappy to threaten trades or trigger a Familiar Bond (+1/+1).</li>
        <li><b>Turn 3:</b> Drop your Field Spell or Relic to lock in multi-turn stat value before trading.</li>
        <li><b>Turn 4:</b> Bait opponent face-down Traps with a smaller Cappy before swinging with your boss card.</li>
        <li><b>Turn 5:</b> Cash in Fusion Meter (Phase Shift / Fusion Summon) or Spells for lethal swing.</li>
      </ol>
      <h4>🧠 Advanced Tactics</h4>
      <ul>
        <li><b>Save Fusion:</b> Don't rush Fusion into an unbaited Vine Snare or Radiant Counter—clear/bounce Traps first.</li>
        <li><b>Hold Traps:</b> Set Traps when your opponent has 2+ attackers so they must commit into the trap.</li>
        <li><b>Trade vs Direct:</b> Clear snowball Cappys (Solunara, Cyber Mage, Fire Sage) immediately; race HP only when you have Shield backup.</li>
      </ul></div>`;
  } else {
    html += `<div class="pb-card"><h3>👥 3–4 Player Free-For-All &amp; Balance</h3>
      <ul>
        <li><b>Don't Be Threat #1 Early:</b> Dropping Solar Seraph or Prismalux on Turn 2 makes 3 opponents focus-fire you. Hold bosses until someone else burns resources.</li>
        <li><b>Gang Up Smartly:</b> Tap any player chip at the top of the board to inspect their field &amp; target the leader in HP or board count.</li>
        <li><b>Protect Your HP:</b> In 4-player FFA, surviving at 12+ HP beats racing down one rival while leaving yourself open to the other two.</li>
      </ul>
      <div class="pb-flag"><b>Applied Engine Balance Fixes:</b><br>1. Moved <i>Fusion CappyForms</i> into the Fusion Pool so they cannot be Normal Summoned for free.<br>2. Enforced 1 Normal Summon / turn + 7-card hand limit.<br>3. Turn 1 first player cannot attack immediately, giving Player 2 a fair first response.</div>
      </div>`;
  }

  el.innerHTML = html;
  el.querySelectorAll('[data-pbtab]').forEach(b => b.onclick = () => { pbTab = b.dataset.pbtab; renderPlaybook(); });
}

function renderFb() {
  const sel = $('#fc'); if (sel && !sel.options.length) ['General', 'Bug', 'Balance', 'Art', 'Other'].forEach(x => sel.add(new Option(x, x)));
  const fl = $('#fl'); if (!fl) return;
  const items = ls('cl_fb') || [];
  fl.innerHTML = items.slice(-10).map(f => `<p><b>${esc(f.name || 'Anon')} [${esc(f.cat || 'General')}]:</b> ${esc(f.text)}</p>`).join('') || '<p style="opacity:.6">No feedback yet.</p>';
}

function renderSet() {
  const sl = $('#sl'); if (!sl) return;
  sl.innerHTML = '';
  [['Sound', 'sound'], ['Animations', 'anim'], ['Shine', 'shine'], ['Dark Mode', 'dark']].forEach(([label, key]) => {
    const b = document.createElement('button');
    b.textContent = `${label}: ${S[key] ? 'On' : 'Off'}`;
    b.onclick = () => { S[key] = S[key] ? 0 : 1; applyS(); renderSet(); };
    sl.append(b);
  });
}

// === WAVE BUDDY + DUAL AI MODES (CAPPYLORD AI + FREEDOM AI) + BUBBLE RULE ===
let aiMode = 'cappy';
const aiChatHist = { cappy: [], freedom: [] };

function buildCappyContext() {
  const summary = Object.values(CARDS).map(c => `${c.n} (${COL[c.c][0]} ${c.k}${c.t === 'C' || c.t === 'F' ? ` P${c.p}/H${c.h}` : ''}): ${c.x}`).join(' | ');
  return `Rules: 20 HP, 40-card decks (Solar Vanguard, Vortex Mystic, Verdant Alchemist), 5 Cappy zones, 3 Spell/Trap zones, 1 Field zone, Direct Attack on Turn 2+ when opponent has 0 Cappys, Defense Mode (90deg horizontal) halves damage and prevents 1-hit destruction. Cards: ${summary}`.slice(0, 7500);
}

function buddyAnswer(q, mode = aiMode) {
  const low = String(q || '').toLowerCase();
  if (mode === 'freedom') {
    return 'Freedom AI answers any topic via the live Groq server when GROQ_API_KEY is configured in your environment. You can still switch to CappyLord Card Game AI anytime for instant offline card/rules answers!';
  }
  const matchedCard = Object.values(CARDS).find(c => low.includes(c.n.toLowerCase()));
  if (matchedCard) {
    return `${matchedCard.n} (${COL[matchedCard.c][0]} ${RAR[matchedCard.r]} ${matchedCard.k}${matchedCard.t === 'C' || matchedCard.t === 'F' ? `, P${matchedCard.p}/H${matchedCard.h}` : ''}): ${matchedCard.x}${matchedCard.bf ? ` | Bond: ${matchedCard.bf} (+1/+1)` : ''}`;
  }
  const isGame = ['cappy', 'card', 'deck', 'fusion', 'spell', 'trap', 'relic', 'field', 'attack', 'defense', 'defend', 'hp', 'power', 'battle', 'phase', 'summon', 'collapse', 'chain', 'wavelord', 'rule', 'how', 'win', 'turn', 'grave', 'hand', 'ai', 'damage', 'heal', 'bond', 'multiplayer', 'pass', 'zone', 'color', 'roygbiv', 'lore', 'prismalux', 'seraph'].some(w => low.includes(w));
  if (!isGame) return 'CappyLord AI only answers about CAPPYLORD cards, rules, fusions, zones & lore! Tap "🌐 Freedom AI" to ask anything else.';
  if (low.includes('collapse')) return 'Collapse Chain: Once per duel, when Cosmic Wavelord destroys a Cappy in battle, play 1 Spell free (max 2 if that Spell destroys a Cappy).';
  if (low.includes('bond')) return 'Bond: When a Familiar and its befriended Cappy are on the same field, BOTH get +1 Power and +1 HP!';
  if (low.includes('fusion')) return 'Fusion: Play a Fusion Spell (Phoenix Rebirth, Vortex Fusion, Verdant Fusion) while controlling the listed materials on your field to Fusion Summon from your Fusion Pool.';
  if (low.includes('defense') || low.includes('defend')) return 'Defense Mode rotates your Cappy horizontally (90°), halves incoming battle damage, and prevents destruction from a single higher-Attack hit!';
  if (low.includes('direct')) return 'Direct Attack: Starting Turn 2+, if your opponent has 0 Cappys on their field, tap Direct Attack (or their banner/empty slot) to hit their HP directly!';
  if (low.includes('field')) return 'Field Cards occupy the Field Zone, visually transform the board, and grant passive effects (Solar Field +1 HP to Yellow, Ocean Field +1 Power defending Blue, Garden Field +1 HP/turn).';
  if (low.includes('zone')) return 'Duel Zones: 5 Cappy slots, 3 Spell/Trap/Relic slots, 1 Field Zone, Deck pile, Graveyard, and Fusion Pool.';
  if (low.includes('trap')) return 'Traps are set face-down in your Spell/Trap Zone and trigger automatically when your opponent attacks or casts a Spell!';
  if (low.includes('pass') || low.includes('multi')) return 'Pass-and-Play supports 2–4 players on one device with a Tap-to-Reveal privacy screen between turns.';
  if (low.includes('attack') || low.includes('battle')) return 'Tap your ATK Cappy, then tap an opponent Cappy to battle. If their field is empty (Turn 2+), attack their HP directly!';
  return 'CAPPYLORD: Summon 1 Cappy per turn, switch ATK ↔ DEF freely on your turn, use Field/Trap/Fusion combos, and reduce opponent HP from 20 to 0!';
}

async function askBuddyAI(q, mode = aiMode) {
  const hist = aiChatHist[mode] || (aiChatHist[mode] = []);
  hist.push({ role: 'user', content: q });
  if (hist.length > 12) hist.splice(0, hist.length - 12);

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch('/.netlify/functions/groq-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: hist.slice(-12),
        mode,
        context: mode === 'cappy' ? buildCappyContext() : ''
      }),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data && data.reply) {
        hist.push({ role: 'assistant', content: data.reply });
        return data.reply;
      }
    }
  } catch (e) {}

  const fallback = buddyAnswer(q, mode);
  hist.push({ role: 'assistant', content: fallback });
  return fallback;
}

function renderChatLogs() {
  const hist = aiChatHist[aiMode] || [];
  const html = hist.map(m => `<p><b>${m.role === 'user' ? 'You' : (aiMode === 'freedom' ? 'Freedom AI' : 'CappyLord AI')}:</b> ${esc(m.content)}</p>`).join('');
  if ($('#wbl')) { $('#wbl').innerHTML = html; $('#wbl').scrollTop = $('#wbl').scrollHeight; }
  if ($('#bpChatLog')) { $('#bpChatLog').innerHTML = html; $('#bpChatLog').scrollTop = $('#bpChatLog').scrollHeight; }
}

function setAiMode(mode) {
  aiMode = mode === 'freedom' ? 'freedom' : 'cappy';
  const isFree = aiMode === 'freedom';
  if ($('#wbTitle')) $('#wbTitle').textContent = isFree ? '🌐 Free / Freedom AI' : '🦫 CappyLord AI';
  if ($('#wbs')) $('#wbs').textContent = isFree ? 'Free AI: Ask any general question about anything!' : 'CappyLord AI: Ask only about CAPPYLORD cards, rules, fusions, zones & lore.';
  if ($('#wbi')) $('#wbi').placeholder = isFree ? 'Ask Freedom AI anything…' : 'Ask CappyLord AI…';
  if ($('#bpChatIn')) $('#bpChatIn').placeholder = isFree ? 'Ask Freedom AI anything…' : 'Ask CappyLord AI…';
  if ($('#wbTabCappy')) $('#wbTabCappy').classList.toggle('g', isFree);
  if ($('#wbTabFree')) $('#wbTabFree').classList.toggle('g', !isFree);
  if ($('#bpTabCappy')) $('#bpTabCappy').classList.toggle('g', isFree);
  if ($('#bpTabFree')) $('#bpTabFree').classList.toggle('g', !isFree);
  renderChatLogs();
}

function makeDraggable(el, storageKey, onTap) {
  if (!el) return;
  const saved = ls(storageKey);
  if (saved && typeof saved.left === 'number' && typeof saved.top === 'number') {
    el.style.left = saved.left + 'px'; el.style.top = saved.top + 'px';
    el.style.right = 'auto'; el.style.bottom = 'auto';
  }
  const clamp = () => {
    const r = el.getBoundingClientRect();
    const maxL = Math.max(8, window.innerWidth - r.width - 8);
    const maxT = Math.max(8, window.innerHeight - r.height - 76);
    if (el.style.left && el.style.left !== 'auto') {
      const nl = Math.min(maxL, Math.max(8, parseFloat(el.style.left) || 8));
      const nt = Math.min(maxT, Math.max(8, parseFloat(el.style.top) || 8));
      el.style.left = nl + 'px'; el.style.top = nt + 'px';
    }
  };
  window.addEventListener('resize', clamp);

  let sx = 0, sy = 0, ol = 0, ot = 0, dragging = false, moved = false, justDragged = false;
  el.addEventListener('pointerdown', e => {
    dragging = true; moved = false;
    const r = el.getBoundingClientRect();
    sx = e.clientX; sy = e.clientY; ol = r.left; ot = r.top;
    el.setPointerCapture && el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) >= 12) moved = true;
    if (!moved) return;
    const r = el.getBoundingClientRect();
    const nl = Math.min(window.innerWidth - r.width - 8, Math.max(8, ol + dx));
    const nt = Math.min(window.innerHeight - r.height - 76, Math.max(8, ot + dy));
    el.style.left = nl + 'px'; el.style.top = nt + 'px';
    el.style.right = 'auto'; el.style.bottom = 'auto';
  });
  el.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 250);
      // Edge-snap horizontally
      const r = el.getBoundingClientRect();
      const snapL = (r.left + r.width / 2 < window.innerWidth / 2) ? 10 : Math.max(10, window.innerWidth - r.width - 10);
      el.style.left = snapL + 'px';
      ls(storageKey, { left: snapL, top: r.top });
    } else if (onTap) {
      onTap();
    }
  });
  el.addEventListener('click', e => {
    if (justDragged) { e.preventDefault(); e.stopPropagation(); }
  });
}

function initBuddy() {
  const wb = $('#wb'), bm = $('#wbm'), bp = $('#wbp'), bx = $('#wbx'), bg = $('#wbg'), bc = $('#wbCollapse');
  if (!bm || !bp) return;
  const open = () => { bp.classList.add('open'); bm.style.display = 'none'; };
  const close = () => { bp.classList.remove('open'); bm.style.display = 'grid'; };
  window.openAiChatMode = mode => {
    setAiMode(mode);
    open();
    if ($('#wbi')) $('#wbi').focus();
  };
  makeDraggable(wb, 'cl_wb_pos', open);
  if (bx) bx.onclick = close;
  if (bg) bg.onclick = () => { close(); go('menu'); };
  if ($('#wbTabCappy')) $('#wbTabCappy').onclick = () => setAiMode('cappy');
  if ($('#wbTabFree')) $('#wbTabFree').onclick = () => setAiMode('freedom');
  if ($('#bpTabCappy')) $('#bpTabCappy').onclick = () => setAiMode('cappy');
  if ($('#bpTabFree')) $('#bpTabFree').onclick = () => setAiMode('freedom');

  const askBtn = $('#wbk'), inp = $('#wbi');
  const sendWb = async () => {
    const q = (inp.value || '').trim(); if (!q) return;
    inp.value = '';
    if (askBtn) askBtn.disabled = true;
    await askBuddyAI(q, aiMode);
    if (askBtn) askBtn.disabled = false;
    renderChatLogs();
  };
  if (askBtn) askBtn.onclick = sendWb;
  if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') sendWb(); });

  const fab = $('#bubbleFab'), pop = $('#bubblePopup'), chatBox = $('#bpChatBox');
  window.collapseApp = () => {
    close();
    $('#appShell').classList.add('hidden');
    if (fab) fab.hidden = false;
    if (pop) pop.hidden = true;
    if (chatBox) chatBox.hidden = true;
  };
  window.expandApp = () => {
    $('#appShell').classList.remove('hidden');
    if (fab) fab.hidden = true;
    if (pop) pop.hidden = true;
    if (chatBox) chatBox.hidden = true;
  };
  if (bc) bc.onclick = () => window.collapseApp();
  makeDraggable(fab, 'cl_fab_pos', () => { if (pop) pop.hidden = !pop.hidden; });

  const ret = $('#bpReturn'); if (ret) ret.onclick = () => window.expandApp();
  const talk = $('#bpTalk'); if (talk) talk.onclick = () => { if (chatBox) chatBox.hidden = !chatBox.hidden; };
  const ex = $('#bpExit'); if (ex) ex.onclick = () => { if (pop) pop.hidden = true; if (fab) fab.hidden = true; };

  const bpSend = $('#bpChatSend'), bpIn = $('#bpChatIn');
  const sendBp = async () => {
    const q = (bpIn.value || '').trim(); if (!q) return;
    bpIn.value = '';
    if (bpSend) bpSend.disabled = true;
    await askBuddyAI(q, aiMode);
    if (bpSend) bpSend.disabled = false;
    renderChatLogs();
  };
  if (bpSend) bpSend.onclick = sendBp;
  if (bpIn) bpIn.addEventListener('keydown', e => { if (e.key === 'Enter') sendBp(); });

  const notify = $('#wbn'); if (notify) notify.onclick = () => soon('Push notifications for turn reminders are coming in the next build.');
  setAiMode('cappy');
  close();
}

function killNetlify() {
  document.querySelectorAll('a,div,span,button,iframe').forEach(el => {
    if (el.id === 'appShell' || el.closest && el.closest('#appShell')) return;
    const txt = (el.textContent || '').toLowerCase();
    if (txt.includes('powered by netlify') || (el.getAttribute('href') || '').includes('netlify')) el.remove();
  });
}

async function openAdminModal() {
  if (!IS_ADMIN) {
    modal(`<h3>Admin Access</h3><p>Enter Admin Passcode:</p><p><input id="admPin" type="password" placeholder="Passcode" style="width:100%"></p><p><button id="admUnlock">Unlock</button></p>`);
    $('#admUnlock').onclick = async () => {
      const pin = ($('#admPin')?.value || '').trim();
      if (!pin) return msg('Enter passcode');
      try {
        const res = await fetch('/api/admin-verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin }) });
        const data = await res.json();
        if (data.ok) {
          IS_ADMIN = true; sessionStorage.setItem('cl_admin', '1');
          openAdminModal();
        } else msg('Incorrect passcode');
      } catch (e) { msg('Verification unavailable offline'); }
    };
    return;
  }
  modal(`<h3>Admin Unlocked</h3>
    <p><b>Users:</b> ${esc(getUsers().join(', ') || 'none')}</p>
    <p><b>Cards:</b> ${Object.keys(BASE).length} unique · <b>Decks:</b> ${DECKS.map(d => esc(d.name)).join(', ')}</p>
    <p><button class="g" id="admLock">Lock Admin</button></p>`);
  $('#admLock').onclick = () => { IS_ADMIN = false; sessionStorage.removeItem('cl_admin'); closeM(); msg('Admin locked'); };
}

function init() {
  try {
    if (!window.CARDS_DATA || !Array.isArray(window.CARDS_DATA) || !window.CARDS_DATA.length) {
      if (window.__cappyShowErr) window.__cappyShowErr('cards.js failed to load or has no cards.');
      return;
    }
    applyS();
    const li = $('#li'), gu = $('#gu'), un = $('#un');
    if (li) li.addEventListener('click', () => doLogin(un ? un.value : ''));
    if (gu) gu.addEventListener('click', () => doGuest());
    if (un) un.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(un.value); });
    const lo = $('#lo'); if (lo) lo.addEventListener('click', () => { U = null; G = null; go('login'); });
    const hm = $('#hm'); if (hm) hm.addEventListener('click', () => go('menu'));
    document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
    document.querySelectorAll('[data-soon]').forEach(b => b.addEventListener('click', () => soon(b.dataset.soon)));
    const closeBtn = $('#closeM'); if (closeBtn) closeBtn.addEventListener('click', closeM);
    const bug = $('#bug'); if (bug) bug.addEventListener('click', () => go('fb'));

    // Deck Builder with full expandable deck lists
    const openDeck = () => {
      const html = DECKS.map((d, idx) => {
        const total = d.list.reduce((a, x) => a + x[1], 0);
        const rows = d.list.map(([nm, q]) => {
          const c = CARDS[nm];
          return `<div>${q}× <b>${esc(nm)}</b> <span style="opacity:.75">(${c ? COL[c.c][0] + ' ' + RAR[c.r] : ''})</span></div>`;
        }).join('');
        return `<details ${idx === 0 ? 'open' : ''} style="margin:8px 0"><summary><b>${esc(d.name)}</b> — ${total} cards</summary><div style="padding:6px 10px;font-size:12.5px">${rows}</div></details>`;
      }).join('');
      modal(`<h3>Deck Builder (${DECKS.length} Starter Decks)</h3>${html}<p style="opacity:.7;font-size:12px">Tap any deck to inspect all 40 cards. Custom deck saving coming in v0.7.</p>`);
    };
    if ($('#db')) $('#db').addEventListener('click', openDeck);
    if ($('#dbNav')) $('#dbNav').addEventListener('click', openDeck);

    if ($('#aiModeCappy')) $('#aiModeCappy').addEventListener('click', () => window.openAiChatMode && window.openAiChatMode('cappy'));
    if ($('#aiModeFree')) $('#aiModeFree').addEventListener('click', () => window.openAiChatMode && window.openAiChatMode('freedom'));

    if ($('#ht')) $('#ht').addEventListener('click', () => modal(`<h3>How To Play</h3><ol><li>Choose Solo vs AI or Local Pass-and-Play (2–4 players).</li><li>Start with 5 cards (max hand 7). Turn 1 first player skips draw and cannot attack.</li><li>Tap a card in hand to inspect &amp; Summon/Cast/Set (1 Normal Summon &amp; 1 Trap/Relic per turn).</li><li>Tap your Cappy to switch between <b>⚔️ Attack Mode (Vertical)</b> and <b>🛡️ Defense Mode (Horizontal 90°)</b>. Defense protects from 1-hit KOs &amp; halves damage.</li><li>On Turn 2+, tap enemy Cappy to battle — or if enemy has 0 Cappys, tap <b>⚡ Direct Attack</b> or an empty slot!</li><li>Familiar + Befriended Cappy together = <b>Bond +1/+1</b>. First to 0 HP loses!</li></ol>`));

    ['#cf', '#ck', '#cr'].forEach(id => { const el = $(id); if (el) el.addEventListener('change', renderCol); });
    if ($('#csearch')) $('#csearch').addEventListener('input', renderCol);
    if ($('#ed')) $('#ed').addEventListener('click', () => { edit = !edit; $('#ed').textContent = 'Edit Mode: ' + (edit ? 'On (click a card)' : 'Off'); });
    if ($('#ua')) $('#ua').addEventListener('click', () => $('#uf').click());
    if ($('#uf')) $('#uf').addEventListener('change', async e => {
      let n = 0;
      for (const f of e.target.files) {
        const r = new FileReader();
        await new Promise(res => { r.onload = () => res(); r.readAsDataURL(f); });
        if (f.name.toLowerCase().includes('card') && f.name.toLowerCase().includes('back')) { D.back = r.result; n++; }
        else {
          const name = Object.keys(BASE).find(k => f.name.toLowerCase().includes(k.toLowerCase().split(' ')[0]));
          if (name) { D.art[name] = r.result; n++; }
        }
      }
      save(); renderCol(); msg(n + ' art files uploaded');
    });

    if ($('#passRevealBtn')) $('#passRevealBtn').addEventListener('click', () => { if (G) { G.passLocked = false; sfx('click'); renderGame(); } });
    if ($('#np')) $('#np').addEventListener('click', () => { if (!G) return; G.phase = 'battle'; sfx('click'); renderGame(); msg('Battle Phase! Tap your Cappy then opponent Cappy (or Direct Attack if empty)'); });
    if ($('#endTurn')) $('#endTurn').addEventListener('click', endTurn);
    if ($('#sw')) $('#sw').addEventListener('click', () => {
      if (!G) return;
      const me = activePlayer();
      if (G.selectedSlot != null && me.field[G.selectedSlot]) {
        toggleCardPos(G.selectedSlot);
      } else if (me.field.length) {
        toggleCardPos(0);
      } else {
        msg('Play a CappyForm on your field first to switch ATK ↔ DEF');
      }
    });
    if ($('#ps')) $('#ps').addEventListener('click', () => {
      if (!G) return;
      const me = activePlayer(), opp = viewedOpponent();
      const emberIdx = me.field.findIndex(m => m.n === 'Ember Cat');
      if (emberIdx >= 0 && me.fm >= 2) {
        me.fm -= 2;
        const [old] = me.field.splice(emberIdx, 1);
        me.grave.push(old.n);
        const lx = CARDS['Fire Lynx'];
        me.field.push({ n: 'Fire Lynx', hp: lx.h, maxHp: lx.h, p: lx.p, pos: 'ATK', switchedThisTurn: false, defProtected: false, hasAttacked: false, frozen: false, atkBonus: 0 });
        if (opp.field.length) { opp.field[0].hp -= 2; if (opp.field[0].hp <= 0) { const dead = opp.field.shift(); opp.grave.push(dead.n); } }
        G.log.push(`${me.name} Phase Shifted Ember Cat → Fire Lynx! (2 dmg)`);
        showFusionAnim('Fire Lynx', () => renderGame());
        return;
      }
      if (me.field.some(m => m.n === 'Prismalux the Vortex Crown') && !me.prismaluxUsed) {
        me.prismaluxUsed = true;
        opp.field.forEach(m => m.hp -= 3);
        opp.field = opp.field.filter(m => { if (m.hp <= 0) { opp.grave.push(m.n); return false; } return true; });
        G.log.push(`${me.name} triggered Fractal Implosion Burst — 3 dmg to all enemy Cappys!`);
        showFx('FRACTAL IMPLOSION -3!', 'fx-spell');
        sfx('fusion');
        renderGame();
        return;
      }
      msg('Need Ember Cat + 2 FM or Prismalux to Phase Shift');
    });
    if ($('#cc')) $('#cc').addEventListener('click', () => {
      if (!G) return;
      modal(`<h3>Concede Match?</h3><p>Are you sure you want to surrender this duel?</p><p><button id="confirmConcede">Yes, Concede</button> <button class="g" id="cancelConcede">Keep Playing</button></p>`);
      $('#confirmConcede').onclick = () => {
        closeM();
        if (!G) return;
        const me = activePlayer();
        me.hp = 0;
        if (G.mode === 'solo') endGame(false);
        else if (!checkVictory()) endTurn();
      };
      $('#cancelConcede').onclick = closeM;
    });

    if ($('#fs')) $('#fs').addEventListener('click', () => {
      const items = ls('cl_fb') || []; const txt = $('#fm').value.trim(); if (!txt) return msg('Type a comment');
      items.push({ name: U || 'Guest', text: txt, cat: $('#fc').value }); ls('cl_fb', items); $('#fm').value = ''; renderFb(); msg('Feedback sent!');
    });
    if ($('#adminLink')) $('#adminLink').addEventListener('click', openAdminModal);
    if ($('#resetStats')) $('#resetStats').addEventListener('click', () => { D.stats = { w: 0, l: 0 }; save(); who(); renderSet(); msg('Stats reset'); });

    if ($('#v1')) $('#v1').onclick = () => { V.auto = 0; $('#va').textContent = 'Spin: Off'; V.t = 0; };
    if ($('#v2')) $('#v2').onclick = () => { V.auto = 0; $('#va').textContent = 'Spin: Off'; V.t = 180; };
    if ($('#va')) $('#va').onclick = () => { V.auto = !V.auto; $('#va').textContent = 'Spin: ' + (V.auto ? 'On' : 'Off'); };
    if ($('#v3')) $('#v3').onclick = () => V.z = Math.min(3, V.z * 1.2);
    if ($('#v4')) $('#v4').onclick = () => V.z = Math.max(0.6, V.z / 1.2);
    if ($('#v5')) $('#v5').onclick = () => $('#vw').hidden = true;

    const st = $('#stage');
    if (st) {
      let dragging = false, lastX = 0, lastY = 0;
      st.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
      st.addEventListener('pointermove', e => { if (!dragging) return; V.ry += (e.clientX - lastX) * 0.6; V.rx = Math.max(-70, Math.min(70, V.rx - (e.clientY - lastY) * 0.4)); lastX = e.clientX; lastY = e.clientY; });
      st.addEventListener('pointerup', () => dragging = false);
      st.addEventListener('pointercancel', () => dragging = false);
    }
    document.addEventListener('mousemove', e => {
      const c = e.target.closest && e.target.closest('.card:not(.nt)'); if (!c || !S.anim) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
    });
    document.addEventListener('mouseover', e => {
      if (window.innerWidth < 769) return;
      const c = e.target.closest && e.target.closest('.card[data-n]');
      if (c && scr === 'game') { const pv = $('#pv'); if (pv) { pv.replaceChildren(cardEl(c.dataset.n, { nt: 1 })); pv.hidden = false; } }
    });
    document.addEventListener('mouseout', e => {
      const c = e.target.closest && e.target.closest('.card[data-n]');
      if (c && $('#pv')) $('#pv').hidden = true;
    });

    initBuddy();
    killNetlify();
    setInterval(killNetlify, 1500);
    go('login');
    const ld = document.getElementById('ld'); if (ld) ld.classList.add('hide');
  } catch (err) {
    if (window.__cappyShowErr) window.__cappyShowErr(err && err.message ? err.message : String(err));
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
