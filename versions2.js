/* Версии сайта из пасхалок, часть 2:
   paper — листающаяся газета · brutal — раздвижные панели с падающими буквами
   hud — полёт между планетами · noir — доска детектива с фонариком */

/* ========================= ГАЗЕТА: разворот ========================= */
VERSIONS.paper = {
  html() {
    const d = new Date().toLocaleDateString(L('ru-RU', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }), P = PROJECTS;
    const run = n => `<div class="np-run"><span>${L('Вестник Пирогова', 'The Pirogov Herald')}</span><span>${n}</span></div>`;
    const story = (p, n, lead) => `${run(n)}<h2 class="np-h2">${lead}</h2><a class="np-pic" href="${vE(p.link)}" target="_blank" rel="noopener"><img src="${p.image || ''}" alt="${vE(p.title)}"></a><p class="np-cap">${vE(p.title)} · ${vE(p.cat)} · ${p.year}</p><div class="np-text"><p>${vE(p.text)}</p><p>${L('Роль в проекте', 'Role')}: ${vE(p.role)}. ${p.tags.map(vE).join(', ')}.</p></div>${vLink(p, 'np-link', L('Читать дальше на сайте проекта', 'Continue on the project site'))}`;
    const pages = [
      `<div class="np-mast"><div><span>№ 1337</span><span>${d}</span></div><h1>${L('Вестник Пирогова', 'The Pirogov Herald')}</h1></div><h2 class="np-h1">${L('Меньше шума — больше смысла', 'Less noise, more meaning')}</h2><div class="np-lead"><svg viewBox="0 0 200 240" aria-hidden="true"><defs><pattern id="npD" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="2.5" cy="2.5" r="1.7" fill="#221c14"/></pattern><pattern id="npL" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="1.4" height="4" fill="#221c14"/></pattern></defs><rect width="200" height="240" fill="url(#npL)" opacity=".45"/><circle cx="148" cy="52" r="30" fill="#e7dcc3" stroke="#221c14"/><path d="M28 240c2-58 30-74 72-74s70 16 72 74z" fill="#221c14"/><path d="M82 140h36v34l-18 16-18-16z" fill="#e7dcc3" stroke="#221c14"/><ellipse cx="100" cy="104" rx="36" ry="46" fill="#e7dcc3" stroke="#221c14"/><path d="M100 58c34 0 40 30 36 56-6-4-8-20-10-30-14 4-40 4-52-2-2 12-4 26-10 32-6-30 4-56 36-56z" fill="#221c14"/><path d="M112 72c22 12 24 50 4 72 14-2 22-24 20-42s-10-28-24-30z" fill="url(#npD)"/></svg><div class="np-text"><p class="np-drop">${vE(vName())} — ${vE(ME.role.toLowerCase())}. ${vE(ABOUT[1].t)}: ${vE(ABOUT[1].d.toLowerCase())}</p><p>${vE(ABOUT[3].d)} ${L('За плечами', 'So far')} ${vE(ABOUT[2].t)}. ${vE(ABOUT[6].t)}.</p></div></div><p class="np-in">${L('В номере: два запуска, частные объявления и кроссворд', 'Inside: two launches, classifieds and a crossword')}</p>`,
      `${run(2)}<h2 class="np-h2">${L('Семь фактов об одном человеке', 'Seven facts about one person')}</h2><div class="np-qa">${ABOUT.map(a => `<div><h3>${vE(a.k)}</h3><p><b>${vE(a.t)}.</b> ${vE(a.d)}</p></div>`).join('')}</div>`,
      story(P[0], 3, L('OPEN настраивает Windows под игры', 'OPEN tunes Windows for games')),
      story(P[1] || P[0], 4, L('DreamsWalker разложил тактику на 3D-карте', 'DreamsWalker maps tactics in 3D')),
      `${run(5)}<h2 class="np-h2">${L('Частные объявления', 'Classifieds')}</h2><div class="np-ads">${SERVICES.map((s, i) => `<div class="np-ad a${i}"><b>${vE(s.title)}</b><p>${vE(s.text)}</p></div>`).join('')}</div><h2 class="np-h3">${L('Расписание работ', 'Work timetable')}</h2><table class="np-tab">${STEPS.map(s => `<tr><th>${vE(s.title)}</th><td>${vE(s.text)}</td></tr>`).join('')}</table>`,
      `${run(6)}<h2 class="np-h2">${L('Кроссворд', 'Crossword')}</h2><div class="np-cw"><div class="np-grid" id="npG"></div><ol class="np-clue"><li>${L('Где живут звёзды', 'Where stars live (Russian)')}</li><li>${L('На нём пишут сайты', 'Websites are written in it (Russian)')}</li><li>${L('Чего не хватает разработчику', 'What developers lack (Russian)')}</li><li>${L('Чем ещё занят Владимир', 'What else Vladimir does (Russian)')}</li></ol></div><p class="np-ok" id="npOk" aria-live="polite">${L('1 и 4 — по горизонтали, 2 и 3 — по вертикали', '1 and 4 across, 2 and 3 down')}</p><h2 class="np-h3">${L('Письма в редакцию', 'Letters to the editor')}</h2><div class="np-mail">${vSoc('np-soc')}</div>`];
    const pg = (i, cls) => `<div class="np-page ${cls}" data-p="${i}"><div class="np-inner">${pages[i]}</div></div>`;
    return `<div class="x-np"><div class="np-book" id="npB">${pg(0, 'left')}<div class="np-leaf" data-l="0">${pg(1, 'front')}${pg(2, 'back')}</div><div class="np-leaf" data-l="1">${pg(3, 'front')}${pg(4, 'back')}</div>${pg(5, 'right')}</div>
    <nav class="np-nav"><button id="npPrev">← ${L('Назад', 'Back')}</button><span id="npN"></span><button id="npNext">${L('Листать', 'Turn')} →</button></nav></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s), leaves = [...box.querySelectorAll('.np-leaf')], book = q('#npB'), all = [...box.querySelectorAll('.np-page')]; let s = 0;
    const set = n => {
      if (c.phone()) { s = Math.max(0, Math.min(5, n)); const p = all.find(p => +p.dataset.p === s); book.scrollTo({ left: p.offsetLeft, behavior: c.still ? 'auto' : 'smooth' }); label(); return }
      const old = s; s = Math.max(0, Math.min(2, n)); leaves.forEach((l, i) => { l.classList.toggle('flip', i < s); l.style.zIndex = i < s ? 2 + i : 6 - i }); if (old !== s) { const l = leaves[Math.min(old, s)]; l.style.zIndex = 20; c.wait(() => { l.style.zIndex = leaves.indexOf(l) < s ? 2 + leaves.indexOf(l) : 6 - leaves.indexOf(l) }, 1000) } label()
    };
    const label = () => { const ph = c.phone(); q('#npN').textContent = ph ? `${s + 1} / 6` : `${s * 2 + 1}–${s * 2 + 2} / 6`; q('#npPrev').disabled = !s; q('#npNext').disabled = s === (ph ? 5 : 2); all.forEach(p => { const i = +p.dataset.p; p.inert = !ph && (i >> 1) !== s }) };
    q('#npPrev').onclick = () => set(s - 1); q('#npNext').onclick = () => set(s + 1);
    c.on(window, 'keydown', e => { if (e.target.closest?.('input')) return; if (e.key === 'ArrowRight') set(s + 1); if (e.key === 'ArrowLeft') set(s - 1) });
    c.on(book, 'scroll', () => { if (!c.phone()) return; const n = Math.round(book.scrollLeft / book.clientWidth); if (n !== s) { s = n; label() } }, { passive: true });
    let ph = c.phone(); c.on(window, 'resize', () => { if (ph !== c.phone()) { ph = c.phone(); s = 0; book.scrollLeft = 0; set(0) } });
    // кроссворд: КОСМОС и ДИЗАЙН по горизонтали, КОД и СОН по вертикали
    const M = ['космос', 'о----о', 'дизайн'], g = q('#npG'), NUM = { '0,0': '1', '0,5': '3', '2,0': '4' }, cells = [];
    M.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '-') { g.insertAdjacentHTML('beforeend', '<i></i>'); return } const l = document.createElement('label'); l.innerHTML = `<small>${y === 0 && x === 0 ? '1 2' : NUM[y + ',' + x] || ''}</small><input maxlength="1" autocomplete="off" autocapitalize="characters" aria-label="${L('Строка', 'Row')} ${y + 1}, ${L('клетка', 'cell')} ${x + 1}">`; g.appendChild(l); cells.push({ i: l.lastChild, a: ch, x, y }) }));
    let dir = [1, 0]; const at = (x, y) => cells.find(k => k.x === x && k.y === y);
    cells.forEach(k => {
      k.i.addEventListener('click', () => { if (k.y === 1) dir = [0, 1] });
      k.i.addEventListener('input', () => { k.i.value = k.i.value.slice(-1); const ok = k.i.value.toLowerCase() === k.a; k.i.classList.toggle('ok', ok); if (k.i.value) { if (k.y === 1) dir = [0, 1]; const n = at(k.x + dir[0], k.y + dir[1]); n ? n.i.focus() : dir = [1, 0] } if (cells.every(z => z.i.classList.contains('ok'))) q('#npOk').textContent = L('Разгадано! Пишите в редакцию — приз вы заслужили.', 'Solved! Write to the editor, you earned it.') });
      k.i.addEventListener('keydown', e => { const m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (m) { e.preventDefault(); dir = [Math.abs(m[0]), Math.abs(m[1])]; at(k.x + m[0], k.y + m[1])?.i.focus() } if (e.key === 'Backspace' && !k.i.value) at(k.x - dir[0], k.y - dir[1])?.i.focus() });
    });
    set(0);
  }
};

/* ========================= БРУТАЛИЗМ: раздвижные панели ========================= */
VERSIONS.brutal = {
  html() {
    const P = [
      ['who', L('КТО', 'WHO'), `<p class="br-role">${vE(ME.role)}</p><div class="br-yard" id="brY" aria-hidden="true"></div><h1 class="br-sr">${vE(vName())}</h1><div class="br-foot"><button id="brDrop">${L('Уронить', 'Drop it')}</button><p>${vE(ABOUT[1].d)} ${vE(ABOUT[3].t)}.</p></div>`],
      ['work', L('РАБОТЫ', 'WORK'), PROJECTS.map(p => `<a class="br-proj" href="${vE(p.link)}" target="_blank" rel="noopener"><b>${vE(p.title)}</b><div style="background-image:url(${p.image || ''})"></div><p>${vE(p.text)}</p></a>`).join('')],
      ['can', L('УМЕЮ', 'SKILLS'), SERVICES.map(s => `<div class="br-sk"><b data-n="${s.lvl}">${s.lvl}</b><div><h2>${vE(s.title)}</h2><p>${vE(s.text)}</p></div></div>`).join('')],
      ['how', L('КАК', 'HOW'), `<ol class="br-steps">${STEPS.map(s => `<li><h2>${vE(s.title)}</h2><p>${vE(s.text)}</p></li>`).join('')}</ol><p class="br-tools">${vE(ABOUT[4].t)}</p>`],
      ['write', L('ПИШИ', 'WRITE'), `<p class="br-big">${vE(ABOUT[6].t)}</p>${vSoc('br-soc')}`]];
    return `<div class="x-br">${P.map(([id, n, b], i) => `<section class="br-p br-${id}${i ? '' : ' open'}" data-i="${i}"><button class="br-tab" aria-expanded="${!i}"><span>${n}</span></button><div class="br-in">${b}</div></section>`).join('')}</div>`;
  },
  init(box, c) {
    const ps = [...box.querySelectorAll('.br-p')], yard = box.querySelector('#brY'), btn = box.querySelector('#brDrop'); let cur = 0;
    const open = i => { cur = i; ps.forEach((p, k) => { p.classList.toggle('open', k === i); p.firstElementChild.setAttribute('aria-expanded', k === i); p.lastElementChild.inert = k !== i }); if (i === 0) c.wait(build, 620); if (i === 2) box.querySelectorAll('[data-n]').forEach(b => { if (c.still) return; const n = +b.dataset.n; let v = 0; const f = () => { v = Math.min(n, v + 4); b.textContent = v; if (v < n) c.wait(f, 24) }; f() }) };
    ps.forEach((p, i) => p.firstElementChild.onclick = () => open(i));
    c.on(window, 'keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') open((cur + (e.key === 'ArrowRight' ? 1 : 4)) % 5) });
    // буквы имени: сначала стоят ровно, потом падают, их можно хватать и кидать
    let B = [], loose = false, W = 0, H = 0, drag = null; const COL = ['#111', '#ff3b00', '#0033ff', '#111', '#111'];
    function build() {
      if (!yard.isConnected) return; W = yard.clientWidth; H = yard.clientHeight; if (W < 120 || H < 60) return; const words = vName().toUpperCase().split(' '), max = Math.max(...words.map(w => w.length)), s = Math.min(W / max, H / words.length) * .98; yard.innerHTML = ''; B = []; loose = false; btn.textContent = L('Уронить', 'Drop it');
      words.forEach((w, r) => [...w].forEach((ch, k) => { const el = document.createElement('span'); el.textContent = ch; el.style.cssText = `width:${s}px;height:${s}px;line-height:${s}px;font-size:${s * .86}px;color:${COL[(k * 3 + r * 2) % 5]}`; yard.appendChild(el); const b = { el, r: s * .43, s, x: s * (k + .5), y: s * (r + .5), hx: s * (k + .5), hy: s * (r + .5), vx: 0, vy: 0, a: 0, va: 0 }; B.push(b);
        el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); if (!loose) fall(); const R = yard.getBoundingClientRect(); drag = { b, R, x: e.clientX - R.left, y: e.clientY - R.top } }); el.addEventListener('pointermove', e => { if (drag && drag.b === b) { drag.x = e.clientX - drag.R.left; drag.y = e.clientY - drag.R.top } });['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => drag = null)) }));
      draw();
    }
    const draw = () => B.forEach(b => b.el.style.transform = `translate(${b.x - b.s / 2}px,${b.y - b.s / 2}px) rotate(${b.a}rad)`);
    const fall = () => { loose = true; btn.textContent = L('Собрать', 'Put back'); B.forEach(b => { b.vx = (Math.random() - .5) * 7; b.vy = -Math.random() * 7; b.va = (Math.random() - .5) * .12 }) };
    btn.onclick = () => { if (!loose) fall(); else { loose = false; btn.textContent = L('Уронить', 'Drop it') } };
    c.loop((t, dt) => {
      if (cur || !B.length) return; const k = dt / 16.7;
      if (!loose) { let m = 0; B.forEach(b => { const e = 1 - Math.pow(.84, k); m += Math.abs(b.hx - b.x) + Math.abs(b.hy - b.y) + Math.abs(b.a); b.x += (b.hx - b.x) * e; b.y += (b.hy - b.y) * e; b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a)) * (1 - e) }); if (m > .5) draw(); return }
      for (let s = 0; s < 3; s++) {
        B.forEach(b => { if (drag && drag.b === b) { b.vx = (drag.x - b.x) * .3; b.vy = (drag.y - b.y) * .3 } else b.vy += .3 * k; b.x += b.vx * k / 2; b.y += b.vy * k / 2; b.a += b.va * k / 2; b.vx *= .997; if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .6 } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .6 } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * .4 } if (b.y > H - b.r) { b.y = H - b.r; b.vy = Math.abs(b.vy) < 1.4 ? 0 : -Math.abs(b.vy) * .42; b.vx *= .96; b.va = b.vx / b.r } });
        for (let i = 0; i < B.length; i++)for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = a.r + b.r - d; if (o <= 0) continue; const nx = dx / d, ny = dy / d; a.x -= nx * o / 2; a.y -= ny * o / 2; b.x += nx * o / 2; b.y += ny * o / 2; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const f = v * .68; a.vx += f * nx; a.vy += f * ny; b.vx -= f * nx; b.vy -= f * ny; const sp = (a.vx - b.vx) * ny * .004; a.va += sp; b.va -= sp } }
      } draw();
    });
    let rt; c.on(window, 'resize', () => { clearTimeout(rt); rt = setTimeout(() => c.alive && !cur && build(), 250) }); open(0); c.wait(build, 40); document.fonts?.ready.then(() => c.alive && !cur && !loose && build());
  }
};

/* ========================= HUD: полёт между планетами ========================= */
VERSIONS.hud = {
  html() {
    const st = [
      [L('Пилот', 'Pilot'), `<h1>${vE(vName())}</h1><p class="hd-lead">${vE(ME.role)}</p><dl>${ABOUT.slice(1).map(a => `<div><dt>${vE(a.k)}</dt><dd>${vE(a.t)}</dd></div>`).join('')}</dl>`],
      ...PROJECTS.map(p => [p.title, `<h2>${vE(p.title)}</h2><a class="hd-pic" href="${vE(p.link)}" target="_blank" rel="noopener" aria-label="${vE(p.title)}" style="background-image:url(${p.image || ''})"></a><p>${vE(p.text)}</p>${vLink(p, 'hd-go', L('Высадиться на сайт', 'Land on the site'))}`]),
      [L('Системы', 'Systems'), `<h2>${L('Системы корабля', 'Ship systems')}</h2>${SERVICES.map(s => `<div class="hd-sys"><div><b>${vE(s.title)}</b><em>${s.lvl}%</em></div><i><u style="width:${s.lvl}%"></u></i><p>${vE(s.text)}</p></div>`).join('')}`],
      [L('Маршрут', 'Route'), `<h2>${L('Маршрут проекта', 'Project route')}</h2><ol class="hd-route">${STEPS.map(s => `<li><b>${vE(s.title)}</b><p>${vE(s.text)}</p></li>`).join('')}</ol>`],
      [L('Связь', 'Comms'), `<h2>${L('Открыть канал', 'Open a channel')}</h2><p class="hd-lead">${vE(ABOUT[6].t)}. ${vE(ABOUT[6].d)}</p>${vSoc('hd-soc')}`]];
    return `<div class="x-hd"><canvas class="hd-cv"></canvas><svg class="hd-frame" viewBox="0 0 1440 860" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440V860H0Z M70 34 L28 96 V700 L120 768 H1320 L1412 700 V96 L1370 34 H880 L850 56 H590 L560 34Z" fill="#0a1218" fill-rule="evenodd"/><path d="M70 34 L28 96 V700 L120 768 H1320 L1412 700 V96 L1370 34 H880 L850 56 H590 L560 34Z" fill="none" stroke="#3c6472" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
    <div class="hd-read"><span id="hdSpd">0 ${L('км/с', 'km/s')}</span><span id="hdDst"></span></div>
    ${st.map(([n, b], i) => `<article class="hd-panel" data-st="${i}">${b}</article>`).join('')}
    <div class="hd-ret" aria-hidden="true"></div><nav class="hd-nav">${st.map(([n], i) => `<button data-go="${i}"><i></i>${vE(n)}</button>`).join('')}</nav></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s), pan = [...box.querySelectorAll('.hd-panel')], nav = [...box.querySelectorAll('[data-go]')], N = pan.length;
    const KIND = [{ a: [22, 60, 92], b: [214, 236, 240], s: 3, cl: 1 }, { a: [120, 126, 138], b: [222, 224, 230], s: 6 }, { a: [142, 58, 20], b: [250, 186, 96], s: 3.2, ring: 1 }, { a: [24, 92, 90], b: [176, 240, 214], s: 2.2, band: 1 }, { a: [96, 70, 40], b: [238, 214, 160], s: 2.6, band: 1 }, { a: [60, 70, 96], b: [196, 210, 240], s: 5, ring: 1 }];
    // планета считается попиксельно один раз и дальше рисуется как картинка
    const hash = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n) }, sm = v => v * v * (3 - 2 * v);
    const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sm(x - X), v = sm(y - Y), w = sm(z - Z), m = (a, b, t) => a + (b - a) * t; return m(m(m(hash(X, Y, Z), hash(X + 1, Y, Z), u), m(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), m(m(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), m(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w) };
    const tex = []; const make = i => {
      if (tex[i]) return tex[i]; const k = KIND[i % KIND.length], n = 340, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n);
      for (let y = 0; y < n; y++)for (let x = 0; x < n; x++) { const u = (x + .5) / n * 2 - 1, v = (y + .5) / n * 2 - 1, d = u * u + v * v; if (d > 1) continue; const z = Math.sqrt(1 - d), S = k.s, oy = k.band ? v * 4 : v; let f = 0, am = .5, fr = S; for (let o = 0; o < 4; o++) { f += am * noise((k.band ? u * .35 : u) * fr + i * 9, oy * fr, z * fr * (k.band ? .35 : 1) + 5); fr *= 2.1; am *= .5 } f = Math.max(0, Math.min(1, (f - .28) * 2.3)); if (k.cl) f = f > .52 ? .35 + f * .65 : f * .3; const li = Math.max(0, -u * .62 - v * .42 + z * .66), sh = .03 + Math.pow(li, .85) * 1.08, rim = Math.pow(1 - z, 3) * li * 120, e = Math.min(1, (1 - Math.sqrt(d)) * n / 2.5), p = (y * n + x) * 4; for (let q = 0; q < 3; q++)im.data[p + q] = (k.a[q] + (k.b[q] - k.a[q]) * f) * sh + rim * (q ? 1 : .6); im.data[p + 3] = 255 * e }
      g.putImageData(im, 0, 0); return tex[i] = cv
    };
    const POS = Array.from({ length: N }, (_, i) => ({ x: Math.sin(i * 2.1) * 900, y: Math.cos(i * 1.7) * 340, z: i * 2600 + 900 })), cam = { x: POS[0].x, y: POS[0].y, z: POS[0].z - 2300 }; let cur = -1, fly = null, mx = 0, my = 0, sx = 0, sy = 0, spd = 0;
    const R = 2400, stars = Array.from({ length: 760 }, () => [(Math.random() - .5) * R * 2, (Math.random() - .5) * R * 2, Math.random() * R, Math.random()]), cv = vCanvas(q('.hd-cv'), c), off = () => c.phone() ? [0, -.24] : [.2, -.04];
    const go = i => { i = (i + N) % N; if (i === cur) return; cur = i; make(i); pan.forEach(p => { p.classList.remove('on'); p.inert = true }); nav.forEach((b, k) => { b.classList.toggle('on', k === i); b.toggleAttribute('aria-current', k === i) }); const T = { x: POS[i].x, y: POS[i].y, z: POS[i].z - (KIND[i % KIND.length].ring ? 840 : 620) }, d = Math.hypot(T.x - cam.x, T.y - cam.y, T.z - cam.z); fly = { f: { ...cam }, T, t: 0, d: c.still ? 1 : Math.min(3000, 1500 + d * .13), dist: d }; nav[i].scrollIntoView({ block: 'nearest', inline: 'center' }) };
    nav.forEach((b, i) => b.onclick = () => go(i)); c.on(window, 'keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(cur + 1); if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(cur - 1) });
    let lock = 0; c.on(q('.x-hd'), 'wheel', e => { if (e.target.closest('.hd-panel')?.matches('.on') && e.target.closest('.hd-panel').scrollHeight > e.target.closest('.hd-panel').clientHeight + 4) return; e.preventDefault(); const n = performance.now(); if (n < lock || fly || Math.abs(e.deltaY) < 8) return; lock = n + 700; go(cur + Math.sign(e.deltaY)) }, { passive: false });
    const ret = q('.hd-ret'); c.on(window, 'pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; ret.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; ret.classList.toggle('on', !e.target.closest?.('a,button,.hd-panel')) });
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    c.loop((t, dt) => {
      const pz = cam.z, px = cam.x; if (fly) { fly.t += dt / fly.d; const e = ease(Math.min(1, fly.t)); ['x', 'y', 'z'].forEach(a => cam[a] = fly.f[a] + (fly.T[a] - fly.f[a]) * e); if (fly.t >= 1) { fly = null; pan[cur].classList.add('on'); pan[cur].inert = false; pan[cur].scrollTop = 0; c.wait(() => make((cur + 1) % N), 500) } } const dz = cam.z - pz; spd += (Math.hypot(dz, cam.x - px) / dt * 900 - spd) * .2;
      sx += (mx - sx) * .05; sy += (my - sy) * .05; const g = cv.g, W = cv.W, H = cv.H, F = Math.min(W, H) * .9, [ox, oy] = off(), cx = W * (.5 + ox) - sx * 50, cy = H * (.5 + oy) - sy * 40; g.fillStyle = '#01060d'; g.fillRect(0, 0, W, H);
      const nb = g.createRadialGradient(W * .8, H * .1, 0, W * .8, H * .1, W * .7); nb.addColorStop(0, 'rgba(30,86,110,.34)'); nb.addColorStop(1, 'rgba(1,6,13,0)'); g.fillStyle = nb; g.fillRect(0, 0, W, H);
      const wrap = (v, m) => ((v % m) + m) % m; g.lineCap = 'round'; for (const s of stars) { const z = wrap(s[2] - cam.z, R) + 30, x = wrap(s[0] - cam.x * .5 + R, R * 2) - R, y = wrap(s[1] - cam.y * .5 + R, R * 2) - R, X = cx + x / z * F, Y = cy + y / z * F; if (X < -60 || X > W + 60 || Y < -60 || Y > H + 60) continue; const a = Math.min(1, (R - z) / 900) * (.35 + s[3] * .65), w = Math.max(.6, 2.1 - z / 1100); if (Math.abs(dz) > 14) { const z2 = Math.max(20, z + dz * 1.6); g.strokeStyle = `rgba(190,235,245,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.lineTo(cx + x / z2 * F, cy + y / z2 * F); g.stroke() } else { g.fillStyle = `rgba(215,240,246,${a})`; g.fillRect(X, Y, w, w) } }
      const ord = POS.map((p, i) => [i, p.z - cam.z]).filter(p => p[1] > 160 && p[1] < 7800).sort((a, b) => b[1] - a[1]); for (const [i, z] of ord) { const p = POS[i], X = cx + (p.x - cam.x) / z * F, Y = cy + (p.y - cam.y) / z * F, r = 230 / z * F, al = Math.min(1, (7800 - z) / 1500), k = KIND[i % KIND.length]; if (X < -r * 2 || X > W + r * 2) continue; g.globalAlpha = al; if (r < 14) { g.fillStyle = `rgb(${k.b})`; g.beginPath(); g.arc(X, Y, Math.max(1.5, r * .8), 0, 7); g.fill(); g.globalAlpha = 1; continue } const ring = half => { if (!k.ring) return; for (let n = 0; n < 7; n++) { g.strokeStyle = `rgba(${k.b},${.12 + (n * 7 % 4) * .12})`; g.lineWidth = r * .05; g.beginPath(); g.ellipse(X, Y, r * (1.42 + n * .075), r * (.36 + n * .019), -.28, half ? 0 : Math.PI, half ? Math.PI : Math.PI * 2); g.stroke() } }; ring(0); g.drawImage(make(i), X - r, Y - r, r * 2, r * 2); ring(1); g.globalAlpha = 1 }
      if ((t / 100 | 0) !== c.tk) { c.tk = t / 100 | 0; q('#hdSpd').textContent = (fly ? Math.round(spd * 10) : 0).toLocaleString('ru-RU') + L(' км/с', ' km/s'); const T = POS[cur]; q('#hdDst').textContent = fly ? L('до цели ', 'to target ') + Math.max(0, Math.round((fly.T.z - cam.z) * (fly.T.z > fly.f.z ? 1 : -1))).toLocaleString('ru-RU') + L(' тыс. км', 'k km') : L('на орбите', 'in orbit') }
    });
    make(0); go(0);
  }
};

/* ========================= НУАР: доска детектива ========================= */
VERSIONS.noir = {
  html() {
    const P = PROJECTS, card = (id, cls, inner) => `<button class="nr-it ${cls}" data-ev="${id}">${inner}</button>`;
    return `<div class="x-nr"><div class="nr-board" id="nrB"><svg class="nr-str" id="nrS" aria-hidden="true"></svg>
      <div class="nr-it nr-main" data-pin="main"><svg viewBox="0 0 200 190" aria-hidden="true"><rect width="200" height="190" fill="#8f8f8f"/><path d="M0 0h200v190H0z" fill="none" stroke="#777"/><path d="M0 40h200M0 80h200M0 120h200" stroke="#7b7b7b"/><path d="M22 190c4-42 32-56 78-56s74 14 78 56z" fill="#1d1d1d"/><path d="M80 112h40v30l-20 18-20-18z" fill="#2a2a2a"/><ellipse cx="100" cy="88" rx="32" ry="40" fill="#333"/><path d="M42 70c18-10 98-10 116 0 4 4-6 8-14 8H56c-8 0-18-4-14-8z" fill="#141414"/><path d="M64 68c-2-32 8-46 22-44 8 2 20 2 28 0 14-2 24 12 22 44z" fill="#1a1a1a"/><path d="M64 60h72v8H64z" fill="#000"/></svg><h1>${vE(vName())}</h1><p>${vE(ME.role)}</p></div>
      ${P.map((p, i) => card('p' + i, 'nr-ph nr-p' + i, `<i style="background-image:url(${p.image || ''})"></i><b>${vE(p.title)}</b>`)).join('')}
      ${card('about', 'nr-note', `${ABOUT.slice(1, 4).map(a => vE(a.t)).join('<br>')}…`)}
      ${card('skills', 'nr-slip', `<b>${L('Улики', 'Evidence')}</b>${SERVICES.map(s => `<span>${vE(s.title)}<em>${s.lvl}%</em></span>`).join('')}`)}
      ${card('plan', 'nr-file', `<b>${L('Хронология', 'Timeline')}</b>${STEPS.map((s, i) => `<span>${i + 1}. ${vE(s.title)}</span>`).join('')}`)}
      ${card('call', 'nr-card', `<b>${L('Информатор', 'Informant')}</b><span>${vE(ME.socials[0].t)}, ${vE(ME.socials[1]?.t || '')}, ${vE(ME.socials[2]?.t || '')}</span>`)}
    </div><div class="nr-dark" id="nrD"></div>
    <div class="nr-ui"><p id="nrN"></p><button id="nrL">${L('Включить лампу', 'Turn the lamp on')}</button></div>
    <div class="nr-dos" id="nrF" role="dialog" aria-modal="true" aria-label="${L('Материалы дела', 'Case file')}"><div class="nr-paper"><button class="nr-x" aria-label="${L('Закрыть', 'Close')}">×</button><div id="nrT"></div></div></div></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s), root = q('.x-nr'), dark = q('#nrD'), dos = q('#nrF'), seen = new Set(), evs = [...box.querySelectorAll('[data-ev]')]; let lamp = false, last = null;
    const DOC = { about: () => `<h2>${L('Показания', 'Testimony')}</h2><dl>${ABOUT.map(a => `<dt>${vE(a.k)}</dt><dd>${vE(a.t)}. ${vE(a.d)}</dd>`).join('')}</dl>`, skills: () => `<h2>${L('Улики', 'Evidence')}</h2>${SERVICES.map(s => `<h3>${vE(s.title)} <em>${s.lvl}%</em></h3><p>${vE(s.text)}</p>`).join('')}`, plan: () => `<h2>${L('Хронология', 'Timeline')}</h2>${STEPS.map((s, i) => `<h3>${i + 1}. ${vE(s.title)}</h3><p>${vE(s.text)}</p>`).join('')}`, call: () => `<h2>${L('Как выйти на связь', 'How to make contact')}</h2><p>${vE(ABOUT[6].t)}. ${vE(ABOUT[6].d)}</p>${vSoc('nr-soc')}` };
    PROJECTS.forEach((p, i) => DOC['p' + i] = () => `<h2>${vE(p.title)}</h2><a class="nr-shot" href="${vE(p.link)}" target="_blank" rel="noopener"><img src="${p.image || ''}" alt="${vE(p.title)}"></a><p>${vE(p.text)}</p><p>${vE(p.cat)}, ${p.year}. ${vE(p.role)}.</p>${vLink(p, 'nr-go', L('Отправиться на место', 'Go to the scene'))}`);
    const count = () => q('#nrN').textContent = seen.size >= evs.length ? L('Дело раскрыто: он умеет делать сайты', 'Case closed: he can build websites') : L(`Изучено улик: ${seen.size} из ${evs.length}`, `Evidence examined: ${seen.size} of ${evs.length}`); count();
    const close = () => { dos.classList.remove('on'); q('#nrB').inert = false; last && last.focus({ preventScroll: true }) };
    evs.forEach(e => e.onclick = () => { last = e; seen.add(e.dataset.ev); e.classList.add('seen'); count(); q('#nrT').innerHTML = DOC[e.dataset.ev](); q('#nrT').querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard?.writeText(b.dataset.copy).catch(() => { }); showToast(L('Ник скопирован ✓', 'Copied ✓')) }); q('.nr-paper').scrollTop = 0; dos.classList.add('on'); q('#nrB').inert = true; q('.nr-x').focus({ preventScroll: true }) });
    q('.nr-x').onclick = close; dos.onclick = e => { if (e.target === dos) close() }; c.on(window, 'keydown', e => { if (e.key === 'Escape' && dos.classList.contains('on')) close() });
    const setLamp = v => { lamp = v; root.classList.toggle('lit', v); q('#nrL').textContent = v ? L('Погасить лампу', 'Turn the lamp off') : L('Включить лампу', 'Turn the lamp on') }; q('#nrL').onclick = () => setLamp(!lamp); if (c.still) setLamp(true);
    // фонарик: плавно догоняет курсор; с клавиатуры — светит на выбранную улику
    let x = innerWidth * .5, y = innerHeight * .36, tx = x, ty = y, idle = 0; const aim = e => { const p = e.touches ? e.touches[0] : e; tx = p.clientX; ty = p.clientY; idle = performance.now() }; c.on(window, 'pointermove', aim); c.on(window, 'touchstart touchmove', aim, { passive: true });
    evs.forEach(e => e.addEventListener('focus', () => { const r = e.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top + r.height / 2; idle = performance.now() }));
    c.loop((t, dt) => { if (lamp) return; if (t - idle > 4000) { tx = innerWidth * (.5 + Math.sin(t / 2600) * .32); ty = innerHeight * (.45 + Math.sin(t / 1900) * .24) } const k = 1 - Math.pow(.86, dt / 16.7); x += (tx - x) * k; y += (ty - y) * k; dark.style.transform = `translate(${x}px,${y}px)` });
    // красные нити между булавками
    const str = () => { const B = q('#nrB'), b = B.getBoundingClientRect(), S = q('#nrS'), pin = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top - b.top + 9] }, m = pin(q('[data-pin]')); S.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); const pts = evs.map(pin), line = (a, z) => `<path d="M${a[0]} ${a[1]}Q${(a[0] + z[0]) / 2} ${(a[1] + z[1]) / 2 + 22} ${z[0]} ${z[1]}"/>`; S.innerHTML = pts.map(p => line(m, p)).join('') + line(pts[0], pts[1]) }; str(); c.wait(str, 400); c.wait(str, 1800); c.on(window, 'resize', str);
  }
};
