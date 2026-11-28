/* Вся логика отрисовки. Данные берём из js/data.js — здесь править ничего не нужно. */
(function () {
  'use strict';
  const D = window.SITE_DATA;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isNum = v => typeof v === 'number' && isFinite(v);
  const fmt = n => (Math.round(n * 10) / 10).toString().replace('.', ',');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b > 1 && b < 5 ? f[1] : b === 1 ? f[0] : f[2]; };
  const SOON = '<span class="soon">скоро заполним ✨</span>';
  const METRICS = {
    height: { label: 'Рост', unit: 'см', icon: '📏' },
    weight: { label: 'Вес', unit: 'кг', icon: '⚖️' },
    foot:   { label: 'Размер ноги', unit: 'см', icon: '👣' }
  };

  /* ---------- helpers ---------- */
  function ageOf(g) {
    if (g.birthday) {
      const [y, m, d] = g.birthday.split('-').map(Number), n = new Date();
      let a = n.getFullYear() - y;
      if (n < new Date(n.getFullYear(), m - 1, d)) a--;
      return a;
    }
    return isNum(g.age) ? g.age : null;
  }
  function ageText(g) { const a = ageOf(g); return a === null ? null : a + ' ' + plural(a, ['год', 'года', 'лет']); }
  function birthText(g) {
    if (!g.birthday) return null;
    const [y, m, d] = g.birthday.split('-').map(Number);
    return d + ' ' + MONTHS[m - 1] + ' ' + y;
  }
  function themeStyle(g) {
    const t = g.theme;
    return `--c1:${t.main};--c2:${t.light};--c3:${t.dark};--soft:${t.soft}`;
  }
  const chips = arr => arr && arr.length ? '<div class="chips">' + arr.map(x => `<span class="chip">${esc(x)}</span>`).join('') + '</div>' : SOON;
  const years = () => {
    const s = new Set();
    D.girls.forEach(g => g.measurements.forEach(m => s.add(m.year)));
    return Array.from(s).sort((a, b) => a - b);
  };
  const meas = (g, y) => g.measurements.find(m => m.year === y);
  function latest(g, key) {
    const list = g.measurements.filter(m => isNum(m[key])).sort((a, b) => b.year - a.year);
    return list[0] || null;
  }
  function delta(g, key, year) {
    const cur = meas(g, year);
    if (!cur || !isNum(cur[key])) return null;
    const prev = g.measurements.filter(m => m.year < year && isNum(m[key])).sort((a, b) => b.year - a.year)[0];
    if (!prev) return null;
    const diff = cur[key] - prev[key];
    const when = prev.year === year - 1 ? 'за год' : 'с ' + prev.year + ' г.';
    const cls = diff > 0.001 ? '' : diff < -0.001 ? 'down' : 'same';
    return { text: (diff > 0 ? '+' : '') + fmt(diff) + ' ' + METRICS[key].unit + ' ' + when, cls };
  }
  const badge = d => d ? `<div class="badge ${d.cls}">${d.text}</div>` : '';

  /* ---------- princess SVG (временная иллюстрация) ---------- */
  const SPARKLE = 'M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z';
  let uid = 0;
  function princessSVG(g) {
    const t = g.theme, id = 'pr' + (++uid), skin = '#ffd9bf', skinD = '#f3b896', hair = t.hair, style = g.hairStyle || 'long';
    const hairBack = {
      long: `<path d="M52 92 C28 150 30 236 54 262 L146 262 C170 236 172 150 148 92 Z" fill="${hair}"/>`,
      braid: `<path d="M58 90 C46 120 50 150 62 160 L138 160 C150 150 154 120 142 90Z" fill="${hair}"/>`,
      pigtails: `<path d="M60 90 C52 120 56 140 66 150 L134 150 C144 140 148 120 140 90Z" fill="${hair}"/>`
    }[style];
    const hairExtra = {
      long: '',
      braid: `<g>${[0,1,2,3,4,5,6].map(i => `<ellipse cx="${64 - i * 1.6}" cy="${142 + i * 15}" rx="${9 - i * .6}" ry="8" fill="${hair}" stroke="#00000022" stroke-width="1"/>`).join('')}
        <path d="M58 126 q8 -8 16 0 q-4 10 -8 6 q-4 4 -8 -6z" fill="${t.dress1}" stroke="${t.dress2}" stroke-width="1.5"/>
        <path d="M54 246 q8 -8 14 0 q-4 10 -7 6 q-3 4 -7 -6z" fill="${t.dress1}" stroke="${t.dress2}" stroke-width="1.5"/></g>`,
      pigtails: `<g>
        <ellipse cx="46" cy="118" rx="16" ry="30" fill="${hair}" transform="rotate(12 46 118)"/>
        <ellipse cx="154" cy="118" rx="16" ry="30" fill="${hair}" transform="rotate(-12 154 118)"/>
        <path d="M50 86 q-8 -12 -20 -8 q4 12 20 8z M150 86 q8 -12 20 -8 q-4 12 -20 8z" fill="${t.dress1}" stroke="${t.dress2}" stroke-width="1.5"/>
        <circle cx="50" cy="86" r="4.5" fill="${t.dress2}"/><circle cx="150" cy="86" r="4.5" fill="${t.dress2}"/></g>`
    }[style];
    const sp = (x, y, s, c, d) => `<path class="sp" style="--sd:${d}s" transform="translate(${x} ${y}) scale(${s})" d="${SPARKLE}" fill="${c}"/>`;
    return `<svg viewBox="0 0 200 340" role="img" aria-label="Принцесса ${esc(g.name)}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.dress1}"/><stop offset="1" stop-color="${t.dress2}"/></linearGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".5" stop-color="#ffcf4a"/><stop offset="1" stop-color="#e59a1a"/></linearGradient>
  </defs>
  ${hairBack}
  <!-- платье -->
  <path d="M100 168 C80 168 70 190 56 252 C42 300 22 318 14 330 L186 330 C178 318 158 300 144 252 C130 190 120 168 100 168Z" fill="url(#${id}d)"/>
  <path d="M100 168 C92 200 86 260 70 330 M100 168 C108 200 114 260 130 330 M100 190 C96 240 100 290 100 330" stroke="#fff" stroke-opacity=".18" stroke-width="2.5" fill="none"/>
  <path d="M14 330 C30 312 44 318 60 322 C76 312 90 320 100 324 C112 318 126 312 140 322 C156 318 170 312 186 330Z" fill="#fff" fill-opacity=".32"/>
  ${sp(60, 280, .55, '#fff', .3)}${sp(138, 262, .45, '#fff', 1.1)}${sp(100, 300, .4, '#fff', .7)}${sp(76, 224, .35, '#fff', 1.6)}
  <!-- левая рука -->
  <path d="M68 154 C60 176 56 192 56 206" stroke="${skin}" stroke-width="9" stroke-linecap="round" fill="none"/>
  <circle cx="56" cy="208" r="6" fill="${skin}"/>
  <!-- корсаж -->
  <path d="M77 140 L123 140 L127 180 C112 190 88 190 73 180Z" fill="${t.dress2}"/>
  <path d="M75 176 C90 186 110 186 125 176 L124 184 C110 194 90 194 76 184Z" fill="url(#${id}g)"/>
  <circle cx="100" cy="182" r="4.5" fill="url(#${id}g)"/>
  <!-- шея -->
  <rect x="92" y="116" width="16" height="28" rx="6" fill="${skinD}"/>
  <!-- правая рука (машет) -->
  <g class="arm-wave">
    <path d="M130 152 C146 144 154 126 156 108" stroke="${skin}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <circle cx="157" cy="104" r="6.5" fill="${skin}"/>
    <path d="M152 100 l-1 -6 M157 98 l0 -7 M162 100 l2 -6" stroke="${skin}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="130" cy="150" r="13" fill="${t.dress1}"/><circle cx="127" cy="147" r="5" fill="#fff" fill-opacity=".3"/>
  </g>
  <circle cx="70" cy="150" r="13" fill="${t.dress1}"/><circle cx="67" cy="147" r="5" fill="#fff" fill-opacity=".3"/>
  <!-- голова -->
  ${hairExtra}
  <ellipse cx="100" cy="86" rx="35" ry="37" fill="${skin}"/>
  <ellipse cx="66" cy="92" rx="5" ry="7" fill="${skin}"/><ellipse cx="134" cy="92" rx="5" ry="7" fill="${skin}"/>
  <path d="M64 86 C60 46 92 38 104 42 C128 40 142 60 136 90 C130 72 118 62 100 62 C84 64 70 72 64 86Z" fill="${hair}"/>
  <path d="M64 88 C60 106 62 118 66 124 C68 108 68 98 70 90Z M136 88 C140 106 138 118 134 124 C132 108 132 98 130 90Z" fill="${hair}"/>
  <path d="M74 56 C86 48 104 46 118 52" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round" fill="none"/>
  <!-- лицо -->
  <g class="eye"><ellipse cx="86" cy="92" rx="5" ry="6.6" fill="#2a1a3c"/><circle cx="88" cy="89.5" r="2" fill="#fff"/><circle cx="84.5" cy="94.5" r="1" fill="#fff"/></g>
  <g class="eye"><ellipse cx="114" cy="92" rx="5" ry="6.6" fill="#2a1a3c"/><circle cx="116" cy="89.5" r="2" fill="#fff"/><circle cx="112.5" cy="94.5" r="1" fill="#fff"/></g>
  <path d="M78 84 q8 -6 16 -1 M106 83 q8 -5 16 1" stroke="#2a1a3c" stroke-width="2" stroke-linecap="round" fill="none"/>
  <circle cx="76" cy="103" r="6" fill="#ff8fa8" fill-opacity=".45"/><circle cx="124" cy="103" r="6" fill="#ff8fa8" fill-opacity=".45"/>
  <path d="M100 98 q-2 4 1 5" stroke="${skinD}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  <path d="M91 108 Q100 117 109 108" stroke="#c2406a" stroke-width="2.4" stroke-linecap="round" fill="#ff9db6" fill-opacity=".5"/>
  <!-- корона -->
  <path d="M78 54 L82 36 L91 48 L100 30 L109 48 L118 36 L122 54 Q100 60 78 54Z" fill="url(#${id}g)" stroke="#c98a14" stroke-width="1.2" stroke-linejoin="round"/>
  <circle class="gem" cx="100" cy="46" r="4.2" fill="${t.main}" stroke="#fff" stroke-width="1.2"/>
  <circle cx="82" cy="37" r="2.4" fill="#fff"/><circle cx="118" cy="37" r="2.4" fill="#fff"/><circle cx="100" cy="30" r="2.6" fill="#fff"/>
  ${sp(30, 40, .8, '#fff7b0', 0)}${sp(172, 60, .6, '#fff', .8)}${sp(26, 150, .5, '#ffe6f6', 1.5)}${sp(178, 188, .7, '#fff7b0', .4)}${sp(168, 20, .45, '#fff', 1.2)}
</svg>`;
  }

  const GREET = { anisa: 'Сәлем! Я Аниса 💚', aisha: 'Сәлем! Я Аиша 💜', maryam: 'Сәлем! Я Марьям 🧡' };
  const FRAME_SPARKS = [[14, 12, 0], [84, 20, .6], [8, 52, 1.2], [90, 62, .3], [78, 88, .9], [20, 84, 1.5]];
  function portrait(g, extra, delay, width) {
    const sparks = FRAME_SPARKS.map(([x, y, d]) => `<span class="fsp" style="left:${x}%;top:${y}%;--sd:${d}s">✦</span>`).join('');
    const fig = g.portrait
      ? `<div class="frame"><img src="${g.portrait}" alt="Принцесса ${esc(g.name)}" width="600" height="800" decoding="async" onerror="window.__portraitFallback(this)">${sparks}<i class="sheen"></i></div>`
      : princessSVG(g);
    return `<div class="princess ${g.portrait ? 'has-img' : ''} ${extra || ''}" data-id="${g.id}" style="--delay:${delay}s;${width ? '--w:' + width + ';' : ''}${themeStyle(g)}" tabindex="0" role="button" aria-label="${esc(g.name)}">
      <div class="bubble">${esc(GREET[g.id] || 'Сәлем! Я ' + g.name + ' ✨')}</div>
      <div class="fig">${fig}</div><div class="glow"></div></div>`;
  }
  /* если файла портрета нет — показываем запасную SVG-принцессу */
  window.__portraitFallback = function (img) {
    const p = img.closest('.princess'); if (!p) return;
    const g = D.girls.find(x => x.id === p.dataset.id);
    p.classList.remove('has-img');
    $('.fig', p).innerHTML = princessSVG(g);
  };

  /* ---------- hero ---------- */
  function renderHero() {
    $('#welcomeKz').textContent = D.welcomeKz;
    $('#heroTitle').textContent = D.title;
    $('#welcomeRu').textContent = D.welcomeRu;
    const widths = ['clamp(108px,32vw,270px)', 'clamp(100px,30vw,250px)', 'clamp(92px,28vw,230px)'];
    $('#stage').innerHTML = D.girls.map((g, i) => `
      <div class="slot" style="${themeStyle(g)}">
        ${portrait(g, 'hero-p', (i * .45).toFixed(2), widths[i] || widths[2])}
        <a class="ribbon" href="#${g.id}"><b>${esc(g.name)}</b><small>${ageText(g) || ''}</small></a>
      </div>`).join('');
    // звёзды
    const st = $('#stars'); let h = '';
    for (let i = 0; i < 90; i++) {
      const s = Math.random() * 2.6 + .8;
      h += `<i class="star" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${s}px;height:${s}px;--d:${(2 + Math.random() * 3).toFixed(1)}s;--dl:-${(Math.random() * 4).toFixed(1)}s"></i>`;
    }
    st.innerHTML = h;
    // пузырьки/блёстки на фоне
    const bk = $('#bokeh'); h = '';
    const cols = ['#d9c6ff', '#ffd1e3', '#c7f3ec', '#fff0b8'];
    for (let i = 0; i < 14; i++) {
      const s = 8 + Math.random() * 26;
      h += `<i style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;background:${cols[i % 4]};animation-duration:${(18 + Math.random() * 24).toFixed(0)}s;animation-delay:-${(Math.random() * 30).toFixed(0)}s"></i>`;
    }
    bk.innerHTML = h;
  }

  /* ---------- nav ---------- */
  function renderNav() {
    const items = [{ id: 'top', label: '🏰 Главная', t: null }]
      .concat(D.girls.map(g => ({ id: g.id, label: g.name, t: g.theme })))
      .concat([{ id: 'growth', label: '📏 Книга роста', t: null }]);
    $('#navlinks').innerHTML = items.map(i =>
      `<a class="navbtn" href="#${i.id}" data-for="${i.id}"${i.t ? ` style="--c1:${i.t.main};--c2:${i.t.light}"` : ''}>${esc(i.label)}</a>`).join('');
    const links = $$('.navbtn');
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.dataset.for === e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', ...D.girls.map(g => g.id), 'growth'].forEach(id => { const el = document.getElementById(id); el && io.observe(el); });
  }

  /* ---------- карточки девочек ---------- */
  function card(icon, title, body, cls) {
    return `<article class="card reveal ${cls || ''}"><h3><span class="ic">${icon}</span>${title}</h3>${body}</article>`;
  }
  function sizesCard(g) {
    const tiles = ['height', 'weight', 'foot'].map(k => {
      const L = latest(g, k), M = METRICS[k];
      if (!L) return `<div class="size"><div class="lab">${M.icon} ${M.label}</div><span class="soon">скоро ✨</span></div>`;
      const d = delta(g, k, L.year);
      return `<div class="size"><div class="lab">${M.icon} ${M.label}</div><div class="val">${fmt(L[k])} <small>${M.unit}</small></div>${badge(d)}<div class="lab" style="font-weight:600">замер ${L.year}</div></div>`;
    }).join('');
    return `<div class="sizes">${tiles}</div><p class="sizenote">Подробности и график — в «Книге роста» ниже ↓</p>`;
  }
  function renderGirls() {
    $('#girls').innerHTML = D.girls.map(g => {
      const a = ageText(g), b = birthText(g);
      const books = g.books || {};
      const bcount = isNum(books.count) ? books.count : (books.list && books.list.length ? books.list.length : null);
      const fav = g.favorites || {};
      const favTile = (lab, v) => `<div><small>${lab}</small>${v ? `<b>${esc(v)}</b>` : SOON}</div>`;
      const booksBody =
        `<div class="bignum">${bcount !== null ? `<b>${bcount}</b><span>${plural(bcount, ['книга', 'книги', 'книг'])} прочитано</span>` : `<b>?</b><span>книг прочитано</span>`}</div>` +
        (books.list && books.list.length ? `<ol class="booklist">${books.list.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : (bcount === null ? SOON : ''));
      const cards = [
        card('📚', 'Сколько книг прочитала', booksBody),
        card('📏', 'Мои размеры', sizesCard(g), 'span2'),
        card('🎨', 'Увлечения', chips(g.hobbies)),
        card('💖', 'Что любит', chips(g.loves)),
        card('🙅‍♀️', 'Что не любит', chips(g.dislikes)),
        card('🗣️', 'Какие языки знает', chips(g.languagesKnown)),
        card('🌍', 'Какие хочет выучить', chips(g.languagesWant)),
        card('🎁', 'Какие подарки хочет', chips(g.gifts)),
        card('🦇', 'Чего боится', chips(g.fears)),
        card('⭐', 'Любимое', `<div class="fav">${favTile('цвет', fav.color)}${favTile('еда', fav.food)}${favTile('мультфильм', fav.cartoon)}</div>`, 'span2 row2')
      ].map((c, i) => c.replace('<article class="card', `<article style="--rd:${(i % 3) * .08}s" class="card`)).join('');
      return `<section class="girl reveal" id="${g.id}" style="${themeStyle(g)}">
        <div class="girl-head">
          <div class="girl-portrait">${portrait(g, 'big-p', 0)}</div>
          <div>
            <h2>${esc(g.name)}</h2>
            ${g.nicknames && g.nicknames.length ? `<p class="nick">дома её зовут: ${g.nicknames.map(esc).join(', ')}</p>` : ''}
            <div class="facts">
              ${a ? `<span class="pill">🎂 ${a}</span>` : '<span class="pill soon">🎂 возраст — скоро</span>'}
              ${b ? `<span class="pill">🗓️ ${b}</span>` : '<span class="pill soon">🗓️ день рождения — скоро заполним ✨</span>'}
              ${g.grade ? `<span class="pill">🎒 ${esc(g.grade)}</span>` : '<span class="pill soon">🎒 класс — скоро заполним ✨</span>'}
            </div>
          </div>
        </div>
        <div class="grid">${cards}</div>
      </section>`;
    }).join('');
  }

  /* ---------- Книга роста ---------- */
  function nextMeasure() {
    const now = new Date(), { month, day } = D.measure;
    let d = new Date(now.getFullYear(), month - 1, day);
    const todayStart = d, todayEnd = new Date(d.getTime() + 864e5);
    if (now >= todayStart && now < todayEnd) return { date: d, today: true };
    if (now >= todayEnd) d = new Date(now.getFullYear() + 1, month - 1, day);
    return { date: d, today: false };
  }
  function renderGrowth() {
    const ys = years().slice().sort((a, b) => b - a);
    const nm = nextMeasure();
    const dateStr = nm.date.getDate() + ' ' + MONTHS[nm.date.getMonth()] + ' ' + nm.date.getFullYear();
    const tables = ys.map(y => {
      const rows = D.girls.map(g => {
        const m = meas(g, y) || {};
        const cell = k => isNum(m[k]) ? `${fmt(m[k])} <span class="u">${METRICS[k].unit}</span>${badge(delta(g, k, y))}` : '<span class="empty">—</span>';
        return `<tr style="${themeStyle(g)}"><td><span class="who"><i></i>${esc(g.name)}</span></td><td>${cell('height')}</td><td>${cell('weight')}</td><td>${cell('foot')}</td></tr>`;
      }).join('');
      const any = D.girls.some(g => { const m = meas(g, y); return m && ['height', 'weight', 'foot'].some(k => isNum(m[k])); });
      return `<div class="year-block reveal"><h3>${y} год<small>${any ? '' : '— ждём замер 1 декабря'}</small></h3>
        <div class="table-wrap"><table><thead><tr><th>Принцесса</th><th>📏 Рост</th><th>⚖️ Вес</th><th>👣 Нога</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    }).join('');
    $('#growth').innerHTML = `
      <h2 class="sec-title reveal">Книга роста 📖</h2>
      <p class="sec-sub reveal">Каждый год ${D.measure.day} декабря мы измеряем рост, вес и размер ноги — и смотрим, как растут наши принцессы.</p>
      <div class="countdown reveal">
        <h3>${nm.today ? 'Сегодня особенный день!' : 'До ежегодного замера — ' + dateStr}</h3>
        ${nm.today ? '<div class="cd-today">Сегодня день замера! 📏✨</div>' : `<div class="cd" id="cd">
          <div><b id="cdD">0</b><small>дней</small></div><div><b id="cdH">0</b><small>часов</small></div>
          <div><b id="cdM">0</b><small>минут</small></div><div><b id="cdS">0</b><small>секунд</small></div></div>`}
      </div>
      <div class="panel reveal">
        <div class="tabs" id="tabs">${Object.keys(METRICS).map((k, i) => `<button class="tab${i ? '' : ' on'}" data-k="${k}">${METRICS[k].icon} ${METRICS[k].label}</button>`).join('')}</div>
        <div class="chartbox"><canvas id="chart" aria-label="График роста"></canvas><div class="chart-empty" id="chartEmpty"></div></div>
        <div class="legend">${D.girls.map(g => `<span><i style="background:${g.theme.main}"></i>${esc(g.name)}</span>`).join('')}</div>
      </div>
      ${tables}
      <p class="howto">Новый замер: добавьте строку в <code>js/data.js</code> — график и значки «+X см за год» появятся сами.</p>`;
    if (!nm.today) startCountdown(nm.date);
  }
  function startCountdown(target) {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const tick = () => {
      let s = Math.max(0, Math.floor((target - new Date()) / 1000));
      set('cdD', Math.floor(s / 86400)); s %= 86400;
      set('cdH', String(Math.floor(s / 3600)).padStart(2, '0')); s %= 3600;
      set('cdM', String(Math.floor(s / 60)).padStart(2, '0')); set('cdS', String(s % 60).padStart(2, '0'));
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- график ---------- */
  let chart = null, metric = 'height';
  function dataFor(k) {
    const ys = years();
    return { labels: ys.map(String), sets: D.girls.map(g => ys.map(y => { const m = meas(g, y); return m && isNum(m[k]) ? m[k] : null; })) };
  }
  function buildChart() {
    const box = $('#chart');
    if (!box) return;
    if (!window.Chart) { $('#chartEmpty').textContent = 'График не загрузился (нет интернета?). Таблицы ниже работают ✨'; $('#chartEmpty').classList.add('show'); return; }
    const d = dataFor(metric);
    chart = new Chart(box, {
      type: 'line',
      data: {
        labels: d.labels,
        datasets: D.girls.map((g, i) => ({
          label: g.name, data: d.sets[i], borderColor: g.theme.main, backgroundColor: g.theme.main + '1f',
          borderWidth: 4, tension: .4, spanGaps: true, fill: true,
          pointStyle: 'star', pointRadius: 9, pointHoverRadius: 13, pointBackgroundColor: g.theme.main, pointBorderColor: '#fff', pointBorderWidth: 2
        }))
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: reduce ? 0 : 1800, easing: 'easeOutQuart' },
        interaction: { mode: 'nearest', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y)} ${METRICS[metric].unit}` } }
        },
        scales: {
          x: { offset: true, grid: { display: false }, ticks: { font: { family: 'Comfortaa', weight: '700' } } },
          y: { grace: '8%', title: { display: true, text: METRICS[metric].unit }, ticks: { font: { family: 'Comfortaa' } }, grid: { color: '#efe6ff' } }
        }
      }
    });
    syncEmpty(); chart.update('none');
  }
  function syncEmpty() {
    const el = $('#chartEmpty'), d = dataFor(metric);
    const any = d.sets.some(s => s.some(isNum));
    el.textContent = any ? '' : 'Первые точки появятся после замера ' + D.measure.day + ' декабря ✨';
    el.classList.toggle('show', !any);
    if (chart) chart.options.scales.y.display = any;
  }
  function wireTabs() {
    $$('#tabs .tab').forEach(b => b.addEventListener('click', () => {
      $$('#tabs .tab').forEach(x => x.classList.toggle('on', x === b));
      metric = b.dataset.k;
      if (!chart) return;
      const d = dataFor(metric);
      chart.data.labels = d.labels;
      chart.data.datasets.forEach((ds, i) => ds.data = d.sets[i]);
      chart.options.scales.y.title.text = METRICS[metric].unit;
      chart.update(); syncEmpty();
    }));
  }

  /* ---------- интерактив ---------- */
  function burst(host, n) {
    if (reduce) return;
    const chars = ['✦', '✧', '⭐', '✨', '💫'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'burst'; s.textContent = chars[i % chars.length];
      const ang = Math.random() * Math.PI * 2, r = 50 + Math.random() * 70;
      s.style.cssText = `left:${30 + Math.random() * 40}%;top:${10 + Math.random() * 60}%;--dx:${Math.cos(ang) * r}px;--dy:${Math.sin(ang) * r - 30}px`;
      host.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  }
  function wirePrincesses() {
    document.addEventListener('click', e => {
      const p = e.target.closest('.princess'); if (!p) return;
      p.classList.remove('twirl'); void p.offsetWidth; p.classList.add('twirl'); p.classList.add('say');
      burst(p, 10);
      clearTimeout(p._t); p._t = setTimeout(() => p.classList.remove('twirl', 'say'), 2200);
    });
    document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('princess')) { e.preventDefault(); e.target.click(); } });
    // блёстки под пальцем / курсором
    if (!reduce) document.addEventListener('pointerdown', e => {
      if (e.target.closest('.princess')) return;
      for (let i = 0; i < 5; i++) {
        const s = document.createElement('span');
        s.className = 'spark-pt'; s.textContent = ['✦', '✧', '✨'][i % 3];
        const a = Math.random() * 6.28, r = 20 + Math.random() * 40;
        s.style.cssText = `left:${e.clientX - 8}px;top:${e.clientY - 8}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`;
        document.body.appendChild(s); setTimeout(() => s.remove(), 800);
      }
    });
  }
  function wireReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08, rootMargin: '0px 0px -30px 0px' });
    els.forEach(e => io.observe(e));
    // график рисуем, когда секция показалась (чтобы анимация была видна)
    const cb = $('.chartbox');
    if (cb) {
      const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { buildChart(); io2.disconnect(); } }, { threshold: .2 });
      io2.observe(cb);
    }
  }

  renderHero(); renderNav(); renderGirls(); renderGrowth();
  wireTabs(); wirePrincesses(); wireReveal();
})();
