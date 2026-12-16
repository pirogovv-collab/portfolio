/* =========================================================================
   ВЕРСИИ САЙТА ИЗ ПАСХАЛОК
   Каждая версия — отдельный сайт со своей механикой, а не перекраска:
   hacker — экран из живых символов · arcade — платформер · disco — пульт диджея
   Остальные четыре — в versions2.js. Данные берутся из ME, PROJECTS, SERVICES, STEPS, ABOUT (index.html).

   Версия = { html(), init(box, c) }. Через c вешаются события, таймеры и анимации:
   при выходе из версии всё это снимается само.
   ========================================================================= */
const VERSIONS = {};
// перевод данных на английский по словарю EN из index.html
const vT = t => {
  t = String(t); if (document.documentElement.lang !== 'en') return t;
  if (EN[t] != null) return EN[t];
  for (const [re, to] of EN_RULES) if (re.test(t)) return t.replace(re, to);
  const k = Object.keys(EN).find(k => k.toLowerCase() === t); return k ? EN[k].toLowerCase() : t;
};
const vE = t => vT(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vName = () => L(ME.name, ME.nameEn || ME.name);
const vNum = n => String(n).padStart(2, '0');
const vSoc = cls => ME.socials.map(s => s.u
  ? `<a class="${cls}" href="${vE(s.u)}" target="_blank" rel="noopener"><b>${vE(s.t)}</b><span>${vE(s.u.replace(/^https?:\/\//, ''))}</span></a>`
  : `<button class="${cls}" data-copy="${vE(s.copy)}"><b>${vE(s.t)}</b><span>${vE(s.copy)}</span></button>`).join('');
const vLink = (p, cls, label) => `<a class="${cls}" href="${vE(p.link)}" target="_blank" rel="noopener">${label}</a>`;

/* Запуск версии: возвращает функцию остановки */
function mountVersion(id, box) {
  const v = VERSIONS[id], ac = new AbortController(), timers = [];
  let alive = true;
  if (!document.getElementById('vFonts')) {
    const l = document.createElement('link'); l.id = 'vFonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Dela+Gothic+One&family=PT+Mono&family=Playfair+Display:ital,wght@0,500;0,900;1,500&display=swap';
    document.head.appendChild(l);
  }
  const c = {
    still: matchMedia('(prefers-reduced-motion:reduce)').matches,
    get alive() { return alive },
    phone: () => innerWidth <= 760,
    on: (el, ev, fn, o = {}) => ev.split(' ').forEach(e => el.addEventListener(e, fn, { ...o, signal: ac.signal })),
    wait: (fn, ms) => timers.push(setTimeout(() => alive && fn(), ms)),
    every: (fn, ms) => timers.push(setInterval(() => alive && fn(), ms)),
    loop: fn => { let last = 0; const f = t => { if (!alive) return; const dt = last ? Math.min(50, t - last) : 16; last = t; fn(t, dt); requestAnimationFrame(f) }; requestAnimationFrame(f) },
    end: fn => ac.signal.addEventListener('abort', fn),
  };
  box.innerHTML = v.html();
  box.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    navigator.clipboard?.writeText(b.dataset.copy).catch(() => { }); showToast(L('Ник скопирован ✓', 'Copied ✓'));
  }));
  v.init(box, c);
  return () => { alive = false; ac.abort(); timers.forEach(t => { clearTimeout(t); clearInterval(t) }) };
}
// холст на весь элемент с учётом плотности экрана
function vCanvas(cv, c, after) {
  const g = cv.getContext('2d'), o = { g, W: 0, H: 0 };
  const fit = () => { const d = Math.min(1.5, devicePixelRatio || 1); o.W = cv.clientWidth; o.H = cv.clientHeight; cv.width = o.W * d; cv.height = o.H * d; g.setTransform(d, 0, 0, d, 0, 0); after && after(o) };
  fit(); c.on(window, 'resize', fit); return o;
}

/* ========================= ХАКЕР: экран из живых символов =========================
   Весь экран — сетка символов. У каждой сцены своя «карта яркости» (имя, скриншот, отпечаток…),
   при переходе символы рассыпаются и складываются в следующую картинку. */
VERSIONS.hacker = {
  html() {
    const sc = [
      ['start', `<p class="hk-role">${vE(ME.role)}</p><p>${matchMedia('(pointer:coarse),(max-width:760px)').matches ? L('Касайся экрана. Дальше — свайп или команды внизу.', 'Touch the screen. Next: swipe or the commands below.') : L('Води мышкой, кликай по экрану. Дальше — колесо, стрелки или команды внизу.', 'Move the mouse, click the screen. Next: wheel, arrows or the commands below.')}</p>`],
      ...PROJECTS.map(p => [p.title.toLowerCase(), `<h2>${vE(p.title)}</h2><p>${vE(p.text)}</p><p class="hk-dim">${vE(p.cat)} / ${p.year}</p>${vLink(p, 'hk-go', L('Открыть сайт', 'Open site'))}<p class="hk-dim hk-tip">${L('наведи на картинку — она расшифруется', 'hover the picture to decrypt it')}</p>`]),
      ['id', `<h2>${L('Личность установлена', 'Identity confirmed')}</h2><dl>${ABOUT.map(a => `<div><dt>${vE(a.k)}</dt><dd>${vE(a.t)}</dd></div>`).join('')}</dl>`],
      ['skills', `<h2>${L('Уровень доступа', 'Access level')}</h2>${SERVICES.map(s => `<div class="hk-sk"><b>${vE(s.title)} ${s.lvl}%</b><p>${vE(s.text)}</p></div>`).join('')}`],
      ['plan', `<h2>${L('План операции', 'Operation plan')}</h2><ol>${STEPS.map(s => `<li><b>${vE(s.title)}</b><p>${vE(s.text)}</p></li>`).join('')}</ol>`],
      ['contact', `<h2>${L('Канал открыт', 'Channel open')}</h2><p>${vE(ABOUT[6].t)}. ${vE(ABOUT[6].d)}</p>${vSoc('hk-soc')}`]];
    return `<div class="x-hk"><canvas class="hk-cv"></canvas><h1 class="v-sr">${vE(vName())}</h1>
    ${sc.map(([n, b], i) => `<article class="hk-sc s-${n}" data-s="${i}">${b}</article>`).join('')}
    <div class="hk-bot"><div class="hk-log" id="hkLog" aria-live="polite"></div><nav>${sc.map(([n], i) => `<button data-go="${i}">${vE(n)}</button>`).join('')}</nav>
    <label class="hk-in"><span>root@pirogov:~$</span><input id="hkIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L('Команда', 'Command')}" placeholder="help"></label></div></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s), root = q('.x-hk'), arts = [...box.querySelectorAll('.hk-sc')], nav = [...box.querySelectorAll('[data-go]')], inp = q('#hkIn'), log = q('#hkLog'), N = arts.length, P = PROJECTS.length;
    // набор картинок-символов: 3 оттенка × 10 уровней яркости
    const CH = ' .:-=+*#%@01ВЛАДИМРПОГ<>/{}[];$&?x', RAMP = 10, TINT = [[104, 255, 148], [236, 255, 240], [255, 176, 72]];
    let cw = 9, ch = 15, cols = 0, rows = 0, dpr = 1, atlas, tgt, cur, seed, tone, cv = q('.hk-cv'), g = cv.getContext('2d', { alpha: false }), W = 0, H = 0, s = -1, region = null, waves = [], mx = -999, my = -999, rain = 0, glitch = 0, since = 0;
    const imgs = PROJECTS.map(p => { const i = new Image(); i.src = p.image || ''; i.onload = () => c.alive && build(); return i });
    const mkAtlas = () => { atlas = document.createElement('canvas'); atlas.width = Math.ceil(cw * dpr) * CH.length; atlas.height = Math.ceil(ch * dpr) * 30; const a = atlas.getContext('2d'); a.textBaseline = 'middle'; a.textAlign = 'center'; a.font = `700 ${ch * .86 * dpr}px 'JetBrains Mono',monospace`; const w = Math.ceil(cw * dpr), h = Math.ceil(ch * dpr); for (let t = 0; t < 3; t++)for (let l = 0; l < 10; l++) { const k = .16 + l / 9 * .84; a.fillStyle = `rgb(${TINT[t].map(v => v * k | 0)})`;[...CH].forEach((x, i) => a.fillText(x, (i + .5) * w, (t * 10 + l + .5) * h)) } };
    const size = () => { W = root.clientWidth; H = root.clientHeight; dpr = Math.min(1.5, devicePixelRatio || 1); const ph = c.phone(); cw = ph ? 5 : W > 1800 ? 9 : 7; ch = ph ? 8 : W > 1800 ? 15 : 12; cols = Math.ceil(W / cw); rows = Math.ceil(H / ch); cv.width = W * dpr; cv.height = H * dpr; const n = cols * rows; tgt = new Float32Array(n); cur = new Float32Array(n); tone = new Uint8Array(n); seed = Uint8Array.from({ length: n }, () => Math.random() * 255); mkAtlas(); build() };
    // надпись → карта яркости
    const pic = fn => { const k = document.createElement('canvas'); k.width = cols; k.height = rows; const x = k.getContext('2d', { willReadFrequently: true }); fn(x); return x.getImageData(0, 0, cols, rows).data };
    const words = (x, lines, x0, x1, y0, y1) => { const a = cw / ch, wc = x1 - x0; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = "100px 'Dela Gothic One','Inter Tight',sans-serif"; const mw = Math.max(...lines.map(l => x.measureText(l).width)), hh = (y1 - y0) / lines.length, f = Math.min(wc / mw, hh / a / 88), fy = Math.min(hh / 100, f * a * 2.1); lines.forEach((l, i) => { x.save(); x.translate((x0 + x1) / 2, y0 + hh * (i + .5) + 36 * fy); x.scale(f, fy); x.fillText(l, 0, 0); x.restore() }) };
    const build = () => {
      if (!tgt || s < 0) return; tgt.fill(0); tone.fill(0); region = null; const ph = c.phone(), x0 = ph ? 1 : Math.round(cols * .44), x1 = cols - (ph ? 1 : 4), y0 = ph ? 3 : 4, y1 = ph ? Math.round(rows * .36) : rows - Math.round(150 / ch), fill = d => { for (let i = 0; i < tgt.length; i++)tgt[i] = d[i * 4] / 255 };
      if (s === 0) { fill(pic(x => words(x, vName().toUpperCase().split(' '), ph ? 1 : cols * .05, cols * (ph ? .99 : .95), ph ? rows * .12 : rows * .06, ph ? rows * .46 : rows * .66))) }
      else if (s <= P) {
        const im = imgs[s - 1]; if (!im.naturalWidth) return; const pw = (x1 - x0) * cw, r = im.naturalWidth / im.naturalHeight, w = x1 - x0, h = Math.min(y1 - y0, Math.round(pw / r / ch)), yy = ph ? y0 : Math.round((y1 - h) / 2) + 1; region = { x: x0 * cw, y: yy * ch, w: w * cw, h: h * ch, im }; const sh = h * ch / (w * cw) * im.naturalWidth;
        const d = pic(x => x.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, sh), x0, yy, w, h)), v = []; for (let y = yy; y < yy + h; y++)for (let x = x0; x < x1; x++)v.push(Math.max(d[(y * cols + x) * 4], d[(y * cols + x) * 4 + 1])); v.sort((a, b) => a - b); const lo = v[v.length * .3 | 0], hi = Math.max(lo + 24, v[v.length * .985 | 0]);
        for (let y = yy; y < yy + h; y++)for (let x = x0; x < x1; x++) { const i = y * cols + x, l = Math.max(d[i * 4], d[i * 4 + 1]); tgt[i] = .13 + .87 * Math.pow(Math.max(0, Math.min(1, (l - lo) / (hi - lo))), .7); if (d[i * 4] > d[i * 4 + 2] * 1.7 && d[i * 4] > 60) tone[i] = 2 }
      } else {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.min((x1 - x0) * cw, (y1 - y0) * ch) / 2;
        if (s === P + 1) for (let y = y0; y < y1; y++)for (let x = x0; x < x1; x++) { const u = (x - cx) * cw / R, v = (y - cy) * ch / R, e = (u / .74) ** 2 + v * v; if (e > 1) continue; const w = Math.sin(u * 4 + v * 2) * .09 + Math.sin(v * 5 - u * 3) * .07, d = v > .12 ? Math.hypot(u * (1 - v * .35), (v - .1) * .42) : Math.hypot(u, (v - .1) * 1.02), z = Math.sin((d + w) * R / (ph ? 3.4 : 6.6)); tgt[y * cols + x] = z > -.1 ? (.45 + z * .5) * Math.min(1, (1 - e) * 7) : 0 }
        if (s === P + 2) fill(pic(x => words(x, SERVICES.map(k => String(k.lvl)), x0, x1, y0, y1)));
        if (s === P + 4) fill(pic(x => words(x, ['@'], x0, x1, y0, y1)));
      }
    };
    // сцены, которые движутся сами
    const tunnel = (x, y, t) => { const ph = c.phone(), u = (x - cols * (ph ? .5 : .72)) * cw, v = (y - rows * (ph ? .19 : .44)) * ch, m = Math.max(Math.abs(u) * .72, Math.abs(v)) + 3; if (!ph && x < cols * .43 || ph && y > rows * .37) return 0; const z = Math.log(m) * 2.6 - t * .0011, f = z - Math.floor(z), e = Math.abs(Math.abs(u) * .72 - Math.abs(v)) < 7 ? .9 : 0; return Math.min(1, m / 120) * (ph ? 1 : Math.min(1, (x / cols - .43) * 9)) * Math.max(f < .2 ? 1 - f * 2 : .07, e) };
    const go = (i, quiet) => { i = (i + N) % N; if (i === s) return; s = i; since = 0; build(); arts.forEach((a, k) => { a.classList.toggle('on', k === i); a.inert = k !== i }); nav.forEach((b, k) => b.classList.toggle('on', k === i)); const b = nav[i]; b.parentNode.scrollTo({ left: b.offsetLeft - 90, behavior: 'smooth' }); waves.push({ x: W * .5, y: H * .5, t: 0 }); if (!quiet && document.activeElement !== inp) { const cmd = 'cat ' + b.textContent;[...cmd].forEach((_, n) => c.wait(() => inp.placeholder = cmd.slice(0, n + 1), n * 34)) } };
    nav.forEach((b, i) => b.onclick = () => go(i));
    const say = (t, k = '') => { const d = document.createElement('div'); d.className = k; d.innerHTML = t; log.appendChild(d); while (log.children.length > 5) log.firstChild.remove(); clearTimeout(say.t); say.t = setTimeout(() => c.alive && (log.innerHTML = ''), 9000) };
    const names = nav.map(b => b.textContent), RUN = {
      help: () => say(names.concat(['hack', 'matrix', 'coffee', 'exit']).map(n => `<button data-cmd="${n}">${n}</button>`).join(' ')),
      hack: () => { glitch = 1; for (let i = 0; i < 6; i++)c.wait(() => waves.push({ x: Math.random() * W, y: Math.random() * H, t: 0 }), i * 160); ['firewall… ok', 'proxy… ok', 'mainframe… ok'].forEach((x, i) => c.wait(() => say(x), i * 450)); c.wait(() => say(L('ДОСТУП ПОЛУЧЕН. Шутка, это просто портфолио', 'ACCESS GRANTED. Just kidding, it’s a portfolio'), 'hot'), 1500) },
      matrix: () => { rain = 1; say(L('проснись…', 'wake up…'), 'hot'); c.wait(() => rain = 0, 8000) }, coffee: () => say(L('☕ готово, продуктивность +42%', '☕ done, productivity +42%'), 'hot'), sudo: () => say(L('ты и так root', 'you are already root')), whoami: () => say(vE(vName())), clear: () => log.innerHTML = '', exit: () => switchSkin('classic'),
      about: () => go(P + 1), projects: () => go(1), work: () => go(1), ls: () => say(names.join('  ')), process: () => go(P + 3), open: a => { const p = PROJECTS[(parseInt(a) || (s >= 1 && s <= P ? s : 1)) - 1]; p ? open(p.link, '_blank', 'noopener') : say(L('нет такого проекта', 'no such project'), 'err') }
    };
    const run = raw => { let [a, b] = raw.trim().toLowerCase().split(/\s+/); if (!a) return; if ((a === 'cat' || a === 'cd') && b) a = b; const i = names.indexOf(a); if (Object.hasOwn(RUN, a) && !(a === 'open' && !b)) RUN[a](b); else if (i >= 0) go(i, true); else if (a === 'open') go(1, true); else say(L('не знаю такой команды, попробуй help', 'unknown command, try help'), 'err') };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { run(inp.value); inp.value = '' } });
    log.addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) run(b.dataset.cmd) });
    c.on(window, 'keydown', e => { if (e.target.closest?.('input')) return; if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); go(s + 1) } if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(s - 1) } });
    let lock = 0; c.on(root, 'wheel', e => { const a = e.target.closest('.hk-sc'); if (a && a.scrollHeight > a.clientHeight + 4) return; e.preventDefault(); const n = performance.now(); if (n < lock || Math.abs(e.deltaY) < 8) return; lock = n + 800; go(s + Math.sign(e.deltaY)) }, { passive: false });
    c.on(window, 'pointermove', e => { mx = e.clientX; my = e.clientY }); c.on(cv, 'pointerdown', e => { mx = e.clientX; my = e.clientY; waves.push({ x: mx, y: my, t: 0 }) });
    let tx = null; c.on(root, 'touchstart', e => { tx = e.target.closest('.hk-bot') ? null : [e.touches[0].clientX, e.touches[0].clientY] }, { passive: true }); c.on(root, 'touchend', e => { if (!tx) return; const x = e.changedTouches[0].clientX - tx[0], y = e.changedTouches[0].clientY - tx[1]; if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.4) go(s - Math.sign(x)); tx = null });
    let acc = 0; c.loop((t, dt) => {
      acc += dt; since += dt; if (acc < 30) return; const k = acc; acc = 0; waves.forEach(w => w.t += k); waves = waves.filter(w => w.t < 1700); if (glitch > 0) glitch -= k / 1500;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#030806'; g.fillRect(0, 0, cv.width, cv.height); const aw = Math.ceil(cw * dpr), ah = Math.ceil(ch * dpr), ph = c.phone(), tun = s === P + 3, img = s >= 1 && s <= P, fp = s === P + 1, scan = (t / 2600 % 1.25) * rows, f = 1 - Math.pow(.8, k / 16.7), still = c.still;
      for (let y = 0; y < rows; y++) {
        const gl = glitch > 0 && Math.sin(y * 12.9 + (t / 70 | 0) * 7.1) > .72 ? (Math.sin(y * 3 + t) * 14 | 0) : 0;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x; let sx = x, sy = y, add = 0; const X = (x + .5) * cw, Y = (y + .5) * ch;
          for (const w of waves) { const dx = X - w.x, dy = Y - w.y, d = Math.sqrt(dx * dx + dy * dy), e = d - w.t * .75; if (e > -70 && e < 12) { const a = (1 - w.t / 1700) * (1 - Math.abs(e + 29) / 41); sx -= dx / (d + 1) * a * 5 | 0; sy -= dy / (d + 1) * a * 3 | 0; add += a * .22 } }
          sx += gl; const j = sx < 0 || sy < 0 || sx >= cols || sy >= rows ? -1 : sy * cols + sx; let v = j < 0 ? 0 : tun ? tunnel(sx, sy, still ? 0 : t) : tgt[j]; const sd = seed[i];
          const md = (X - mx) ** 2 + (Y - my) ** 2; if (md < 12000 && !img) add += (1 - md / 12000) * .28;
          if (fp && v && Math.abs(y - scan) < 1.5) v = 1; if (!v && !still) { const n = Math.sin(x * .11 + t * .0004) + Math.sin(y * .19 - t * .0003 + x * .03) + Math.sin((x + y) * .07 + t * .0002); if (n > 1.35) add += (n - 1.35) * (s === 0 ? .2 : ph || x > cols * .46 ? .13 : 0) }
          if (rain) { const sp = 4 + (sd0(x) % 7), hd = (t * .001 * sp * 3 + sd0(x) * 3) % (rows * 1.6), q2 = hd - y; v = q2 >= 0 && q2 < 18 ? 1 - q2 / 18 : v * .15 }
          const old = cur[i]; cur[i] += (v - old) * f * (.35 + (sd & 63) / 64); let b = cur[i] + add; if (b < .06) continue; const mov = Math.abs(v - old) > .12 || add > .12; let gi; if (img && !mov) gi = Math.min(9, 1 + b * 8.6 | 0); else gi = mov || rain ? RAMP + (Math.random() * (CH.length - RAMP) | 0) : RAMP + ((sd + (t / (700 + sd * 14) | 0) * 7) % (CH.length - RAMP)); b = Math.min(1, b); const tn = add > .16 || fp && Math.abs(y - scan) < 1.5 ? 1 : j < 0 ? 0 : tone[j];
          g.drawImage(atlas, gi * aw, (tn * 10 + (b * 9.99 | 0)) * ah, aw, ah, x * cw * dpr | 0, y * ch * dpr | 0, aw, ah);
        }
      }
      // линза: под курсором символы превращаются в настоящий скриншот
      if (region && since > 700) { let lx = mx, ly = my; const R = region, ins = lx > R.x - 60 && lx < R.x + R.w + 60 && ly > R.y - 60 && ly < R.y + R.h + 60; if (!ins || ph) { lx = R.x + R.w * (.5 + Math.sin(t / 1900) * .34); ly = R.y + R.h * (.5 + Math.sin(t / 1300) * .28) } const r = ph ? 58 : 125; g.save(); g.scale(dpr, dpr); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); g.beginPath(); g.arc(lx, ly, r, 0, 7); g.clip(); const sw = R.im.naturalWidth; g.fillStyle = '#000'; g.fillRect(R.x, R.y, R.w, R.h); g.drawImage(R.im, 0, 0, sw, Math.min(R.im.naturalHeight, R.h / R.w * sw), R.x, R.y, R.w, R.h); g.lineWidth = 3; g.strokeStyle = '#68ff94'; g.beginPath(); g.arc(lx, ly, r - 1.5, 0, 7); g.stroke(); g.restore() }
    });
    function sd0(x) { return seed[x] }
    size(); let rt; c.on(window, 'resize', () => { clearTimeout(rt); rt = setTimeout(() => c.alive && size(), 180) }); go(0, true);
    document.fonts && Promise.all([document.fonts.load("40px 'Dela Gothic One'", 'ВП@9'), document.fonts.load("700 14px 'JetBrains Mono'", 'ВП@9')]).then(() => { if (c.alive) { mkAtlas(); build() } }).catch(() => { }); c.wait(() => { mkAtlas(); build() }, 1500);
  }
};

/* ========================= АРКАДА: платформер ========================= */
const AR = { start: 0, about: 980, works: 2640, skills: 4080, steps: 5080, end: 6560, len: 7300 };
VERSIONS.arcade = {
  html() {
    const at = (x, y, w, cls, inner, tag = 'div', attr = '') => `<${tag} class="${cls}" style="left:${x}px;bottom:${y}px;width:${w}px" ${attr}>${inner}</${tag}>`;
    const zones = [['start', L('СТАРТ', 'START')], ['about', L('ОБО МНЕ', 'ABOUT')], ['works', L('РАБОТЫ', 'WORKS')], ['skills', L('НАВЫКИ', 'SKILLS')], ['steps', L('ЭТАПЫ', 'STAGES')], ['end', L('ФИНИШ', 'FINISH')]];
    return `<div class="x-ar"><canvas class="ar-bg"></canvas><div class="ar-world" id="arWorld">
      ${at(70, 190, 620, 'ar-title', `<h1>${vE(vName()).replace(' ', '<br>')}</h1><p>${vE(ME.role)}</p>`)}
      ${at(90, 108, 560, 'ar-hint', matchMedia('(pointer:coarse),(max-width:760px)').matches ? L('◀ ▶ бежать · ▲ прыгать', '◀ ▶ run · ▲ jump') : L('← → бежать · пробел прыгать', '← → run · space jump'))}
      ${at(AR.about - 60, 392, 1420, 'ar-sign', L('ОБО МНЕ — бей кубы головой', 'ABOUT — hit the cubes with your head'))}
      ${ABOUT.map((a, i) => at(AR.about + i * 205, 128, 56, 'ar-cube', '✦', 'button', `data-cube="${i}" aria-label="${vE(a.k)}"`) + at(AR.about + i * 205 - 66, 200, 188, 'ar-fact', `<small>${vE(a.k)}</small><b>${vE(a.t)}</b>`, 'div', `data-fact="${i}"`)).join('')}
      ${PROJECTS.map((p, i) => at(AR.works + i * 680, 0, 560, 'ar-cab', `<div class="ar-mar">${vE(p.title)}</div><div class="ar-scr" style="background-image:url(${p.image || ''})"></div><div class="ar-panel"><p>${vE(p.text)}</p><span>${matchMedia('(pointer:coarse),(max-width:760px)').matches ? L('Нажми, чтобы играть', 'Tap to play') : L('ENTER или клик — играть', 'ENTER or click — play')}</span></div>`, 'a', `href="${vE(p.link)}" target="_blank" rel="noopener" data-cab="${i}"`)).join('')}
      ${at(AR.skills, 440, 800, 'ar-sign', L('НАВЫКИ', 'SKILLS'))}
      ${SERVICES.map((s, i) => at(AR.skills + i * 280, 0, 220, 'ar-tower', `<b>${s.lvl}</b><div class="ar-wins">${Array.from({ length: 40 }, (_, k) => `<i class="${k >= 40 - s.lvl * .4 ? 'on' : ''}"></i>`).join('')}</div><p>${vE(s.title)}</p>`)).join('')}
      ${STEPS.map((s, i) => at(AR.steps + i * 290, 0, 290, 'ar-stair s' + i, `<b>${i + 1}. ${vE(s.title)}</b><p>${vE(s.text)}</p>`)).join('')}
      ${at(AR.end, 60, 620, 'ar-fin', `<b>${L('УРОВЕНЬ ПРОЙДЕН', 'LEVEL CLEAR')}</b><p id="arRes">${L('Следующий уровень — твой проект', 'Next level — your project')}</p>${vSoc('ar-btn')}`)}
    </div><canvas class="ar-fg"></canvas>
    <div class="ar-top"><span>✦ <b id="arC">0</b></span><nav>${zones.map(([k, n]) => `<button data-z="${k}">${n}</button>`).join('')}</nav><span id="arT">0:00</span></div>
    <div class="ar-pad"><button data-k="L" aria-label="${L('Влево', 'Left')}">◀</button><button data-k="R" aria-label="${L('Вправо', 'Right')}">▶</button><button data-k="J" aria-label="${L('Прыжок', 'Jump')}">▲</button></div></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s), world = q('#arWorld'), K = {};
    const STAIR = [80, 135, 190, 245], cubes = ABOUT.map((a, i) => ({ x: AR.about + i * 205, y: 128, w: 56, h: 56, i })), solids = [...cubes, ...STEPS.map((s, i) => ({ x: AR.steps + i * 290, y: 0, w: 290, h: STAIR[i] || 245 }))];
    box.querySelectorAll('.ar-stair').forEach((e, i) => e.style.height = (STAIR[i] || 245) + 'px');
    const gems = []; for (let i = 0; i < 5; i++)gems.push([420 + i * 60, 40 + Math.sin(i / 4 * Math.PI) * 70]); cubes.forEach((b, i) => i < 6 && gems.push([b.x + 130, 60])); for (let i = 0; i < 2; i++)gems.push([AR.skills + 250 + i * 280, 50], [AR.skills + 250 + i * 280, 100]);
    STAIR.forEach((h, i) => gems.push([AR.steps + i * 290 + 145, h + 46])); for (let i = 0; i < 5; i++)gems.push([AR.steps + 1230 + i * 40, 250 - i * 38]);
    const G = gems.map(([x, y]) => ({ x, y })), bugs = [[820, 90], [1900, 160], [2500, 80], [3950, 100], [4600, 200]].map(([x, r]) => ({ x, x0: x, r, v: 1.1, dead: 0 }));
    const P = { x: 120, y: 0, vx: 0, vy: 0, w: 34, h: 50, face: 1, air: false, hurt: 0 }; let cam = 0, S = 1, coins = 0, t0 = 0, done = false, parts = [], near = null, jumpBuf = 0, auto = null;
    const bg = vCanvas(q('.ar-bg'), c, o => { S = Math.min(o.H / 600, o.W / 440); S = Math.max(.7, S) }), fg = vCanvas(q('.ar-fg'), c);
    const groundPx = () => c.phone() ? 170 : 96;
    const fact = i => { const f = q(`[data-fact="${i}"]`), b = q(`[data-cube="${i}"]`); if (f.classList.contains('on')) return; f.classList.add('on'); b.classList.add('hit'); coins += 5; spark(cubes[i].x + 28, 200, '#ffe600'); score() };
    const score = () => q('#arC').textContent = coins, spark = (x, y, col) => { for (let i = 0; i < 12; i++)parts.push({ x, y, vx: (Math.random() - .5) * 8, vy: 2 + Math.random() * 6, l: 1, col }) };
    box.querySelectorAll('[data-cube]').forEach(b => b.onclick = () => fact(+b.dataset.cube));
    const ZX = { start: 120, about: AR.about - 70, works: AR.works + 40, skills: AR.skills - 40, steps: AR.steps - 80, end: AR.end + 40 };
    box.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { P.x = ZX[b.dataset.z]; P.y = 0; P.vx = P.vy = 0; cam = Math.max(0, P.x - bg.W / S * .35); b.blur() });
    const map = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'J', ' ': 'J', a: 'L', d: 'R', w: 'J', ф: 'L', в: 'R', ц: 'J' };
    const press = k => { if (!t0) t0 = performance.now(); if (k === 'J' && !K.J) jumpBuf = 8; K[k] = 1 };
    c.on(window, 'keydown', e => { if (e.target.closest?.('input,textarea') || e.ctrlKey || e.metaKey) return; const k = map[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { press(k); if (e.key !== 'a' && !(e.key === ' ' && e.target.closest?.('button'))) e.preventDefault() } else if (e.key === 'Enter' && near !== null && !e.target.closest?.('a,button')) open(PROJECTS[near].link, '_blank', 'noopener') });
    c.on(window, 'keyup', e => { const k = map[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) K[k] = 0 }); c.on(window, 'blur', () => { K.L = K.R = K.J = 0 });
    box.querySelectorAll('[data-k]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(b.dataset.k) });['pointerup', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => K[b.dataset.k] = 0)); b.addEventListener('contextmenu', e => e.preventDefault()) });
    c.on(q('.x-ar'), 'wheel', e => { e.preventDefault(); if (!t0) t0 = performance.now(); P.vx = Math.max(-11, Math.min(11, P.vx + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * .05)) }, { passive: false });
    // персонаж — маленький робот-астронавт
    const BOT = ['..wwwwww..', '.wwwwwwww.', '.wccccccw.', '.wcckccKw.', '.wccccccw.', '.wwwwwwww.', 'm.wwwwww.m', 'mmwwyywwmm', '..wwwwww..', '..wwwwww..'], COL = { w: '#f4f0ff', c: '#1b0b45', k: '#00f0ff', K: '#00f0ff', m: '#ff2bd6', y: '#ffe600' };
    const bot = (g, x, y, face, step, air) => { const s = 4; g.save(); g.translate(x, y); if (face < 0) g.scale(-1, 1); BOT.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = COL[ch]; g.fillRect((i - 5) * s, (j - 12.5) * s, s, s) } })); g.fillStyle = '#ff2bd6'; const a = air ? 1 : step; g.fillRect(-3 * s, -2.5 * s, 2 * s, (a ? 1.5 : 2.5) * s); g.fillRect(s, -2.5 * s, 2 * s, (a ? 2.5 : 1.5) * s); if (air) { g.fillStyle = '#ffe600'; g.fillRect(-2 * s, 0, 4 * s, s * (1 + Math.random() * 2)) } g.restore() };
    const bug = (g, x, y, t, dead) => { g.fillStyle = dead ? '#7a6ab8' : '#ff5d4d'; const h = dead ? 6 : 20; g.fillRect(x - 16, y - h, 32, h); if (!dead) { g.fillRect(x - 10, y - 26, 20, 6); g.fillStyle = '#fff'; g.fillRect(x - 10, y - 18, 6, 6); g.fillRect(x + 4, y - 18, 6, 6); g.fillStyle = '#ff5d4d'; const k = t / 90 & 1; for (let i = -1; i < 2; i++)g.fillRect(x + i * 12 - 2 + (k ? 2 : -2), y, 4, 4) } };
    // город на фоне: три слоя домов
    const sky = [0, 1, 2].map(l => { let x = 0; const r = []; while (x < 3600) { const w = 50 + ((x * 7 + l * 31) % 70), h = (60 + ((x * 13 + l * 57) % 130)) * (1 + l * .12); r.push([x, w, h]); x += w + (l === 2 ? 34 : 4) } r.len = x; return r }), stars = Array.from({ length: 70 }, () => [Math.random(), Math.random() * .6, Math.random()]);
    const drawBg = t => {
      const g = bg.g, W = bg.W, H = bg.H, gy = H - groundPx(); g.fillStyle = '#0d0221'; g.fillRect(0, 0, W, H);
      const gl = g.createLinearGradient(0, gy * .3, 0, gy); gl.addColorStop(0, 'rgba(60,10,110,0)'); gl.addColorStop(1, 'rgba(255,43,214,.34)'); g.fillStyle = gl; g.fillRect(0, 0, W, gy);
      stars.forEach(([x, y, p]) => { g.fillStyle = `rgba(255,255,255,${.35 + .4 * Math.abs(Math.sin(t / 900 + p * 9))})`; g.fillRect(x * W | 0, y * gy | 0, 2, 2) });
      const R = Math.min(W, gy) * .24, sx = W * .72 - cam * .03, sy = gy - R * 1.45; for (let i = 0; i < 28; i++) { const y0 = -1 + i / 14, hh = R / 14 + 1 - (i > 12 ? (i % 3 === 0) * (i - 8) * .6 + 1 : 0); if (hh < 1) continue; const ww = Math.sqrt(Math.max(0, 1 - y0 * y0)) * R; g.fillStyle = `rgb(255,${220 - i * 6.5 | 0},${70 + i * 5})`; g.fillRect(sx - ww, sy + y0 * R, ww * 2, hh) }
      ['#1d0a45', '#16063a', '#0f0330'].forEach((col, l) => { const k = .08 + l * .1, arr = sky[l], off = (cam * S * k) % arr.len; g.fillStyle = col; for (let m = 0; m < 2; m++)arr.forEach(([x, w, h]) => { const X = x - off + m * arr.len; if (X > W || X + w < 0) return; g.fillStyle = col; g.fillRect(X, gy - h, w, h); g.fillStyle = l === 2 ? 'rgba(0,240,255,.35)' : 'rgba(255,230,0,.16)'; for (let a = 8; a < w - 8; a += 12)for (let b = 10; b < h - 8; b += 16)if ((a * 3 + b * 5 + x) % 7 < 2) g.fillRect(X + a, gy - h + b, 4, 5) }) });
      g.fillStyle = '#170540'; g.fillRect(0, gy, W, H - gy); g.fillStyle = '#00f0ff'; g.fillRect(0, gy, W, 4); g.strokeStyle = 'rgba(0,240,255,.22)'; g.lineWidth = 2; g.beginPath(); for (let X = -((cam * S) % 64); X < W; X += 64) { g.moveTo(X, gy + 4); g.lineTo(X, H) } for (let y = gy + 34; y < H; y += 32) { g.moveTo(0, y); g.lineTo(W, y) } g.stroke();
    };
    c.loop((t, dt) => {
      const k = dt / 16.7;
      const want = (K.R ? 1 : 0) - (K.L ? 1 : 0); if (want) { P.vx += want * .8 * k; P.vx = Math.max(-6.4, Math.min(6.4, P.vx)); P.face = want } else P.vx *= Math.pow(.8, k); if (Math.abs(P.vx) > .6 && !want) P.face = Math.sign(P.vx);
      if (jumpBuf > 0) { jumpBuf -= k; if (!P.air) { P.vy = 12.6; P.air = true; jumpBuf = 0 } } if (P.vy > 5 && !K.J) P.vy -= .7 * k; P.vy -= .62 * k;
      const over = b => P.x + P.w / 2 > b.x && P.x - P.w / 2 < b.x + b.w && P.y + P.h > b.y && P.y < b.y + b.h;
      P.x = Math.max(30, Math.min(AR.len - 60, P.x + P.vx * k)); for (const b of solids) if (over(b)) { P.x = P.vx > 0 ? b.x - P.w / 2 - .01 : b.x + b.w + P.w / 2 + .01; P.vx = 0 }
      P.y += P.vy * k; P.air = true; for (const b of solids) if (over(b)) { if (P.vy > 0) { P.y = b.y - P.h - .01; P.vy = -1; if (b.i !== undefined) fact(b.i) } else { P.y = b.y + b.h; P.vy = 0; P.air = false } } if (P.y <= 0) { P.y = 0; P.vy = 0; P.air = false }
      for (const m of G) if (!m.got && Math.abs(m.x - P.x) < 30 && Math.abs(m.y - P.y - 25) < 40) { m.got = 1; coins++; score(); spark(m.x, m.y, '#00f0ff') }
      for (const b of bugs) { if (b.dead) { b.dead += k; continue } b.x += b.v * k; if (Math.abs(b.x - b.x0) > b.r) { b.v = -Math.sign(b.x - b.x0) * Math.abs(b.v) } if (Math.abs(b.x - P.x) < 32 && P.y < 24) { if (P.vy < -1) { b.dead = 1; P.vy = 8; coins += 3; score(); spark(b.x, 20, '#ff5d4d'); if (!bugs.said) { bugs.said = 1; showToast(L('Баг исправлен! +3 ✦', 'Bug fixed! +3 ✦')) } } else if (P.hurt <= 0) { P.vx = Math.sign(P.x - b.x || 1) * 9; P.vy = 6; P.hurt = 50 } } }
      if (P.hurt > 0) P.hurt -= k; near = null; PROJECTS.forEach((p, i) => { const x = AR.works + i * 680; const on = P.x > x - 20 && P.x < x + 580; if (on) near = i; q(`[data-cab="${i}"]`).classList.toggle('near', on) });
      if (!done && P.x > AR.end) { done = true; const s = Math.max(1, (performance.now() - (t0 || performance.now())) / 1000 | 0); q('#arRes').textContent = L(`Время ${s} с · кристаллы ${coins}. Следующий уровень — твой проект`, `Time ${s}s · crystals ${coins}. Next level — your project`); for (let i = 0; i < 6; i++)c.wait(() => spark(AR.end + Math.random() * 600, 260 + Math.random() * 160, ['#ffe600', '#ff2bd6', '#00f0ff'][i % 3]), i * 140) }
      if (t0 && !done) { const s = (performance.now() - t0) / 1000 | 0; q('#arT').textContent = `${s / 60 | 0}:${vNum(s % 60)}` }
      const vis = bg.W / S, tx = Math.max(0, Math.min(AR.len - vis, P.x - vis * (c.phone() ? .2 : .35) + P.face * (c.phone() ? 8 : 30))); cam += (tx - cam) * (1 - Math.pow(.9, k));
      const gy = bg.H - groundPx(); world.style.transform = `translate(${-cam * S}px,${gy - bg.H}px) scale(${S})`; drawBg(t);
      const zs = Object.keys(ZX); let cur = 'start'; zs.forEach(z => { if (P.x >= ZX[z] - 60) cur = z }); if (c.zone !== cur) { c.zone = cur; box.querySelectorAll('[data-z]').forEach(b => { const on = b.dataset.z === cur; b.classList.toggle('on', on); if (on && c.phone()) b.parentNode.scrollTo({ left: b.offsetLeft - 120, behavior: 'smooth' }) }) }
      const g = fg.g; g.clearRect(0, 0, fg.W, fg.H); g.save(); g.translate(-cam * S, gy); g.scale(S, S);
      G.forEach(m => { if (m.got || m.x < cam - 20 || m.x > cam + vis + 20) return; const w = 9 * Math.abs(Math.cos(t / 260 + m.x)) + 2, y = -m.y; g.fillStyle = '#00f0ff'; g.beginPath(); g.moveTo(m.x, y - 12); g.lineTo(m.x + w, y); g.lineTo(m.x, y + 12); g.lineTo(m.x - w, y); g.fill(); g.fillStyle = '#fff'; g.fillRect(m.x - 1, y - 6, 2, 5) });
      bugs.forEach(b => { if (b.dead < 40) bug(g, b.x, 0, t, b.dead) });
      if (!(P.hurt > 0 && (t / 60 & 1))) bot(g, P.x, -P.y, P.face, Math.abs(P.vx) > .6 ? (t / 90 & 1) : 0, P.air);
      parts = parts.filter(p => p.l > 0); parts.forEach(p => { p.x += p.vx * k; p.y += p.vy * k; p.vy -= .4 * k; p.l -= .025 * k; g.globalAlpha = Math.max(0, p.l); g.fillStyle = p.col; g.fillRect(p.x, -p.y, 6, 6) }); g.restore();
    });
  }
};

/* ========================= ДИСКО: пульт диджея ========================= */
const DJ_ROWS = [['kick', 'KICK'], ['clap', 'CLAP'], ['hat', 'HAT'], ['bass', 'BASS']];
VERSIONS.disco = {
  html() {
    const deck = (p, i) => `<article class="dj-deck" data-deck="${i}"><div class="dj-plat"><div class="dj-rec" data-rec="${i}"><div class="dj-lab" style="background-image:url(${p.image || ''})"></div></div><div class="dj-arm"></div></div><div class="dj-info"><b>${vE(p.title)}</b><p>${vE(p.text)}</p>${vLink(p, 'dj-go', L('Открыть сайт', 'Open site'))}</div></article>`;
    return `<div class="x-dj"><canvas class="dj-bg"></canvas><div class="dj-head"><h1>${vE(vName())}</h1><div class="dj-tick"><div>${[0, 1].map(() => ABOUT.map(a => `<span>${vE(a.t)}</span>`).join('')).join('')}</div></div></div>
    <div class="dj-desk">${deck(PROJECTS[0], 0)}
      <div class="dj-mix"><button class="dj-play" id="djPlay"><i></i><span>PLAY</span></button><div class="dj-ch">${SERVICES.map(s => `<div><em>${s.lvl}</em><i class="dj-slot" style="--v:${s.lvl}%"><b></b></i><span>${vE(s.title)}</span></div>`).join('')}</div>
      <label class="dj-x"><span>A</span><input type="range" id="djX" min="0" max="100" value="0" aria-label="${L('Кроссфейдер: выбрать проект', 'Crossfader: pick a project')}"><span>B</span></label>
      <label class="dj-bpm"><span>BPM <b id="djB">118</b></span><input type="range" id="djBpm" min="84" max="150" value="118" aria-label="BPM"></label></div>
      ${deck(PROJECTS[1] || PROJECTS[0], 1)}</div>
    <div class="dj-low"><div class="dj-list"><b>${L('Сет-лист', 'Set list')}</b><ol>${STEPS.map(s => `<li title="${vE(s.text)}"><span>${vE(s.title)}</span><p>${vE(s.text)}</p></li>`).join('')}</ol></div>
      <div class="dj-seq"><div class="dj-sh"><b>${L('Собери свой бит', 'Build your beat')}</b><button id="djRnd">${L('случайный', 'random')}</button><button id="djClr">${L('очистить', 'clear')}</button></div>${DJ_ROWS.map(([k, n], r) => `<div class="dj-row"><span>${n}</span>${Array.from({ length: 16 }, (_, i) => `<button data-r="${r}" data-s="${i}" aria-label="${n} ${i + 1}" aria-pressed="false"></button>`).join('')}</div>`).join('')}</div>
      <div class="dj-req"><b>${L('Заказать трек', 'Request a track')}</b>${vSoc('dj-soc')}</div></div></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s); let A = null, out = null, on = false, step = 0, next = 0, bpm = 118, x = 0, pulse = 0, noise = null; const marks = [];
    const PAT = [[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1], [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0]], pads = [...box.querySelectorAll('[data-r]')], NOTE = [[55, 55, 65.4, 82.4], [49, 73.4, 58.3, 65.4]];
    const paint = () => pads.forEach(b => { const v = PAT[b.dataset.r][b.dataset.s]; b.classList.toggle('on', !!v); b.setAttribute('aria-pressed', !!v) }); paint();
    const boot = () => { if (A) return; A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createDynamicsCompressor(); const m = A.createGain(); m.gain.value = .5; out.connect(m).connect(A.destination); noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1 };
    const env = (t, v, d) => { const g = A.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); g.connect(out); return g };
    const hiss = (t, type, f, v, d) => { const s = A.createBufferSource(), b = A.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; s.connect(b).connect(env(t, v, d)); s.start(t, Math.random() * .5, d) };
    const hit = (r, t, i = 0) => {
      if (r === 0) { const o = A.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); o.connect(env(t, 1, .32)); o.start(t); o.stop(t + .34) }
      if (r === 1) { hiss(t, 'bandpass', 1500, .7, .16); hiss(t + .012, 'bandpass', 1900, .4, .12) } if (r === 2) hiss(t, 'highpass', 8000, .32, .05);
      if (r === 3) { const o = A.createOscillator(), f = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = NOTE[x > .5 ? 1 : 0][(i / 4 | 0) % 4]; f.type = 'lowpass'; f.Q.value = 9; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(160, t + .18); o.connect(f).connect(env(t, .4, .22)); o.start(t); o.stop(t + .24) }
    };
    c.every(() => { if (!on) return; while (next < A.currentTime + .14) { for (let r = 0; r < 4; r++)if (PAT[r][step]) hit(r, next, step); marks.push([next, step, PAT[0][step]]); next += 60 / bpm / 4; step = (step + 1) % 16 } }, 30);
    const play = v => { boot(); A.resume(); on = v; q('.x-dj').classList.toggle('on', on); q('#djPlay span').textContent = on ? 'STOP' : 'PLAY'; if (on) { step = 0; next = A.currentTime + .06; marks.length = 0 } else pads.forEach(b => b.classList.remove('now')) };
    q('#djPlay').onclick = () => play(!on); c.end(() => { on = false; A && A.close() });
    pads.forEach(b => b.onclick = () => { const r = +b.dataset.r, s = +b.dataset.s; PAT[r][s] ^= 1; paint(); boot(); A.resume(); if (PAT[r][s] && !on) hit(r, A.currentTime + .02, s) });
    q('#djRnd').onclick = () => { const pr = [.2, .14, .45, .36]; PAT.forEach((r, i) => r.forEach((_, s) => r[s] = +(Math.random() < pr[i] || (i === 0 && s % 4 === 0) || (i === 1 && s % 8 === 4)))); paint(); if (!on) play(true) };
    q('#djClr').onclick = () => { PAT.forEach(r => r.fill(0)); paint() };
    q('#djBpm').oninput = e => { bpm = +e.target.value; q('#djB').textContent = bpm };
    const fade = v => { x = v; q('#djX').value = v * 100; box.querySelectorAll('[data-deck]').forEach((d, i) => d.classList.toggle('live', i === (x > .5 ? 1 : 0))) }; q('#djX').oninput = e => fade(e.target.value / 100); fade(0);
    // пластинки: крутятся под бит, можно скретчить
    const recs = [...box.querySelectorAll('[data-rec]')].map((el, i) => {
      const R = { el, a: i * 40, v: 0, drag: null }; const ang = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI };
      el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); R.drag = ang(e); R.sc = 0; fade(i); boot(); A.resume() });
      el.addEventListener('pointermove', e => { if (R.drag === null) return; const n = ang(e); let d = n - R.drag; d = ((d + 540) % 360) - 180; R.a += d; R.drag = n; R.sc += Math.abs(d); if (R.sc > 14) { R.sc = 0; hiss(A.currentTime, 'bandpass', 500 + Math.min(2600, Math.abs(d) * 160), .45, .07) } });
      ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => R.drag = null)); return R
    });
    const bg = vCanvas(q('.dj-bg'), c), cols = ['255,60,140', '255,150,60', '60,200,230', '255,60,140', '255,150,60']; let now = -1;
    c.loop((t, dt) => {
      while (A && marks.length && marks[0][0] <= A.currentTime) { const [, s, k] = marks.shift(); if (k) pulse = 1; now = s; pads.forEach(b => b.classList.toggle('now', +b.dataset.s === s)) }
      pulse *= Math.pow(.92, dt / 16.7); recs.forEach(r => { const tv = on ? bpm / 118 * .2 : 0; r.v += (tv - r.v) * .05; if (r.drag === null) r.a += r.v * dt; r.el.style.transform = `rotate(${r.a}deg)` });
      const g = bg.g, W = bg.W, H = bg.H; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#100612'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; const sp = c.still ? 0 : t;
      cols.forEach((col, i) => { const X = W * (.1 + i * .2), a = Math.sin(sp / (2600 + i * 500) + i * 1.7) * .55, len = H * 1.1, w = .13, lg = g.createLinearGradient(X, 0, X + Math.sin(a) * len, Math.cos(a) * len); lg.addColorStop(0, `rgba(${col},${.3 + pulse * .25})`); lg.addColorStop(.75, `rgba(${col},0)`); g.fillStyle = lg; g.beginPath(); g.moveTo(X, -10); g.lineTo(X + Math.sin(a - w) * len, Math.cos(a - w) * len); g.lineTo(X + Math.sin(a + w) * len, Math.cos(a + w) * len); g.fill() });
      for (let i = 0; i < 70; i++) { const an = i * 2.4 + sp / 5000, r = 60 + (i * 37 % 100) / 100 * W * .6, X = W / 2 + Math.cos(an) * r, Y = H * .3 + Math.sin(an) * r * .5; g.fillStyle = `rgba(255,235,220,${(.1 + pulse * .25) * ((i % 5) / 5 + .2)})`; g.beginPath(); g.ellipse(X, Y, 5, 3, an, 0, 7); g.fill() }
      q('.dj-ch').style.setProperty('--p', pulse.toFixed(2));
    });
  }
};
