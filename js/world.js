/* Живой мир: сутки по Казахстану, расписание, звери, прогулки. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TZ = 'Asia/Almaty';
  const A = () => window.KingdomAudio;

  const PRINCESSES = [
    { id: 'anisa',   name: 'Аниса',   src: 'images/world/anisa.webp',   color: '#2fae6b', h: 150, family: true },
    { id: 'aisha',   name: 'Аиша',    src: 'images/world/aisha.webp',   color: '#9b5de5', h: 140, family: true },
    { id: 'maryam',  name: 'Марьям',  src: 'images/world/maryam.webp',  color: '#ff8a1f', h: 122, family: true },
    { id: 'zlata',   name: 'Рапунцель',   src: 'images/world/zlata.webp',   color: '#d4a017', h: 156, wide: true },
    { id: 'zarina',  name: 'Жасмин',  src: 'images/world/zarina.webp',  color: '#1a8f8a', h: 148 },
    { id: 'elina',   name: 'Эльза',   src: 'images/world/elina.webp',   color: '#6ea0d8', h: 150 },
    { id: 'tomiris', name: 'Мулан', src: 'images/world/tomiris.webp', color: '#3d6b4f', h: 142 }
  ];

  const SEATS = [
    { x: 10.4, y: 70.8, face: 1 },
    { x: 19.2, y: 70.6, face: -1 },
    { x: 8.0,  y: 74.2, face: 1 },
    { x: 21.6, y: 74.0, face: -1 },
    { x: 14.8, y: 76.0, face: 1 },
    { x: 12.2, y: 67.4, face: 1 },
    { x: 17.8, y: 67.2, face: -1 }
  ];
  const DOOR = { x: 54.0, y: 47.2 };
  const FLOWERS = [{ x: 7, y: 83 }, { x: 27, y: 87 }, { x: 78, y: 85 }, { x: 91, y: 80 }, { x: 5, y: 75 }];
  const BENCH = { x: 84, y: 78.5 };
  const WAYS = [
    { x: 10, y: 80 }, { x: 18, y: 86 }, { x: 30, y: 83 }, { x: 38, y: 88 }, { x: 8, y: 72 },
    { x: 76, y: 86 }, { x: 88, y: 82 }, { x: 93, y: 76 }, { x: 80, y: 74 }, { x: 62, y: 90 },
    { x: 46, y: 91 }, { x: 34, y: 86 }, { x: 22, y: 90 }
  ];
  const LINES = [
    { who: 'maryam',  text: 'Какая вкусная каша! 🍯' },
    { who: 'aisha',   text: 'Передай ягоды, пожалуйста!' },
    { who: 'anisa',   text: 'Сегодня такой ясный день ☀️' },
    { who: 'zlata',   text: 'Я вплела в косу ромашку.' },
    { who: 'zarina',  text: 'Чай с мятой — моя радость.' },
    { who: 'elina',   text: 'После завтрака пошью в саду.' },
    { who: 'tomiris', text: 'Потом пройдусь вдоль тропы.' }
  ];
  const DAY_LINES = [
    'Какая красивая бабочка!',
    'Давай соберём букет для стола.',
    'Воздух такой свежий…',
    'Смотри, оленёнок щиплет травку!',
    'Вечером вернёмся в замок вместе.'
  ];
  const HINTS = {
    waking:    'Утро: принцессы просыпаются и выходят в сад ☀️',
    breakfast: 'Завтрак в саду: едят, болтают и смеются 🥐',
    free:      'После завтрака — свободное время в саду 🌿',
    stroll:    'Прогулка: кто-то собирает цветы, кто-то шьёт, кто-то беседует 💐',
    homeward:  'Вечер: принцессы возвращаются в замок 🌙',
    night:     'Ночь: сад затих, в окнах замка горит свет ✨'
  };

  /* ---------- time (always Asia/Almaty) ---------- */
  let overrideMin = null; /* minutes from midnight, or null = live */
  function almatyParts(date) {
    const parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23', weekday: 'short'
    }).formatToParts(date || new Date()).forEach(p => { parts[p.type] = p.value; });
    return { h: +parts.hour, m: +parts.minute, s: +parts.second };
  }
  function liveMinutes() {
    const p = almatyParts();
    return p.h * 60 + p.m + p.s / 60;
  }
  function sceneMinutes() { return overrideMin == null ? liveMinutes() : overrideMin; }
  function pad(n) { return String(n | 0).padStart(2, '0'); }
  function fmtMin(min) {
    const m = ((min % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ':' + pad(Math.floor(m % 60));
  }
  function phaseOf(min) {
    const h = (((min % 1440) + 1440) % 1440) / 60;
    if (h >= 6.85 && h < 7) return 'waking';
    if (h >= 7 && h < 8) return 'breakfast';
    if (h >= 8 && h < 9) return 'free';
    if (h >= 9 && h < 18) return 'stroll';
    if (h >= 18 && h < 18.75) return 'homeward';
    return 'night';
  }

  /* ---------- sky ---------- */
  const SKY = [
    { t: 0,    top: '#07051c', mid: '#12143a', bot: '#1a1748', tint: 'rgb(30,40,90)', to: .72, star: 1, sun: 0, moon: 1 },
    { t: 5.2,  top: '#07051c', mid: '#1a1548', bot: '#2a2060', tint: 'rgb(40,40,90)', to: .65, star: .8, sun: 0, moon: 1 },
    { t: 6.0,  top: '#5a3a7a', mid: '#e07a8c', bot: '#f7c48a', tint: 'rgb(255,180,160)', to: .35, star: .15, sun: .7, moon: .3 },
    { t: 7.2,  top: '#7eb7e8', mid: '#c8e4f8', bot: '#f2e8c0', tint: 'rgb(255,230,200)', to: .12, star: 0, sun: 1, moon: 0 },
    { t: 12,   top: '#5aa4e0', mid: '#b7d8f5', bot: '#e8f3c9', tint: 'rgb(255,255,255)', to: 0, star: 0, sun: 1, moon: 0 },
    { t: 16.5, top: '#6aa0d8', mid: '#f0c98a', bot: '#f3d9a8', tint: 'rgb(255,200,140)', to: .18, star: 0, sun: 1, moon: 0 },
    { t: 18.0, top: '#e07ab4', mid: '#ff9a62', bot: '#ffc2a8', tint: 'rgb(255,140,90)', to: .4, star: .05, sun: .8, moon: .2 },
    { t: 19.4, top: '#3b2287', mid: '#7b4bc0', bot: '#e07ab4', tint: 'rgb(80,50,120)', to: .55, star: .6, sun: .15, moon: .8 },
    { t: 21,   top: '#0c0830', mid: '#1c1250', bot: '#2a1a5e', tint: 'rgb(25,30,80)', to: .75, star: 1, sun: 0, moon: 1 },
    { t: 24,   top: '#07051c', mid: '#12143a', bot: '#1a1748', tint: 'rgb(30,40,90)', to: .72, star: 1, sun: 0, moon: 1 }
  ];
  function lerpC(a, b, t) {
    const pa = a.match(/\d+/g).map(Number), pb = b.match(/\d+/g).map(Number);
    const v = pa.map((x, i) => Math.round(x + (pb[i] - x) * t));
    return 'rgb(' + v.join(',') + ')';
  }
  function hex2rgb(h) {
    if (h.startsWith('rgb')) return h;
    const n = parseInt(h.slice(1), 16);
    return 'rgb(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ')';
  }
  function skyAt(min) {
    const h = (((min % 1440) + 1440) % 1440) / 60;
    let a = SKY[0], b = SKY[1];
    for (let i = 0; i < SKY.length - 1; i++) if (h >= SKY[i].t && h <= SKY[i + 1].t) { a = SKY[i]; b = SKY[i + 1]; break; }
    const t = (h - a.t) / (b.t - a.t || 1);
    const mix = (k) => (typeof a[k] === 'number') ? a[k] + (b[k] - a[k]) * t : lerpC(hex2rgb(a[k]), hex2rgb(b[k]), t);
    return { top: mix('top'), mid: mix('mid'), bot: mix('bot'), tint: mix('tint'), to: mix('to'), star: mix('star'), sun: mix('sun'), moon: mix('moon') };
  }
  function sunPos(min) {
    const h = (((min % 1440) + 1440) % 1440) / 60;
    const t = (h - 5.8) / (19.6 - 5.8);
    return { x: 8 + 84 * t, y: 42 - 30 * Math.sin(Math.PI * t) };
  }
  function moonPos(min) {
    const h = (((min % 1440) + 1440) % 1440) / 60;
    let t = h >= 17 ? (h - 17) / 13 : (h + 7) / 13;
    t = Math.max(0, Math.min(1, t));
    /* дуга по открытому небу слева от замка, чтобы луну было видно */
    return { x: 16 + 20 * t, y: 14 + 8 * Math.sin(Math.PI * t) };
  }

  const WINS = [
    [48.8, 28.5, 0.7, 1.2], [51.6, 26.8, 0.6, 1.1], [54.4, 25.5, 0.6, 1.1],
    [57.2, 27.0, 0.6, 1.1], [50.2, 33.5, 0.7, 1.2], [55.8, 33.2, 0.7, 1.2],
    [47.2, 36.8, 0.6, 1.0], [59.4, 36.2, 0.6, 1.0], [52.6, 38.5, 0.8, 1.3],
    [45.6, 31.5, 0.55, 1.0], [61.0, 30.8, 0.55, 1.0], [49.4, 41.8, 0.55, .9]
  ];

  /* ---------- pathfinding ---------- */
  function onPath(x, y) {
    if (x > 36 && x < 56 && y > 55 && y < 95) return true;
    if (x > 42 && x < 63 && y > 45 && y < 64) return true;
    return false;
  }
  function blocked(x, y, allowDoor) {
    if (allowDoor && onPath(x, y)) return false;
    if (x > 42 && x < 72 && y > 52 && y < 72 && !onPath(x, y)) return true;
    if (x > 36 && x < 78 && y < 56 && !onPath(x, y)) return true;
    if (x < 2 || x > 98 || y < 62 && !onPath(x, y) || y > 94) return true;
    return false;
  }
  function clampGirlY(y) { return Math.max(70, Math.min(83, y)); }
  function steer(x, y, tx, ty, step, allowDoor) {
    let dx = tx - x, dy = ty - y, len = Math.hypot(dx, dy) || 1;
    if (len <= step) return { x: tx, y: ty, arrived: true };
    let nx = x + dx / len * step, ny = y + dy / len * step;
    if (!blocked(nx, ny, allowDoor)) return { x: nx, y: ny, arrived: false };
    const tryA = [{ x: x + step, y }, { x: x - step, y }, { x, y: y + step }, { x, y: y - step },
      { x: x + step * .7, y: y + step * .7 }, { x: x - step * .7, y: y + step * .7 }];
    for (const p of tryA) if (!blocked(p.x, p.y, allowDoor)) return { x: p.x, y: p.y, arrived: false };
    return { x, y, arrived: false };
  }

  /* ---------- state ---------- */
  const girls = [];
  const beasts = [];
  let lastPh = '';
  let lastTs = 0;
  let bubbleT = 0, bubbleI = 0;
  let singing = null;

  function place(el, x, y) {
    el.style.left = x + '%';
    el.style.top = y + '%';
    el.style.zIndex = String(10 + Math.round(y));
  }
  function setAct(g, act) {
    g.act = act;
    const c = ['walk', 'sit', 'sew', 'pick', 'singing', 'hidden', 'graze', 'sleep', 'hop'];
    c.forEach(k => g.el.classList.toggle(k, k === act || (k === 'singing' && singing === g.id)));
    if (singing === g.id) g.el.classList.add('singing');
  }

  /* ---------- build DOM ---------- */
  function build() {
    const stage = $('#wStage'), actors = $('#wActors');
    /* windows */
    $('#wWindows').innerHTML = WINS.map(([x, y, w, h]) =>
      `<i class="w-win" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></i>`).join('');
    /* stars */
    let sh = '';
    for (let i = 0; i < 80; i++) {
      const s = Math.random() * 2.2 + .7;
      sh += `<i style="left:${Math.random()*100}%;top:${Math.random()*70}%;width:${s}px;height:${s}px;--d:${(2+Math.random()*3).toFixed(1)}s;--dl:-${(Math.random()*4).toFixed(1)}s"></i>`;
    }
    $('#wStars').innerHTML = sh;

    PRINCESSES.forEach((p, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'actor princess';
      el.dataset.id = p.id;
      el.setAttribute('aria-label', p.name);
      el.style.setProperty('--c', p.color);
      el.style.setProperty('--h', p.h + 'px');
      el.innerHTML = `<span class="tag">${p.name}</span>
        <span class="notes" hidden><i>♪</i><i>♫</i><i>♪</i></span>`;
      const rig = window.PrincessPuppet && PrincessPuppet.mount(el, p.id);
      el.addEventListener('click', ev => { ev.stopPropagation(); toggleSing(p.id); });
      actors.appendChild(el);
      girls.push({ ...p, el, rig, x: 20 + i * 8, y: 82, tx: 20 + i * 8, ty: 82, face: 1, act: 'walk', job: 'idle', phase: 0, clock: 0 });
    });

    const fauna = [
      { id: 'fawn', name: 'оленёнок Звёздочка', src: 'images/world/fawn.webp', h: 92, kind: 'fawn', x: 32, y: 86 },
      { id: 'fox', name: 'лисичка Рыжик', src: 'images/world/fox.webp', h: 70, kind: 'fox', x: 70, y: 88 },
      { id: 'bunny1', name: 'зайчик Пушинка', src: 'images/world/bunny.webp', h: 54, kind: 'bunny', x: 28, y: 90 },
      { id: 'bunny2', name: 'зайчик', src: 'images/world/bunny.webp', h: 52, kind: 'bunny', x: 90, y: 86 },
      { id: 'sq1', name: 'белочка Орешек', src: 'images/world/squirrel.webp', h: 62, kind: 'squirrel', x: 6, y: 64 },
      { id: 'sq2', name: 'белочка', src: 'images/world/squirrel.webp', h: 58, kind: 'squirrel', x: 94, y: 62 },
      { id: 'bird1', name: 'птичка', src: 'images/world/bird.webp', h: 42, kind: 'bird', x: 20, y: 30 },
      { id: 'bird2', name: 'птичка', src: 'images/world/bird.webp', h: 36, kind: 'bird', x: 70, y: 24 },
      { id: 'bird3', name: 'птичка', src: 'images/world/bird.webp', h: 38, kind: 'bird', x: 50, y: 36 }
    ];
    fauna.forEach(a => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'actor beast';
      el.dataset.id = a.id;
      el.setAttribute('aria-label', a.name);
      el.style.setProperty('--h', a.h + 'px');
      el.innerHTML = `<span class="tag">${a.name}</span><img class="sprite" src="${a.src}" alt="" draggable="false">`;
      el.addEventListener('click', ev => { ev.stopPropagation(); reactBeast(a.id); });
      actors.appendChild(el);
      beasts.push({ ...a, el, tx: a.x + 6, ty: a.y, face: 1, act: 'walk', hold: 0, graze: 0 });
    });

    /* butterflies */
    const flies = $('#wFlies');
    const colors = ['#ff8fb7', '#ffd65a', '#9b6dff', '#7fd6a0', '#6ec8ff', '#ff9a62'];
    for (let i = 0; i < 8; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bfly';
      b.setAttribute('aria-label', 'бабочка');
      const c = colors[i % colors.length], c2 = colors[(i + 2) % colors.length];
      const path = `path('M ${10 + i * 11} 70 C ${20 + i * 8} ${20 + (i % 3) * 15}, ${60 + i * 4} ${15 + (i % 4) * 12}, ${90 - i * 6} ${40 + (i % 5) * 8} C ${70 - i * 3} ${60}, ${30} ${80}, ${10 + i * 11} 70')`;
      b.style.setProperty('--path', path);
      b.style.setProperty('--dur', (12 + i * 1.7) + 's');
      b.style.setProperty('--del', (-i * 1.4) + 's');
      b.style.top = (8 + (i % 5) * 10) + '%';
      b.style.left = (5 + i * 11) + '%';
      b.innerHTML = `<svg viewBox="0 0 24 20"><g class="wL"><ellipse cx="6" cy="10" rx="6" ry="8" fill="${c}"/></g><g class="wR"><ellipse cx="18" cy="10" rx="6" ry="8" fill="${c2}"/></g><rect x="11" y="4" width="2" height="12" rx="1" fill="#3a2a1a"/></svg>`;
      b.addEventListener('click', ev => {
        ev.stopPropagation();
        b.classList.remove('scatter'); void b.offsetWidth; b.classList.add('scatter');
        A() && A().sfxFlutter();
        setTimeout(() => b.classList.remove('scatter'), 1000);
      });
      flies.appendChild(b);
    }

    /* song icons */
    $('#wSongs').innerHTML = PRINCESSES.map(p =>
      `<button type="button" class="sico" data-id="${p.id}" style="--c:${p.color}" aria-label="${p.name} поёт">
        <img src="${p.src}" alt=""><span>${p.name}</span></button>`).join('');
    $('#wSongs').addEventListener('click', e => {
      const b = e.target.closest('.sico'); if (b) toggleSing(b.dataset.id);
    });

    /* tracks */
    const sel = $('#wTrack');
    sel.innerHTML = (A() ? A().tracks : []).map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    sel.addEventListener('change', () => { A() && A().setTrack(sel.value); A() && A().sfxUi(); });

    $('#wUnlock').addEventListener('click', unlockSound);
    $('#wMute').addEventListener('click', () => {
      if (!A()) return;
      A().setMuted(!A().muted);
      syncSoundUi();
    });

    $$('.tbtn').forEach(b => b.addEventListener('click', () => setPreview(b.dataset.mode)));
    $('#wSlider').addEventListener('input', e => {
      overrideMin = +e.target.value;
      $$('.tbtn').forEach(b => b.classList.toggle('on', false));
      applyPhase(true);
    });

    /* first layout */
    applyPhase(true);
    maybeAutopan(phaseOf(sceneMinutes()), true);
  }

  function unlockSound() {
    if (!A()) return;
    A().unlock();
    $('#wUnlock').hidden = true;
    $('#wMute').hidden = false;
    $('#wTrackWrap').hidden = false;
    syncSoundUi();
    A().sfxUi();
  }
  function syncSoundUi() {
    const a = A(); if (!a) return;
    $('#wMute').textContent = a.muted ? '🔇 Без звука' : '🔊 Звук';
    $('#wMute').classList.toggle('is-muted', a.muted);
    $('#wMute').setAttribute('aria-pressed', a.muted ? 'true' : 'false');
    $$('.sico').forEach(s => s.classList.toggle('on', singing === s.dataset.id));
    girls.forEach(g => {
      g.el.classList.toggle('singing', singing === g.id);
      const n = g.el.querySelector('.notes');
      if (n) n.hidden = singing !== g.id;
    });
  }

  function toggleSing(id) {
    if (!A() || !A().unlocked) unlockSound();
    if (singing === id) {
      singing = null;
      A() && A().stopSong();
      const g = girls.find(x => x.id === id);
      if (g) applyJob(g, phaseOf(sceneMinutes()), true);
    } else {
      singing = id;
      A() && A().startSong(id);
      const g = girls.find(x => x.id === id);
      if (g) {
        g.el.classList.remove('hidden');
        setAct(g, 'singing');
        /* stand up in place */
      }
    }
    syncSoundUi();
  }

  function reactBeast(id) {
    const b = beasts.find(x => x.id === id); if (!b) return;
    if (!A() || !A().unlocked) { /* allow click anyway, unlock if they want sound later */ }
    b.el.classList.remove('react', 'hop'); void b.el.offsetWidth;
    if (b.kind === 'fawn') { A() && A().sfxBleat(); b.graze = 0; setAct(b, 'react'); b.hold = 1.4; }
    else if (b.kind === 'fox') { A() && A().sfxYip(); setAct(b, 'hop'); b.tx = b.x + (b.face > 0 ? 8 : -8); b.hold = .6; }
    else if (b.kind === 'bunny') { A() && A().sfxHop(); setAct(b, 'hop'); b.ty = b.y; b.hold = .6; }
    else if (b.kind === 'squirrel') { A() && A().sfxChitter(); setAct(b, 'hop'); b.hold = .7; }
    else if (b.kind === 'bird') { A() && A().sfxChirp(); b.ty = Math.max(12, b.y - 18); b.tx = b.x + 12; setAct(b, 'walk'); b.hold = 1; }
    setTimeout(() => { if (b.act === 'hop' || b.act === 'react') setAct(b, b.kind === 'fawn' ? 'graze' : 'walk'); }, 700);
  }

  /* ---------- jobs / schedule ---------- */
  function assignJobs(ph) {
    /* jobs: sit, stroll, flowers, sew, talkA, talkB, home, wake */
    if (ph === 'breakfast') {
      girls.forEach((g, i) => { g.job = 'sit'; g.seat = SEATS[i]; g.tx = g.seat.x; g.ty = g.seat.y; });
    } else if (ph === 'free') {
      girls.forEach((g, i) => { g.job = 'stroll'; g.tx = WAYS[i % WAYS.length].x; g.ty = WAYS[i % WAYS.length].y; });
    } else if (ph === 'stroll') {
      const order = girls.slice();
      /* anisa flowers, elina sew, aisha+zarina talk, others stroll */
      const byId = id => order.find(g => g.id === id);
      const a = byId('anisa'); if (a) { a.job = 'flowers'; a.tx = FLOWERS[0].x; a.ty = FLOWERS[0].y; }
      const e = byId('elina'); if (e) { e.job = 'sew'; e.tx = BENCH.x; e.ty = BENCH.y; }
      const ai = byId('aisha'), z = byId('zarina');
      if (ai && z) { ai.job = z.job = 'talk'; ai.tx = 30; ai.ty = 84; z.tx = 33.5; z.ty = 84; }
      girls.forEach(g => { if (!g.job || g.job === 'sit') { g.job = 'stroll'; const w = WAYS[Math.floor(Math.random() * WAYS.length)]; g.tx = w.x; g.ty = w.y; } });
    } else if (ph === 'homeward') {
      girls.forEach(g => { g.job = 'home'; g.tx = DOOR.x; g.ty = DOOR.y; });
    } else if (ph === 'waking') {
      girls.forEach((g, i) => { g.job = 'wake'; g.x = DOOR.x + (i - 3) * 0.6; g.y = DOOR.y; g.tx = SEATS[i].x; g.ty = SEATS[i].y; g.el.classList.remove('hidden'); });
    } else {
      girls.forEach(g => { g.job = 'night'; g.tx = DOOR.x; g.ty = DOOR.y; });
    }
  }

  function applyJob(g, ph, snap) {
    if (singing === g.id) { setAct(g, 'singing'); g.el.classList.remove('hidden'); return; }
    if (ph === 'night' && g.job === 'night') {
      /* if already at door or snap, hide inside */
      if (snap || Math.hypot(g.x - DOOR.x, g.y - DOOR.y) < 2) {
        g.x = DOOR.x; g.y = DOOR.y; setAct(g, 'hidden'); place(g.el, g.x, g.y); return;
      }
    }
    if (snap) {
      if (g.job === 'sit' && g.seat) { g.x = g.seat.x; g.y = g.seat.y; g.face = g.seat.face; }
      else if (g.job === 'sew') { g.x = BENCH.x; g.y = BENCH.y; }
      else if (g.job === 'flowers' || g.job === 'talk') { g.x = g.tx; g.y = g.ty; }
      else if (g.job === 'night') { g.x = DOOR.x; g.y = DOOR.y; }
      else if (g.job === 'home') {
        const i = girls.indexOf(g);
        g.x = 12 + i * 11; g.y = 84; g.tx = DOOR.x; g.ty = DOOR.y;
      }
      else if (g.job === 'wake') { g.x = DOOR.x + (girls.indexOf(g)-3)*0.8; g.y = DOOR.y; }
      else { g.x = g.tx; g.y = g.ty; }
    }
    const dist = Math.hypot(g.x - g.tx, g.y - g.ty);
    if (g.job === 'sit' && dist < 1.2) setAct(g, 'sit');
    else if (g.job === 'sew' && dist < 1.4) setAct(g, 'sew');
    else if (g.job === 'flowers' && dist < 1.6) setAct(g, 'pick');
    else if (g.job === 'talk' && dist < 1.4) setAct(g, 'idle');
    else if (g.job === 'night' && dist < 2) setAct(g, 'hidden');
    else if (dist > 0.6) setAct(g, 'walk');
    else setAct(g, 'idle');
    g.el.classList.toggle('flip', g.face < 0);
    g.el.classList.toggle('hidden', g.act === 'hidden');
    place(g.el, g.x, g.y);
    if (snap) poseGirl(g, 0.3, 0, false);
  }

  function poseAct(g) {
    if (singing === g.id) return 'singing';
    if (g.act === 'sit') {
      const ph = phaseOf(sceneMinutes());
      return ph === 'breakfast' ? 'eat' : 'sit';
    }
    return g.act || 'idle';
  }
  function poseGirl(g, dt, distPx, moving) {
    if (!window.PrincessPuppet || !g.rig) return;
    const stride = PrincessPuppet.stridePx(g.el, g.id);
    PrincessPuppet.tick(g, {
      act: poseAct(g),
      distPx: distPx || 0,
      dt: dt || 0,
      moving: !!moving && poseAct(g) === 'walk',
      stridePx: stride
    });
  }

  function setPreview(mode) {
    if (mode === 'now') overrideMin = null;
    else if (mode === '730') overrideMin = 7 * 60 + 30;
    else if (mode === '1000') overrideMin = 10 * 60;
    else if (mode === '1810') overrideMin = 18 * 60 + 10;
    else if (mode === '2300') overrideMin = 23 * 60;
    $$('.tbtn').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    if (overrideMin != null) $('#wSlider').value = String(Math.round(overrideMin));
    A() && A().sfxUi();
    applyPhase(true);
    maybeAutopan(phaseOf(sceneMinutes()), true);
  }

  function applyPhase(snap) {
    const ph = phaseOf(sceneMinutes());
    if (ph !== lastPh || snap) {
      girls.forEach(g => { g.job = ''; });
      assignJobs(ph);
      lastPh = ph;
    }
    girls.forEach(g => applyJob(g, ph, snap));
    $('#wHint').textContent = HINTS[ph] || '';
    document.querySelector('.world').classList.toggle('is-night', ph === 'night' || skyAt(sceneMinutes()).star > .5);
    if (ph !== 'breakfast') clearBubbles();
  }

  function maybeAutopan(ph, force) {
    const sc = $('#wScroll'), st = $('#wStage');
    if (!sc || !st) return;
    const max = sc.scrollWidth - sc.clientWidth;
    if (max <= 0) return;
    let t = 0.28;
    if (ph === 'breakfast' || ph === 'waking') t = 0.02;
    else if (ph === 'homeward' || ph === 'night') t = 0.42;
    else if (ph === 'stroll') t = 0.22;
    if (force) sc.scrollTo({ left: max * t, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- clock + sky tick ---------- */
  function paintClock() {
    const p = almatyParts();
    $('#kzTime').textContent = pad(p.h) + ':' + pad(p.m);
    const hAng = (p.h % 12) * 30 + p.m * 0.5 + p.s * 0.008;
    const mAng = p.m * 6 + p.s * 0.1;
    const sAng = p.s * 6;
    $('#handH').style.transform = 'rotate(' + hAng + 'deg)';
    $('#handM').style.transform = 'rotate(' + mAng + 'deg)';
    $('#handS').style.transform = 'rotate(' + sAng + 'deg)';
    const prev = $('#kzPrev');
    if (overrideMin != null) {
      prev.hidden = false;
      prev.textContent = 'смотрим ' + fmtMin(overrideMin);
    } else prev.hidden = true;
    $('#wSliderLab').textContent = fmtMin(sceneMinutes());
    if (overrideMin == null) $('#wSlider').value = String(Math.round(liveMinutes()) % 1440);
  }

  function paintSky() {
    const sk = skyAt(sceneMinutes());
    const sky = $('#wSky');
    sky.style.setProperty('--sky-top', sk.top);
    sky.style.setProperty('--sky-mid', sk.mid);
    sky.style.setProperty('--sky-bot', sk.bot);
    const tint = $('#wTint');
    tint.style.background = sk.tint;
    tint.style.opacity = sk.to;
    $('#wStars').style.opacity = sk.star;
    const sun = $('#wSun'), moon = $('#wMoon');
    const sp = sunPos(sceneMinutes()), mp = moonPos(sceneMinutes());
    sun.style.left = sp.x + '%'; sun.style.top = sp.y + '%'; sun.style.opacity = sk.sun;
    moon.style.left = mp.x + '%'; moon.style.top = mp.y + '%'; moon.style.opacity = sk.moon;
    const tc = $('#themeColor');
    if (tc) tc.setAttribute('content', sk.top);
    /* hide butterflies a bit at night */
    $('#wFlies').style.opacity = sk.star > .6 ? '.25' : '1';
  }

  /* ---------- bubbles ---------- */
  let bubbleEl = null;
  function clearBubbles() { if (bubbleEl) { bubbleEl.remove(); bubbleEl = null; } }
  function showBubble(g, text) {
    clearBubbles();
    const b = document.createElement('div');
    b.className = 'bubble-live';
    b.textContent = text;
    g.el.appendChild(b);
    bubbleEl = b;
  }

  /* ---------- simulation ---------- */
  function tickGirls(dt) {
    const ph = phaseOf(sceneMinutes());
    const allow = ph === 'homeward' || ph === 'waking' || ph === 'night';
    girls.forEach(g => {
      if (singing === g.id) { place(g.el, g.x, g.y); poseGirl(g, dt, 0, false); return; }
      if (g.act === 'hidden' && ph === 'night') { poseGirl(g, dt, 0, false); return; }

      /* arrived at activity? pick a new stroll target */
      if (g.job === 'stroll' && Math.hypot(g.x - g.tx, g.y - g.ty) < 1) {
        const w = WAYS[Math.floor(Math.random() * WAYS.length)];
        g.tx = w.x; g.ty = w.y;
      }
      if (g.job === 'flowers' && Math.hypot(g.x - g.tx, g.y - g.ty) < 1) {
        g._dwell = (g._dwell || 0) + dt;
        if (g._dwell > 8) {
          const f = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
          g.tx = f.x; g.ty = f.y; g._dwell = 0;
        }
      }

      if (g._demo) {
        if (Math.hypot(g.x - g.tx, g.y - g.ty) < 1.2) {
          const left = g.tx < 50;
          g.tx = left ? 88 : 12;
          g.ty = 86;
        }
      }
      const stage = document.getElementById('wStage');
      const stride = window.PrincessPuppet ? PrincessPuppet.stridePx(g.el, g.id) : 40;
      const cadence = (g.job === 'home' || g.job === 'wake' || g._demo) ? 1.4 : 1.22;
      const stepPct = (stride * cadence * dt) / Math.max(1, (stage && stage.offsetWidth) || 1280) * 100 * (reduce ? 0.3 : 1);
      const px = g.x, py = g.y;
      const r = steer(g.x, g.y, g.tx, g.ty, Math.max(0.01, stepPct), allow);
      if (r.x !== g.x) g.face = r.x >= g.x ? 1 : -1;
      g.x = r.x; g.y = r.y;
      if (!allow) { g.y = clampGirlY(g.y); if (g.ty) g.ty = clampGirlY(g.ty); }
      const distPx = Math.hypot(g.x - px, g.y - py) / 100 * ((stage && stage.offsetWidth) || 1280);
      if (g.job === 'home' && r.arrived) setAct(g, 'hidden');
      else applyJob(g, ph, false);
      poseGirl(g, dt, distPx, distPx > 0.25 && g.act === 'walk');
    });

    /* breakfast chatter */
    if (ph === 'breakfast') {
      bubbleT += dt;
      if (bubbleT > 5) {
        bubbleT = 0;
        const line = LINES[bubbleI++ % LINES.length];
        const g = girls.find(x => x.id === line.who);
        if (g && g.act === 'sit') showBubble(g, line.text);
      }
    } else if (ph === 'stroll') {
      bubbleT += dt;
      if (bubbleT > 9) {
        bubbleT = 0;
        const pair = girls.filter(x => x.job === 'talk');
        if (pair[0]) showBubble(pair[bubbleI++ % pair.length], DAY_LINES[bubbleI % DAY_LINES.length]);
      }
    }
  }

  function tickBeasts(dt) {
    const night = phaseOf(sceneMinutes()) === 'night';
    beasts.forEach(b => {
      if (b.hold > 0) { b.hold -= dt; place(b.el, b.x, b.y); b.el.classList.toggle('flip', b.face < 0); return; }
      if (b.kind === 'bird') {
        if (night) { b.el.style.opacity = '0'; b.el.style.pointerEvents = 'none'; place(b.el, b.x, b.y); return; }
        b.el.style.opacity = ''; b.el.style.pointerEvents = '';
        b.x += b.face * 8 * dt;
        b.y += Math.sin(performance.now() / 600 + b.x) * 3 * dt;
        if (b.x > 98) b.face = -1;
        if (b.x < 2) b.face = 1;
        setAct(b, 'walk');
        b.el.classList.toggle('flip', b.face < 0);
        place(b.el, b.x, b.y);
        return;
      }
      if (night) {
        if (b.kind === 'fawn' || b.kind === 'fox' || b.kind === 'bunny') setAct(b, 'sleep');
        else setAct(b, 'idle');
        place(b.el, b.x, b.y);
        return;
      }
      if (b.kind === 'fawn') {
        b.graze += dt;
        if (b.act === 'graze' && b.graze > 4) {
          const w = WAYS[Math.floor(Math.random() * 6)];
          b.tx = w.x; b.ty = w.y; setAct(b, 'walk'); b.graze = 0;
        } else if (b.act === 'walk') {
          const r = steer(b.x, b.y, b.tx, b.ty, 3.2 * dt, false);
          if (r.x !== b.x) b.face = r.x >= b.x ? 1 : -1;
          b.x = r.x; b.y = r.y;
          if (r.arrived) { setAct(b, 'graze'); A() && Math.random() < .15 && A().sfxNibble(); }
        } else if (b.act !== 'graze') setAct(b, 'graze');
      } else if (b.kind === 'fox') {
        const r = steer(b.x, b.y, b.tx, b.ty, 7 * dt, false);
        if (r.x !== b.x) b.face = r.x >= b.x ? 1 : -1;
        b.x = r.x; b.y = r.y; setAct(b, 'walk');
        if (r.arrived) { b.tx = Math.max(8, Math.min(92, b.x + (Math.random() > .5 ? 14 : -14))); b.ty = 80 + Math.random() * 10; }
      } else if (b.kind === 'bunny') {
        b._t = (b._t || 0) + dt;
        if (b._t > 2 + Math.random()) {
          b._t = 0;
          b.tx = Math.max(4, Math.min(96, b.x + (Math.random() - .5) * 12));
          b.ty = Math.max(76, Math.min(92, b.y + (Math.random() - .5) * 6));
          setAct(b, 'hop');
          setTimeout(() => { if (b.act === 'hop') setAct(b, 'idle'); }, 500);
        }
        const r = steer(b.x, b.y, b.tx, b.ty, 6 * dt, false);
        if (r.x !== b.x) b.face = r.x >= b.x ? 1 : -1;
        b.x = r.x; b.y = r.y;
      } else if (b.kind === 'squirrel') {
        b._t = (b._t || 0) + dt;
        if (b._t > 3) {
          b._t = 0;
          b.ty = b.y < 66 ? b.y + 6 : b.y - 6;
        }
        const r = steer(b.x, b.y, b.x + Math.sin(performance.now()/800)*0.2, b.ty, 2 * dt, true);
        b.y = r.y;
        setAct(b, 'idle');
      }
      b.el.classList.toggle('flip', b.face < 0);
      place(b.el, b.x, b.y);
    });
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    let dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const ph = phaseOf(sceneMinutes());
    if (ph !== lastPh) { applyPhase(false); maybeAutopan(ph, true); }
    paintClock();
    paintSky();
    if (!reduce) { tickGirls(dt); tickBeasts(dt); }
    else { tickGirls(0); }
    updateScrollHint();
    requestAnimationFrame(loop);
  }

  /* expose for screenshots / tests */
  function syncTimeButtons() {
    const m = overrideMin;
    let mode = 'now';
    if (m != null) {
      if (Math.abs(m - (7*60+30)) < 2) mode = '730';
      else if (Math.abs(m - 10*60) < 2) mode = '1000';
      else if (Math.abs(m - (18*60+10)) < 2) mode = '1810';
      else if (Math.abs(m - 23*60) < 2) mode = '2300';
      else mode = '';
    }
    document.querySelectorAll('.tbtn').forEach(b => b.classList.toggle('on', mode && b.dataset.mode === mode));
  }
  function updateScrollHint() {
    const sc = document.getElementById('wScroll');
    const h = document.getElementById('scrollHint');
    if (sc && h) h.classList.toggle('off', sc.scrollWidth <= sc.clientWidth + 4);
  }
  window.KingdomWorld = {
    setMinutes(m) { overrideMin = m; applyPhase(true); maybeAutopan(phaseOf(m), true); paintClock(); paintSky(); syncTimeButtons(); updateScrollHint(); },
    demoWalk() {
      overrideMin = 10 * 60;
      applyPhase(true);
      girls.forEach((g, i) => {
        g._demo = true;
        g.job = 'stroll';
        g.act = 'walk';
        g.x = 10 + i * 10;
        g.y = 82;
        g.tx = 90;
        g.ty = 82;
        applyJob(g, 'stroll', false);
      });
      maybeAutopan('stroll', true);
      paintClock(); paintSky(); syncTimeButtons();
    },
    girls,
    phaseOf, sceneMinutes, almatyParts
  };

  function init() {
    if (!$('#wStage')) return;
    /* soft bokeh on the page remains from app.js */
    build();
    paintClock();
    paintSky();
    updateScrollHint();
    requestAnimationFrame(loop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
