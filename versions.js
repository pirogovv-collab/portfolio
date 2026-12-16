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

/* Заявка: сайт сам ничего не отправляет — открывает Telegram с готовым текстом, отправляет его сам посетитель */
const vTgUrl = text => { const t = ME.socials.find(s => /t\.me/.test(s.u || '')); return t ? `${t.u}?text=${encodeURIComponent(text)}` : 'mailto:' + ME.email };
const vMsg = (kind, text) => [L(`Привет, ${ME.name.split(' ')[0]}!`, `Hi ${(ME.nameEn || ME.name).split(' ')[0]}!`), kind && L(`Нужно: ${kind}.`, `I need: ${kind}.`), text].filter(Boolean).join(' ');
const vTg = (kind, text) => { const m = vMsg(kind, text); navigator.clipboard?.writeText(m).catch(() => { }); window.open(vTgUrl(m), '_blank', 'noopener'); showToast(L('Открываю Telegram. Текст ещё и скопирован, если чат пустой', 'Opening Telegram. The text is also copied in case the chat is empty')) };
const vAsk = (cls, btn, o = {}) => `<form class="v-ask ${cls}" novalidate>${o.kinds === false ? '' : `<div class="v-kinds">${SERVICES.map(s => `<label><input type="radio" name="kind" value="${vE(s.title)}"><span>${vE(s.title)}</span></label>`).join('')}</div>`}${o.line ? `<input type="text" name="text" maxlength="400" autocomplete="off" placeholder="${L('Что нужно сделать?', 'What do you need?')}" aria-label="${L('Что нужно сделать', 'What you need')}">` : `<textarea name="text" rows="2" maxlength="600" placeholder="${L('Что нужно сделать?', 'What do you need?')}" aria-label="${L('Что нужно сделать', 'What you need')}"></textarea>`}<button type="submit">${btn}</button></form>`;
const vPick = (box, title) => { const i = [...box.querySelectorAll('.v-ask [name=kind]')].find(i => i.value === title); if (i) i.checked = true; box.querySelector('.v-ask [name=text]')?.focus({ preventScroll: true }) };
// элемент, который нажимается и мышью, и с клавиатуры
const vTap = (el, fn) => { el.setAttribute('role', 'button'); el.tabIndex = 0; el.addEventListener('click', fn); el.addEventListener('keydown', e => { if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); fn(e) } }) };

/* Запуск версии: возвращает функцию остановки */
function mountVersion(id, box) {
  const v = VERSIONS[id], ac = new AbortController(), timers = [];
  let alive = true;
  if (!document.getElementById('vFonts')) {
    const l = document.createElement('link'); l.id = 'vFonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Dela+Gothic+One&family=Montserrat:wght@400;500;600;700&family=PT+Mono&family=Playfair+Display:ital,wght@0,500;0,900;1,500&display=swap';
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
  c.on(box, 'submit', e => { const f = e.target.closest('.v-ask'); if (!f) return; e.preventDefault(); const t = f.elements.text.value.trim(), k = f.querySelector('[name=kind]:checked')?.value; if (!t && !k) { f.elements.text.focus(); showToast(L('Напиши пару слов, что нужно', 'Write a few words first')); return } vTg(k, t) });
  // пока человек пишет, клавиши не листают страницы и не запускают пасхалки
  c.on(box, 'keydown', e => { if (e.target.closest?.('.v-ask') && e.key !== 'Escape') e.stopPropagation() });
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
      ['about', `<p class="hk-role">${vE(ME.role)}</p><dl>${[1, 2, 4, 5].map(i => `<div><dt>${vE(ABOUT[i].k)}</dt><dd>${vE(ABOUT[i].t)}</dd></div>`).join('')}</dl><p class="hk-dim">${matchMedia('(pointer:coarse),(max-width:760px)').matches ? L('Касайся экрана. Дальше — свайп или команды внизу.', 'Touch the screen. Next: swipe or the commands below.') : L('Води мышкой, кликай по экрану. Дальше — колесо, стрелки или команды внизу.', 'Move the mouse, click the screen. Next: wheel, arrows or the commands below.')}</p>`],
      ...PROJECTS.map(p => [p.title.toLowerCase(), `<h2>${vE(p.title)}</h2><p>${vE(p.text)}</p><p class="hk-dim">${vE(p.cat)} / ${p.year}</p>${vLink(p, 'hk-go', L('Открыть сайт', 'Open site'))}<p class="hk-dim hk-tip">${L('наведи на картинку — она расшифруется', 'hover the picture to decrypt it')}</p>`]),
      ['id', `<h2>${L('Личность установлена', 'Identity confirmed')}</h2><dl>${ABOUT.map(a => `<div><dt>${vE(a.k)}</dt><dd>${vE(a.t)}</dd></div>`).join('')}</dl>`],
      ['skills', `<h2>${L('Уровень доступа', 'Access level')}</h2>${SERVICES.map(s => `<div class="hk-sk"><b>${vE(s.title)} ${s.lvl}%</b><p>${vE(s.text)}</p></div>`).join('')}`],
      ['plan', `<h2>${L('План операции', 'Operation plan')}</h2><ol>${STEPS.map(s => `<li><b>${vE(s.title)}</b><p>${vE(s.text)}</p></li>`).join('')}</ol>`],
      ['contact', `<h2>${L('Канал открыт', 'Channel open')}</h2><p>${vE(ABOUT[6].t)}. ${vE(ABOUT[6].d)}</p>${vSoc('hk-soc')}${vAsk('hk-ask', L('Отправить в Telegram', 'Send to Telegram'))}`]];
    return `<div class="x-hk"><canvas class="hk-cv"></canvas><h1 class="v-sr">${vE(vName())}</h1>
    ${sc.map(([n, b], i) => `<article class="hk-sc s-${i ? n : 'start'}" data-s="${i}">${b}</article>`).join('')}
    <div class="hk-bot"><div class="hk-log" id="hkLog" aria-live="polite"></div><nav>${sc.map(([n], i) => `<button data-go="${i}">${vE(n)}</button>`).join('')}</nav>
    <label class="hk-in"><span>root@pirogov:~$</span><input id="hkIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L('Команда', 'Command')}" placeholder="help"></label></div></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s), root = q('.x-hk'), arts = [...box.querySelectorAll('.hk-sc')], nav = [...box.querySelectorAll('[data-go]')], inp = q('#hkIn'), log = q('#hkLog'), N = arts.length, P = PROJECTS.length;
    // набор картинок-символов: 4 оттенка × 10 уровней яркости
    const CH = ' .:-=+*#%@01ВЛАДИМРПОГ<>/{}[];$&?x', RAMP = 10, TINT = [[104, 255, 148], [236, 255, 240], [255, 176, 72], [30, 190, 150]];
    let cw = 9, ch = 15, cols = 0, rows = 0, dpr = 1, atlas, tgt, cur, seed, tone, cv = q('.hk-cv'), g = cv.getContext('2d', { alpha: false }), W = 0, H = 0, s = -1, region = null, waves = [], mx = -999, my = -999, rain = 0, glitch = 0, since = 0, dT = 0, gau = [], glo = null;
    const soft = document.createElement('canvas'), sg = soft.getContext('2d', { alpha: false }), tinted = [];
    const imgs = PROJECTS.map(p => { const i = new Image(); i.src = p.image || ''; i.onload = () => c.alive && build(); return i });
    // снимок сайта в цвете люминофора: лежит под символами, чтобы картинка читалась
    const phos = k => { if (tinted[k]) return tinted[k]; const im = imgs[k], o = document.createElement('canvas'); o.width = 1000; o.height = Math.round(1000 * im.naturalHeight / im.naturalWidth); const x = o.getContext('2d'); x.drawImage(im, 0, 0, o.width, o.height); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#5cf58a'; x.fillRect(0, 0, o.width, o.height); return tinted[k] = o };
    const mkAtlas = () => { atlas = document.createElement('canvas'); atlas.width = Math.ceil(cw * dpr) * CH.length; atlas.height = Math.ceil(ch * dpr) * 40; const a = atlas.getContext('2d'); a.textBaseline = 'middle'; a.textAlign = 'center'; a.font = `700 ${ch * .86 * dpr}px 'JetBrains Mono',monospace`; const w = Math.ceil(cw * dpr), h = Math.ceil(ch * dpr); for (let t = 0; t < 4; t++)for (let l = 0; l < 10; l++) { const k = .16 + l / 9 * .84; a.fillStyle = `rgb(${TINT[t].map(v => v * k | 0)})`;[...CH].forEach((x, i) => a.fillText(x, (i + .5) * w, (t * 10 + l + .5) * h)) } };
    const size = () => { W = root.clientWidth; H = root.clientHeight; dpr = Math.min(1.5, devicePixelRatio || 1); const ph = c.phone(); cw = ph ? 4 : W > 1800 ? 9 : 7; ch = ph ? 6.5 : W > 1800 ? 15 : 12; cols = Math.ceil(W / cw); rows = Math.ceil(H / ch); cv.width = W * dpr; cv.height = H * dpr; const n = cols * rows; tgt = new Float32Array(n); cur = new Float32Array(n); tone = new Uint8Array(n); seed = Uint8Array.from({ length: n }, () => Math.random() * 255); soft.width = Math.ceil(W / 7); soft.height = Math.ceil(H / 7); mkAtlas(); build() };
    // надпись → карта яркости
    const pic = fn => { const k = document.createElement('canvas'); k.width = cols; k.height = rows; const x = k.getContext('2d', { willReadFrequently: true }); fn(x); return x.getImageData(0, 0, cols, rows).data };
    const words = (x, lines, x0, x1, y0, y1, deep = 0) => { const a = cw / ch, wc = x1 - x0; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = c.phone() ? "700 100px 'JetBrains Mono',monospace" : "100px 'Dela Gothic One','Inter Tight',sans-serif"; const mw = Math.max(...lines.map(l => x.measureText(l).width)), hh = (y1 - y0) / lines.length, f = Math.min(wc / mw, hh / a / 88), fy = Math.min(hh / 100, f * a * 2.1); lines.forEach((l, i) => { x.save(); x.translate((x0 + x1) / 2, y0 + hh * (i + .5) + 36 * fy); for (let k = deep; k > 0; k--) { x.save(); x.translate(k * 1.1, k * .62); x.scale(f, fy); x.fillStyle = '#0f0'; x.fillText(l, 0, 0); x.restore() } x.scale(f, fy); x.fillStyle = deep ? '#f00' : '#fff'; if (deep) { x.globalCompositeOperation = 'destination-out'; x.fillText(l, 0, 0); x.globalCompositeOperation = 'source-over' } x.fillText(l, 0, 0); x.restore() }) };
    const build = () => {
      if (!tgt || s < 0) return; tgt.fill(0); tone.fill(0); region = null; gau = []; glo = null; const ph = c.phone(), x0 = ph ? 1 : Math.round(cols * .44), x1 = cols - (ph ? 1 : 4), y0 = ph ? 3 : 4, y1 = ph ? Math.round(rows * .36) : rows - Math.round(150 / ch), fill = d => { for (let i = 0; i < tgt.length; i++)tgt[i] = d[i * 4] / 255 };
      if (s === 0) { const d = pic(x => words(x, vName().toUpperCase().split(' '), ph ? 1 : cols * .05, cols * (ph ? .99 : .95), ph ? rows * .07 : rows * .05, ph ? rows * .38 : rows * .58, ph ? 0 : 5)); for (let i = 0; i < tgt.length; i++) { const a = d[i * 4], b = d[i * 4 + 1]; if (a > (ph ? 135 : 110)) tgt[i] = .95; else if (b > 90) { tgt[i] = .2; tone[i] = 3 } } }
      else if (s <= P) {
        const im = imgs[s - 1]; if (!im.naturalWidth) return; const pw = (x1 - x0) * cw, r = im.naturalWidth / im.naturalHeight, w = x1 - x0, h = Math.min(y1 - y0, Math.round(pw / r / ch)), yy = ph ? y0 : Math.round((y1 - h) / 2) + 1; region = { x: x0 * cw, y: yy * ch, w: w * cw, h: h * ch, im }; const sh = h * ch / (w * cw) * im.naturalWidth;
        const d = pic(x => x.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, sh), x0, yy, w, h)), v = []; for (let y = yy; y < yy + h; y++)for (let x = x0; x < x1; x++)v.push(Math.max(d[(y * cols + x) * 4], d[(y * cols + x) * 4 + 1])); v.sort((a, b) => a - b); const lo = v[v.length * .3 | 0], hi = Math.max(lo + 24, v[v.length * .985 | 0]);
        for (let y = yy; y < yy + h; y++)for (let x = x0; x < x1; x++) { const i = y * cols + x, l = Math.max(d[i * 4], d[i * 4 + 1]); tgt[i] = .13 + .87 * Math.pow(Math.max(0, Math.min(1, (l - lo) / (hi - lo))), .7); if (d[i * 4] > d[i * 4 + 2] * 1.7 && d[i * 4] > 60) tone[i] = 2 }
      } else {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.min((x1 - x0) * cw, (y1 - y0) * ch) / 2;
        if (s === P + 1) for (let y = y0; y < y1; y++)for (let x = x0; x < x1; x++) { const u = (x - cx) * cw / R, v = (y - cy) * ch / R, e = (u / .74) ** 2 + v * v; if (e > 1) continue; const w = Math.sin(u * 4 + v * 2) * .09 + Math.sin(v * 5 - u * 3) * .07, d = v > .12 ? Math.hypot(u * (1 - v * .35), (v - .1) * .42) : Math.hypot(u, (v - .1) * 1.02), z = Math.sin((d + w) * R / (ph ? 3.4 : 6.6)); tgt[y * cols + x] = z > -.1 ? (.45 + z * .5) * Math.min(1, (1 - e) * 7) : 0 }
        if (s === P + 2) { const w = (x1 - x0) * cw, h = (y1 - y0) * ch, r = ph ? w / 6.9 : Math.min(w * .25, h * .245); gau = (ph ? [[.16, .5], [.5, .5], [.84, .5]] : [[.5 - r * 1.13 / w, .27], [.5 + r * 1.13 / w, .27], [.5, .27 + r * 1.96 / h]]).map(([a, b], i) => ({ x: x0 * cw + a * w, y: y0 * ch + b * h, r, l: SERVICES[i].lvl / 100 })); }
        if (s === P + 4) { const n = tgt.length; glo = { lo: new Float32Array(n), la: new Float32Array(n), li: new Float32Array(n).fill(-9) }; const r = R * .95; for (let y = 0; y < rows; y++)for (let x = 0; x < cols; x++) { const u = (x - cx) * cw / r, v = (y - cy) * ch / r, d = u * u + v * v, i = y * cols + x; if (d > 1.2) continue; if (d > 1) { glo.li[i] = -Math.sqrt(d); continue } const z = Math.sqrt(1 - d), a = u * .94 - v * .34, b = u * .34 + v * .94; glo.lo[i] = Math.atan2(a, z); glo.la[i] = Math.asin(Math.max(-1, Math.min(1, -b))); glo.li[i] = Math.max(.1, -u * .5 - v * .45 + z * .74) } }
      }
    };
    // сцены, которые движутся сами
    const tunnel = (x, y, t) => { const ph = c.phone(), u = (x - cols * (ph ? .5 : .72)) * cw, v = (y - rows * (ph ? .19 : .44)) * ch, m = Math.max(Math.abs(u) * .72, Math.abs(v)) + 3; if (!ph && x < cols * .43 || ph && y > rows * .37) return 0; const z = Math.log(m) * 2.6 - t * .0011, f = z - Math.floor(z), e = Math.abs(Math.abs(u) * .72 - Math.abs(v)) < 7 ? .9 : 0; return Math.min(1, m / 120) * (ph ? 1 : Math.min(1, (x / cols - .43) * 9)) * Math.max(f < .2 ? 1 - f * 2 : .07, e) };
    // три круговые шкалы: заполняются при открытии
    const gauges = (x, y) => { const X = (x + .5) * cw, Y = (y + .5) * ch; dT = 0; for (const k of gau) { const u = X - k.x, v = Y - k.y, d = Math.sqrt(u * u + v * v) / k.r; if (d > 1.02) continue; if (d < .74) return 0; let a = Math.atan2(u, -v) / 6.28318; if (a < 0) a++; const full = k.l * (c.still ? 1 : 1 - Math.pow(1 - Math.min(1, since / 1900), 3)); if (d > .93) { dT = 3; return (a * 48) % 1 < .42 ? .5 : 0 } if (d < .78) return 0; if (a < full) { if (full - a < .022) { dT = 1; return 1 } return .5 + .45 * a / full } dT = 3; return .2 } return 0 };
    // вращающийся глобус: суша из символов, от городов расходятся сигналы
    const land = (() => { const k = document.createElement('canvas'); k.width = 360; k.height = 180; const x = k.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; ['-168,66,-140,70,-95,72,-80,73,-62,60,-55,50,-66,44,-75,37,-81,30,-81,25,-84,30,-97,27,-97,20,-88,21,-87,15,-83,9,-79,8,-95,16,-106,23,-113,31,-124,40,-125,49,-135,58,-152,59,-165,60', '-55,82,-25,83,-20,72,-42,60,-53,66,-60,76', '-79,8,-72,12,-60,10,-50,0,-35,-6,-39,-15,-48,-26,-57,-36,-65,-43,-69,-54,-74,-50,-72,-30,-70,-18,-81,-5', '-6,35,10,37,20,31,32,31,43,12,51,11,40,-4,40,-16,33,-26,26,-34,18,-34,12,-17,9,0,8,4,-8,5,-17,14,-16,22,-10,30', '-9,37,-9,43,0,47,-4,49,8,54,10,58,5,60,12,66,25,71,45,67,70,73,105,78,140,73,180,69,180,65,163,60,157,51,155,59,140,54,135,44,128,38,126,35,121,40,118,38,122,30,115,22,108,20,109,12,104,9,100,14,103,2,100,6,97,17,90,22,80,15,77,8,73,18,66,25,57,26,50,30,57,22,52,16,43,13,35,28,36,36,27,37,23,38,19,42,13,45,18,40,16,38,8,44,3,42,0,38', '114,-22,122,-18,130,-12,137,-12,141,-11,146,-19,153,-26,150,-37,140,-38,131,-32,115,-34', '-5,50,1,52,-2,58,-6,57', '131,32,141,36,142,44,138,37', '44,-25,50,-15,47,-25', '96,5,106,-6,104,-3', '109,1,117,6,116,-4', '131,-1,150,-10,141,-9', '-180,-74,180,-70,180,-90,-180,-90'].forEach(q => { const n = q.split(',').map(Number); x.beginPath(); for (let i = 0; i < n.length; i += 2)x.lineTo(n[i] + 180, 90 - n[i + 1]); x.fill() }); const d = x.getImageData(0, 0, 360, 180).data; return Uint8Array.from({ length: 64800 }, (_, i) => d[i * 4 + 3] > 100 ? 1 : 0) })(), CITY = [[37, 55], [-74, 41], [139, 35], [-46, -23], [28, -26], [77, 28], [151, -33], [-120, 37]].map(a => a.map(v => v / 57.2958));
    const globe = (x, y, t, j) => { if (!glo) return 0; const li = glo.li[j]; dT = 3; if (li < -2) return 0; if (li < 0) return Math.max(0, .5 - (-li - 1) * 6); const la = glo.la[j]; let lo = glo.lo[j] + .5 - (c.still ? 0 : since * .00016); lo -= Math.floor((lo + Math.PI) / 6.28318) * 6.28318; const lx = (lo * 57.2958 + 180) | 0, ly = (90 - la * 57.2958) | 0, on = land[Math.min(179, ly) * 360 + Math.min(359, lx)], cs = Math.cos(la); for (let k = 0; k < CITY.length; k++) { let dx = Math.abs(lo - CITY[k][0]); if (dx > Math.PI) dx = 6.28318 - dx; const d = Math.hypot(dx * cs, la - CITY[k][1]), f = (t / 2400 + k * .37) % 1; if (d < .035) { dT = 2; return 1 } if (Math.abs(d - f * .36) < .02) { dT = 2; return (1 - f) * .95 } } if (on) { dT = 0; return .22 + li * .78 } return lx % 30 < 2 || ly % 30 < 2 ? .12 + li * .16 : .05 + li * .06 };
    const go = (i, quiet) => { i = (i + N) % N; if (i === s) return; s = i; since = 0; build(); arts.forEach((a, k) => { a.classList.toggle('on', k === i); a.inert = k !== i }); nav.forEach((b, k) => b.classList.toggle('on', k === i)); const b = nav[i]; b.parentNode.scrollTo({ left: b.offsetLeft - 90, behavior: 'smooth' }); waves.push({ x: W * .5, y: H * .5, t: 0 }); if (!quiet && document.activeElement !== inp) { const cmd = 'cat ' + b.textContent;[...cmd].forEach((_, n) => c.wait(() => inp.placeholder = cmd.slice(0, n + 1), n * 34)) } };
    nav.forEach((b, i) => b.onclick = () => go(i));
    const say = (t, k = '') => { const d = document.createElement('div'); d.className = k; d.innerHTML = t; log.appendChild(d); while (log.children.length > 5) log.firstChild.remove(); clearTimeout(say.t); say.t = setTimeout(() => c.alive && (log.innerHTML = ''), 9000) };
    const names = nav.map(b => b.textContent), RUN = {
      help: () => say(names.concat(['msg', 'scan', 'run', 'hack', 'matrix', 'coffee', 'exit']).map(n => `<button data-cmd="${n}">${n}</button>`).join(' ')),
      hack: () => { glitch = 1; for (let i = 0; i < 6; i++)c.wait(() => waves.push({ x: Math.random() * W, y: Math.random() * H, t: 0 }), i * 160); ['firewall… ok', 'proxy… ok', 'mainframe… ok'].forEach((x, i) => c.wait(() => say(x), i * 450)); c.wait(() => say(L('ДОСТУП ПОЛУЧЕН. Шутка, это просто портфолио', 'ACCESS GRANTED. Just kidding, it’s a portfolio'), 'hot'), 1500) },
      matrix: () => { rain = 1; say(L('проснись…', 'wake up…'), 'hot'); c.wait(() => rain = 0, 8000) }, coffee: () => say(L('☕ готово, продуктивность +42%', '☕ done, productivity +42%'), 'hot'), sudo: () => say(L('ты и так root', 'you are already root')), whoami: () => say(vE(vName())), clear: () => log.innerHTML = '', exit: () => switchSkin('classic'),
      about: () => go(0), start: () => go(0), projects: () => go(1), work: () => go(1), ls: () => say(names.join('  ')), process: () => go(P + 3), open: a => { const p = PROJECTS[(parseInt(a) || (s >= 1 && s <= P ? s : 1)) - 1]; p ? open(p.link, '_blank', 'noopener') : say(L('нет такого проекта', 'no such project'), 'err') }
    };
    // отпечаток сканируется по нажатию, шкалы запускаются заново, шаги плана выполняются
    const decrypt = el => { const t = el.dataset.t || (el.dataset.t = el.textContent); let n = 0; const f = () => { n += Math.max(1, t.length / 16); el.textContent = [...t].map((x, i) => i < n || x === ' ' ? x : CH[10 + Math.random() * (CH.length - 10) | 0]).join(''); if (n < t.length) c.wait(f, 40); else el.textContent = t }; f() };
    const scanId = () => { go(P + 1, true); glitch = .5; arts[P + 1].querySelectorAll('dd').forEach((d, i) => c.wait(() => decrypt(d), i * 110)); say(L('сканирую отпечаток…', 'scanning fingerprint…')); c.wait(() => say(L('совпадение 100%', 'match 100%'), 'hot'), 1000) };
    c.on(cv, 'pointerdown', () => { if (s === P + 1) scanId(); if (s === P + 2) since = 0 });
    arts[P + 2].querySelectorAll('.hk-sk').forEach((e, i) => vTap(e, () => { go(N - 1); vPick(box, vT(SERVICES[i].title)) }));
    const jobs = [...arts[P + 3].querySelectorAll('li')], job = i => { const e = jobs[i]; if (!e) return; e.classList.toggle('done'); waves.push({ x: W * .72, y: H * .44, t: 0 }); if (e.classList.contains('done')) say(`[${i + 1}/${jobs.length}] ${vE(STEPS[i].title)}… ok`); if (jobs.every(x => x.classList.contains('done'))) { glitch = .6; say(L('операция завершена, осталось написать: msg привет', 'operation complete, now write: msg hello'), 'hot') } };
    jobs.forEach((e, i) => vTap(e, () => job(i)));
    Object.assign(RUN, { msg: () => { go(N - 1); vPick(box) }, scan: scanId, run: () => { go(P + 3, true); jobs.forEach((e, i) => { e.classList.remove('done'); c.wait(() => job(i), 500 + i * 550) }) } });
    const run = raw => { const m = raw.match(/^\s*msg\s+(\S[\s\S]*)/i); if (m) return vTg('', m[1].trim()); let [a, b] = raw.trim().toLowerCase().split(/\s+/); if (!a) return; if ((a === 'cat' || a === 'cd') && b) a = b; const i = names.indexOf(a); if (Object.hasOwn(RUN, a) && !(a === 'open' && !b)) RUN[a](b); else if (i >= 0) go(i, true); else if (a === 'open') go(1, true); else say(L('не знаю такой команды, попробуй help', 'unknown command, try help'), 'err') };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { run(inp.value); inp.value = '' } });
    log.addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) run(b.dataset.cmd) });
    c.on(window, 'keydown', e => { if (e.target.closest?.('input')) return; if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); go(s + 1) } if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(s - 1) } });
    let lock = 0; c.on(root, 'wheel', e => { const a = e.target.closest('.hk-sc'); if (a && a.scrollHeight > a.clientHeight + 4) return; e.preventDefault(); const n = performance.now(); if (n < lock || Math.abs(e.deltaY) < 8) return; lock = n + 800; go(s + Math.sign(e.deltaY)) }, { passive: false });
    c.on(window, 'pointermove', e => { mx = e.clientX; my = e.clientY }); c.on(cv, 'pointerdown', e => { mx = e.clientX; my = e.clientY; waves.push({ x: mx, y: my, t: 0 }) });
    let tx = null; c.on(root, 'touchstart', e => { tx = e.target.closest('.hk-bot') ? null : [e.touches[0].clientX, e.touches[0].clientY] }, { passive: true }); c.on(root, 'touchend', e => { if (!tx) return; const x = e.changedTouches[0].clientX - tx[0], y = e.changedTouches[0].clientY - tx[1]; if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.4) go(s - Math.sign(x)); tx = null });
    let acc = 0; c.loop((t, dt) => {
      acc += dt; since += dt; if (acc < 30) return; const k = acc; acc = 0; waves.forEach(w => w.t += k); waves = waves.filter(w => w.t < 1700); if (glitch > 0) glitch -= k / 1500;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#020504'; g.fillRect(0, 0, cv.width, cv.height); const aw = Math.ceil(cw * dpr), ah = Math.ceil(ch * dpr), ph = c.phone(), dyn = s === P + 3 ? tunnel : s === P + 2 ? gauges : s === P + 4 ? globe : null, img = s >= 1 && s <= P, fp = s === P + 1, scan = (t / 2600 % 1.25) * rows, f = 1 - Math.pow(.8, k / 16.7), still = c.still, sweep = (t / 4200 % 1.5) * (cols + rows) - rows * .4;
      if (img && region) { const o = phos(s - 1), R = region; g.globalAlpha = Math.min(1, since / 1200) * .62; g.drawImage(o, 0, 0, o.width, Math.min(o.height, R.h / R.w * o.width), R.x * dpr, R.y * dpr, R.w * dpr, R.h * dpr); g.globalAlpha = 1 }
      for (let y = 0; y < rows; y++) {
        const gl = glitch > 0 && Math.sin(y * 12.9 + (t / 70 | 0) * 7.1) > .72 ? (Math.sin(y * 3 + t) * 14 | 0) : 0;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x; let sx = x, sy = y, add = 0, drop = 0; dT = -1; const X = (x + .5) * cw, Y = (y + .5) * ch;
          for (const w of waves) { const dx = X - w.x, dy = Y - w.y, d = Math.sqrt(dx * dx + dy * dy), e = d - w.t * .75; if (e > -70 && e < 12) { const a = (1 - w.t / 1700) * (1 - Math.abs(e + 29) / 41); sx -= dx / (d + 1) * a * 5 | 0; sy -= dy / (d + 1) * a * 3 | 0; add += a * .22 } }
          sx += gl; const j = sx < 0 || sy < 0 || sx >= cols || sy >= rows ? -1 : sy * cols + sx; let v = j < 0 ? 0 : dyn ? dyn(sx, sy, still ? 0 : t, j) : tgt[j]; const sd = seed[i];
          const md = (X - mx) ** 2 + (Y - my) ** 2; if (md < 12000 && !img) add += (1 - md / 12000) * .28;
          if (fp && v && Math.abs(y - scan) < 1.5) v = 1; // дождь из символов позади всего
          if (!v && !still && !rain) { const z = seed[x]; if (z & 3 && (s === 0 && !(ph && y > rows * .06 && y < rows * .39) || s && (ph ? y < rows * .36 : x > cols * .44))) { const q2 = (t * .0016 * (3 + z % 6) + z * 3) % (rows * 1.7) - y; if (q2 >= 0 && q2 < 24) drop = Math.pow(1 - q2 / 24, 1.4) * (s === 0 ? y > rows * .6 ? .16 : .5 : img ? .12 : .26) } }
          const face = s === 0 && v > .9; if (face) { const z = Math.abs(sx + sy * .8 - sweep); v = .62 + .3 * (1 - y / rows * 1.3) + (z < 9 && !still ? (1 - z / 9) * .4 : 0) }
          if (rain) { const sp = 4 + (sd0(x) % 7), hd = (t * .001 * sp * 3 + sd0(x) * 3) % (rows * 1.6), q2 = hd - y; v = q2 >= 0 && q2 < 18 ? 1 - q2 / 18 : v * .15 }
          const old = cur[i]; cur[i] += (v - old) * f * (.35 + (sd & 63) / 64); let b = cur[i] + add + drop; if (b < .06) continue; const mov = Math.abs(v - old) > .12 || add > .12; let gi; if (img && !mov) gi = Math.min(9, 1 + b * 8.6 | 0); else if (face && !mov) gi = RAMP + ((sd + (t / (900 + sd * 14) | 0) * 7) % 12); else gi = mov || rain ? RAMP + (Math.random() * (CH.length - RAMP) | 0) : RAMP + ((sd + (t / (700 + sd * 14) | 0) * 7) % (CH.length - RAMP)); b = Math.min(1, b); const tn = add > .16 || fp && Math.abs(y - scan) < 1.5 ? 1 : drop && cur[i] < .1 ? 3 : face && v > .98 ? 1 : dT >= 0 ? dT : j < 0 ? 0 : tone[j];
          if (face) { g.fillStyle = `rgba(46,176,98,${(b * .62).toFixed(2)})`; g.fillRect(x * cw * dpr | 0, y * ch * dpr | 0, aw, ah) }
          g.drawImage(atlas, gi * aw, (tn * 10 + (b * 9.99 | 0)) * ah, aw, ah, x * cw * dpr | 0, y * ch * dpr | 0, aw, ah);
        }
      }
      // свечение экрана: уменьшенная копия кадра поверх самой себя
      sg.drawImage(cv, 0, 0, soft.width, soft.height); g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high'; g.globalAlpha = ph ? .7 : .85; g.drawImage(soft, 0, 0, cv.width, cv.height); g.globalAlpha = .3; g.drawImage(soft, -cv.width * .004, -cv.height * .006, cv.width * 1.008, cv.height * 1.012); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (s === P + 2) { const e = still ? 1 : 1 - Math.pow(1 - Math.min(1, since / 1900), 3); g.save(); g.scale(dpr, dpr); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#eafff0'; g.shadowColor = '#68ff94'; g.shadowBlur = 26; for (const k of gau) { g.font = `${k.r * .62}px 'Dela Gothic One','JetBrains Mono',monospace`; g.fillText(Math.round(k.l * 100 * e), k.x, k.y + k.r * .03) } g.restore() }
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
    const zones = [['start', L('ОБО МНЕ', 'ABOUT')], ['about', L('ФАКТЫ', 'FACTS')], ['works', L('РАБОТЫ', 'WORKS')], ['skills', L('НАВЫКИ', 'SKILLS')], ['steps', L('ЭТАПЫ', 'STAGES')], ['end', L('ФИНИШ', 'FINISH')]];
    return `<div class="x-ar"><canvas class="ar-bg"></canvas><div class="ar-world" id="arWorld">
      ${at(70, 164, 620, 'ar-title', `<h1>${vE(vName()).replace(' ', '<br>')}</h1><p>${vE(ME.role)}</p><ul>${[1, 2, 4].map(i => `<li>${vE(ABOUT[i].t)}</li>`).join('')}</ul>`)}
      ${at(90, 108, 560, 'ar-hint', matchMedia('(pointer:coarse),(max-width:760px)').matches ? L('◀ ▶ бежать · ▲ прыгать', '◀ ▶ run · ▲ jump') : L('← → бежать · пробел прыгать', '← → run · space jump'))}
      ${at(AR.about - 60, 392, 1420, 'ar-sign', L('ФАКТЫ ОБО МНЕ — бей кубы головой', 'MORE ABOUT ME — hit the cubes with your head'))}
      ${ABOUT.map((a, i) => at(AR.about + i * 205, 128, 56, 'ar-cube', '✦', 'button', `data-cube="${i}" aria-label="${vE(a.k)}"`) + at(AR.about + i * 205 - 66, 200, 188, 'ar-fact', `<small>${vE(a.k)}</small><b>${vE(a.t)}</b>`, 'div', `data-fact="${i}"`)).join('')}
      ${PROJECTS.map((p, i) => at(AR.works + i * 680, 0, 560, 'ar-cab', `<div class="ar-mar">${vE(p.title)}</div><div class="ar-scr" style="background-image:url(${p.image || ''})"></div><div class="ar-panel"><p>${vE(p.text)}</p><span>${matchMedia('(pointer:coarse),(max-width:760px)').matches ? L('Нажми, чтобы играть', 'Tap to play') : L('ENTER или клик — играть', 'ENTER or click — play')}</span></div><i class="ar-joy"></i><i class="ar-btns"><u></u><u></u><u></u></i>`, 'a', `href="${vE(p.link)}" target="_blank" rel="noopener" data-cab="${i}"`)).join('')}
      ${at(AR.skills, 440, 800, 'ar-sign', L('НАВЫКИ', 'SKILLS'))}
      ${SERVICES.map((s, i) => at(AR.skills + i * 280, 0, 220, 'ar-tower', `<b>${s.lvl}</b><div class="ar-wins">${Array.from({ length: 40 }, (_, k) => `<i class="${k >= 40 - s.lvl * .4 ? 'on' : ''}"></i>`).join('')}</div><p>${vE(s.title)}</p>`)).join('')}
      ${STEPS.map((s, i) => at(AR.steps + i * 290, 0, 290, 'ar-stair s' + i, `<b>${i + 1}. ${vE(s.title)}</b><p>${vE(s.text)}</p>`)).join('')}
      ${at(AR.end, 60, 620, 'ar-fin', `<b>${L('УРОВЕНЬ ПРОЙДЕН', 'LEVEL CLEAR')}</b><p id="arRes">${L('Следующий уровень — твой проект', 'Next level — your project')}</p>${vSoc('ar-btn')}${vAsk('ar-ask', L('В TELEGRAM', 'TELEGRAM'), { line: 1, kinds: false })}<button class="ar-again" id="arAgain">${L('↻ Играть ещё раз', '↻ Play again')}</button>`)}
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
    // башни умений: окна загораются снизу вверх, когда подойдёшь или нажмёшь
    const towers = [...box.querySelectorAll('.ar-tower')], lit = new Set(), tower = i => { const w = [...towers[i].querySelectorAll('i')], on = Math.round(SERVICES[i].lvl * .4), b = towers[i].querySelector('b'); w.forEach(x => x.classList.remove('on')); for (let k = 0; k < on; k++)c.wait(() => { w[39 - k].classList.add('on'); b.textContent = Math.round((k + 1) / on * SERVICES[i].lvl) }, k * 28); spark(AR.skills + i * 280 + 110, 330, '#00f0ff'); if (!lit.has(i)) { lit.add(i); coins += 3; score() } };
    towers.forEach((e, i) => vTap(e, () => tower(i)));
    q('#arAgain').onclick = e => { e.currentTarget.blur(); G.forEach(m => m.got = 0); bugs.forEach(b => { b.dead = 0; b.x = b.x0 }); box.querySelectorAll('.ar-fact.on,.ar-cube.hit').forEach(x => x.classList.remove('on', 'hit')); lit.clear(); coins = 0; t0 = 0; done = false; score(); q('#arT').textContent = '0:00'; q('#arRes').textContent = L('Следующий уровень — твой проект', 'Next level — your project'); Object.assign(P, { x: 120, y: 0, vx: 0, vy: 0, face: 1, hurt: 0 }); cam = 0 };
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
    const bot = (g, x, y, face, step, air) => { const s = 4; g.save(); g.translate(x, y); if (!air) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-20, 1, 40, 4) } if (face < 0) g.scale(-1, 1); BOT.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = COL[ch]; g.fillRect((i - 5) * s, (j - 12.5) * s, s, s) } })); g.fillStyle = '#ff2bd6'; const a = air ? 1 : step; g.fillRect(-3 * s, -2.5 * s, 2 * s, (a ? 1.5 : 2.5) * s); g.fillRect(s, -2.5 * s, 2 * s, (a ? 2.5 : 1.5) * s); if (air) { g.fillStyle = '#ffe600'; g.fillRect(-2 * s, 0, 4 * s, s * (1 + Math.random() * 2)) } g.restore() };
    const bug = (g, x, y, t, dead) => { g.fillStyle = dead ? '#7a6ab8' : '#ff5d4d'; const h = dead ? 6 : 20; g.fillRect(x - 16, y - h, 32, h); if (!dead) { g.fillRect(x - 10, y - 26, 20, 6); g.fillStyle = '#fff'; g.fillRect(x - 10, y - 18, 6, 6); g.fillRect(x + 4, y - 18, 6, 6); g.fillStyle = '#ff5d4d'; const k = t / 90 & 1; for (let i = -1; i < 2; i++)g.fillRect(x + i * 12 - 2 + (k ? 2 : -2), y, 4, 4) } };
    // город на фоне: три слоя домов
    const sky = [0, 1, 2].map(l => { let x = 0; const r = []; while (x < 3600) { const w = 56 + ((x * 7 + l * 31) % 74), h = [150, 118, 78][l] + ((x * 13 + l * 57) % [150, 130, 96][l]); r.push([x, w, h, (x * 3 + l) % 5]); x += w + [0, 10, 58][l] } r.len = x; return r }), stars = Array.from({ length: 90 }, () => [Math.random(), Math.random() * .55, Math.random()]);
    const clouds = Array.from({ length: 9 }, (_, i) => ({ x: i * 260 + Math.random() * 120, y: .1 + (i * 37 % 40) / 100, w: 90 + (i * 53 % 90), s: .2 + (i % 3) * .15 })), SIGN = [L('КОД', 'CODE'), L('ВП', 'VP'), '24/7', 'HTML', L('КОФЕ', 'CAFE'), 'CSS', 'PLAY', L('ДИЗАЙН', 'DESIGN')], NEON = ['#00f0ff', '#ff2bd6', '#ffe600', '#7cff6b'];
    const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k | 0), SKY = [[0, [13, 2, 40]], [.42, [62, 14, 104]], [.68, [190, 38, 138]], [.86, [255, 108, 112]], [1, [255, 186, 104]]], skyAt = p => { for (let i = 1; i < SKY.length; i++)if (p <= SKY[i][0]) return lerp(SKY[i - 1][1], SKY[i][1], (p - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0])); return SKY[4][1] };
    const palm = (g, x, y, s, t) => { g.fillStyle = '#12042e'; for (let i = 0; i < 11; i++)g.fillRect(x + Math.round(Math.sin(i / 6) * 7) * s, y - (i + 1) * 11 * s, 7 * s, 12 * s); const tx = x + 10 * s, ty = y - 122 * s, w = Math.sin(t / 900 + x) * 2; for (const [dx, dy] of [[-1, .1], [1, .1], [-1, .55], [1, .55], [-.6, -.35], [.6, -.35]])for (let i = 0; i < 9; i++)g.fillRect(tx + dx * i * 7 * s, ty + (dy * i * 5 + i * i * .62 + (i > 4 ? w : 0)) * s, 9 * s, (8 - i * .55) * s) };
    const drawBg = t => {
      const g = bg.g, W = bg.W, H = bg.H, gy = H - groundPx(), B = 26; for (let i = 0; i < B; i++) { g.fillStyle = `rgb(${skyAt(i / (B - 1))})`; g.fillRect(0, gy * i / B | 0, W, gy / B + 2) }
      stars.forEach(([x, y, p]) => { g.fillStyle = `rgba(255,255,255,${.25 + .6 * Math.abs(Math.sin(t / 900 + p * 9))})`; const s = p > .85 ? 4 : 2; g.fillRect(x * W | 0, y * gy | 0, s, s) });
      // солнце с полосами
      const R = Math.min(W * .34, gy * .36), sx = W * .7 - cam * .02, sy = gy - R * 1.02; const gl = g.createRadialGradient(sx, sy, R * .8, sx, sy, R * 2); gl.addColorStop(0, 'rgba(255,170,90,.5)'); gl.addColorStop(1, 'rgba(255,90,140,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, gy);
      for (let i = 0; i < 40; i++) { const y0 = -1 + i / 20, cutN = Math.max(0, (i - 17)) * .032, yy = sy + y0 * R, hh = R / 20; if (yy > gy) break; const ww = Math.round(Math.sqrt(Math.max(0, 1 - (y0 + .025) ** 2)) * R / 8) * 8; g.fillStyle = `rgb(255,${236 - i * 4.4 | 0},${96 + i * 2 | 0})`; g.fillRect(sx - ww, yy, ww * 2, (i % 2 ? hh * Math.max(.1, 1 - cutN * 2) : hh) + .6) }
      clouds.forEach(o => { const X = ((o.x - cam * .05 * (1 + o.s) + t * .006 * o.s) % (W + 300) + W + 300) % (W + 300) - 150, Y = o.y * gy; g.fillStyle = `rgba(255,150,200,${.16 + o.s * .3})`; g.fillRect(X, Y, o.w, 8); g.fillRect(X + o.w * .2, Y - 8, o.w * .5, 8); g.fillRect(X - o.w * .15, Y + 8, o.w * 1.2, 8) });
      // горы
      g.fillStyle = '#7a2a8a'; for (let X = 0; X < W; X += 8) { const u = (X + cam * .04) / 130, h = (Math.abs(Math.sin(u)) * .6 + Math.abs(Math.sin(u * 2.3 + 1)) * .4) * gy * .24 + 20; g.fillRect(X, gy - (h / 8 | 0) * 8, 8, h + 8) }
      [['#4f1a78', '#ff9d6b'], ['#2f0f5c', '#ffc46b'], ['#160637', '#00f0ff']].forEach(([col, win], l) => { const k = .08 + l * .12, arr = sky[l], off = (cam * S * k) % arr.len; for (let m = 0; m < 2; m++)arr.forEach(([x, w, h, q], n) => { const X = Math.round(x - off + m * arr.len); if (X > W || X + w < 0) return; g.fillStyle = col; g.fillRect(X, gy - h, w, h); if (q === 1) g.fillRect(X + w / 2 - 2, gy - h - 26, 4, 26); if (q === 2) g.fillRect(X + 10, gy - h - 10, w - 20, 10); g.globalAlpha = [.3, .5, .55][l]; g.fillStyle = '#ff7ac0'; g.fillRect(X + (sx > X ? w - 3 : 0), gy - h, 3, h); g.fillStyle = win; for (let a = 9; a < w - 9; a += 13)for (let b = 12; b < h - 8; b += 17)if ((a * 3 + b * 5 + x) % 7 < 3) g.fillRect(X + a, gy - h + b, 5, 7); g.globalAlpha = 1;
        if (l === 2 && q < 3 && h > 96) { const s = SIGN[n % SIGN.length], on = Math.sin(t / 130 + n * 9) > -.96; g.font = "15px 'Press Start 2P',monospace"; g.textAlign = 'center'; g.textBaseline = 'middle'; const sw = g.measureText(s).width + 16, Y = gy - h - 34; g.fillStyle = '#0d0221'; g.fillRect(X + w / 2 - sw / 2, Y, sw, 30); g.fillStyle = col; g.fillRect(X + w / 2 - 14, Y + 30, 4, 6); g.fillRect(X + w / 2 + 10, Y + 30, 4, 6); g.fillStyle = g.strokeStyle = on ? NEON[n % 4] : '#4b3a78'; g.lineWidth = 3; g.strokeRect(X + w / 2 - sw / 2 + 1.5, Y + 1.5, sw - 3, 27); g.fillText(s, X + w / 2, Y + 17) } }) });
      for (let i = 0; i < 7; i++) { const span = 7 * 620, X = ((i * 620 + 250 - cam * S * .62) % span + span) % span - 120; if (X < W + 80) palm(g, X, gy, 1.15 + (i % 3) * .2, t) }
      // мокрая дорога: отражения и бегущая перспектива
      const rd = g.createLinearGradient(0, gy, 0, H); rd.addColorStop(0, '#4a1470'); rd.addColorStop(1, '#12042e'); g.fillStyle = rd; g.fillRect(0, gy, W, H - gy); for (let i = 0; i < 9; i++) { const y = gy + 10 + i * i * 2.6, w = R * (1.5 - i * .1) * (.8 + .2 * Math.sin(t / 300 + i * 2)); g.fillStyle = `rgba(255,${190 - i * 12},120,${.5 - i * .05})`; g.fillRect(sx - w / 2, y, w, 4) }
      g.strokeStyle = 'rgba(0,240,255,.4)'; g.lineWidth = 2; g.beginPath(); const vx = W / 2; for (let i = -16; i <= 17; i++) { const X = vx + (i * 90 - (cam * S) % 90); g.moveTo(X, gy); g.lineTo(vx + (X - vx) * 1.9, H) } for (let i = 1; i < 7; i++) { const y = gy + i * i * 5; if (y < H) { g.moveTo(0, y); g.lineTo(W, y) } } g.stroke(); g.fillStyle = '#00f0ff'; g.fillRect(0, gy, W, 5); g.fillStyle = '#fff'; g.fillRect(0, gy, W, 1.5);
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
      towers.forEach((_, i) => { if (!lit.has(i) && Math.abs(P.x - AR.skills - i * 280 - 110) < 90) tower(i) });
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
const DJ_ROWS = [['kick', 'KICK'], ['clap', 'CLAP'], ['hat', 'HAT'], ['bass', 'BASS'], ['lead', 'LEAD']];
VERSIONS.disco = {
  html() {
    const deck = (p, i) => `<article class="dj-deck" data-deck="${i}"><div class="dj-plat"><div class="dj-rec" data-rec="${i}"><div class="dj-lab" style="background-image:url(${p.image || ''})"></div></div><button class="dj-arm" data-arm="${i}" aria-label="${L('Игла: включить', 'Needle: play')} ${vE(p.title)}"></button></div><div class="dj-info"><b>${vE(p.title)}</b><p>${vE(p.text)}</p>${vLink(p, 'dj-go', L('Открыть сайт', 'Open site'))}</div></article>`;
    return `<div class="x-dj"><canvas class="dj-bg"></canvas><div class="dj-head"><h1>${vE(vName()).replace(' ', '<canvas class="dj-ball" aria-hidden="true"></canvas> ')}</h1><dl class="dj-me"><div><dt>${L('Обо мне', 'About me')}</dt><dd>${vE(ME.role)}</dd></div>${[1, 2, 4, 5].map(i => `<div><dt>${vE(ABOUT[i].k)}</dt><dd>${vE(ABOUT[i].t)}</dd></div>`).join('')}</dl></div>
    <div class="dj-desk">${deck(PROJECTS[0], 0)}
      <div class="dj-mix"><button class="dj-play" id="djPlay"><i></i><span>PLAY</span></button><div class="dj-ch">${SERVICES.map((s, i) => `<div data-fad="${i}" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.lvl}" aria-label="${L('Громкость', 'Volume')}: ${[L('ударные', 'drums'), L('хэт', 'hat'), L('мелодия', 'melody')][i]}"><em>${s.lvl}</em><i class="dj-slot" style="--v:${s.lvl}%;--f:${s.lvl}%"><b></b></i><span>${vE(s.title)}<small>${[L('ударные', 'drums'), L('хэт', 'hat'), L('мелодия', 'melody')][i]}</small></span></div>`).join('')}</div>
      <label class="dj-x"><span>A</span><input type="range" id="djX" min="0" max="100" value="0" aria-label="${L('Кроссфейдер: выбрать проект', 'Crossfader: pick a project')}"><span>B</span></label>
      <label class="dj-bpm"><span>BPM <b id="djB">118</b></span><input type="range" id="djBpm" min="84" max="150" value="118" aria-label="BPM"></label></div>
      ${deck(PROJECTS[1] || PROJECTS[0], 1)}</div>
    <div class="dj-low"><div class="dj-list"><b>${L('Сет-лист', 'Set list')}</b><ol>${STEPS.map((s, i) => `<li><button data-set="${i}" aria-pressed="false"><i></i><span>${vE(s.title)}</span><p>${vE(s.text)}</p></button></li>`).join('')}</ol></div>
      <div class="dj-seq"><div class="dj-sh"><b>${L('Собери свой бит', 'Build your beat')}</b><button id="djRnd">${L('случайный', 'random')}</button><button id="djClr">${L('очистить', 'clear')}</button></div>${DJ_ROWS.map(([k, n], r) => `<div class="dj-row"><span>${n}</span>${Array.from({ length: 16 }, (_, i) => `<button data-r="${r}" data-s="${i}" aria-label="${n} ${i + 1}" aria-pressed="false"></button>`).join('')}</div>`).join('')}</div>
      <div class="dj-req"><b>${L('Заказать трек', 'Request a track')}</b>${vSoc('dj-soc')}${vAsk('dj-ask', L('Заказать в Telegram', 'Request on Telegram'))}</div></div></div>`;
  },
  init(box, c) {
    const q = s => box.querySelector(s); let A = null, out = null, on = false, step = 0, next = 0, bpm = 118, x = 0, pulse = 0, noise = null, bus = []; const marks = [], vol = SERVICES.map(s => s.lvl);
    const PAT = [[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1], [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0]], pads = [...box.querySelectorAll('[data-r]')], NOTE = [[55, 55, 65.4, 82.4], [49, 73.4, 58.3, 65.4]];
    const paint = () => pads.forEach(b => { const v = PAT[b.dataset.r][b.dataset.s]; b.classList.toggle('on', !!v); b.setAttribute('aria-pressed', !!v) }); paint();
    const boot = () => { if (A) return; A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createDynamicsCompressor(); const m = A.createGain(); m.gain.value = .5; out.connect(m).connect(A.destination); noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1; bus = vol.map(v => { const n = A.createGain(); n.gain.value = v / 60; n.connect(out); return n }) };
    const env = (t, v, d, k = -1) => { const g = A.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); g.connect(k < 0 ? out : bus[k]); return g };
    const hiss = (t, type, f, v, d, k) => { const s = A.createBufferSource(), b = A.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; s.connect(b).connect(env(t, v, d, k)); s.start(t, Math.random() * .5, d) };
    const hit = (r, t, i = 0) => {
      if (r === 0) { const o = A.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); o.connect(env(t, 1, .32, 0)); o.start(t); o.stop(t + .34) }
      if (r === 1) { hiss(t, 'bandpass', 1500, .7, .16, 0); hiss(t + .012, 'bandpass', 1900, .4, .12, 0) } if (r === 2) hiss(t, 'highpass', 8000, .32, .05, 1);
      if (r === 3) { const o = A.createOscillator(), f = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = NOTE[x > .5 ? 1 : 0][(i / 4 | 0) % 4]; f.type = 'lowpass'; f.Q.value = 9; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(160, t + .18); o.connect(f).connect(env(t, .4, .22, 2)); o.start(t); o.stop(t + .24) }
      if (r === 4) for (const m of [1, 2.01]) { const o = A.createOscillator(); o.type = m > 1 ? 'sine' : 'triangle'; o.frequency.value = [440, 523.3, 659.3, 392, 587.3, 784, 523.3, 659.3][(i * 3 + (i >> 2)) % 8] * m * (x > .5 ? .89 : 1); o.connect(env(t, m > 1 ? .1 : .3, .34, 2)); o.start(t); o.stop(t + .36) }
    };
    c.every(() => { if (!on) return; while (next < A.currentTime + .14) { for (let r = 0; r < 5; r++)if (PAT[r][step]) hit(r, next, step); marks.push([next, step, PAT[0][step]]); next += 60 / bpm / 4; step = (step + 1) % 16 } }, 30);
    const play = v => { boot(); A.resume(); on = v; q('.x-dj').classList.toggle('on', on); q('#djPlay span').textContent = on ? 'STOP' : 'PLAY'; if (on) { step = 0; next = A.currentTime + .06; marks.length = 0 } else pads.forEach(b => b.classList.remove('now')) };
    q('#djPlay').onclick = () => play(!on); c.end(() => { on = false; A && A.close() });
    pads.forEach(b => b.onclick = () => { const r = +b.dataset.r, s = +b.dataset.s; PAT[r][s] ^= 1; mark(-1); paint(); boot(); A.resume(); if (PAT[r][s] && !on) hit(r, A.currentTime + .02, s) });
    q('#djRnd').onclick = () => { mark(-1); const pr = [.2, .14, .45, .36, .2]; PAT.forEach((r, i) => r.forEach((_, s) => r[s] = +(Math.random() < pr[i] || (i === 0 && s % 4 === 0) || (i === 1 && s % 8 === 4)))); paint(); if (!on) play(true) };
    q('#djClr').onclick = () => { mark(-1); PAT.forEach(r => r.fill(0)); paint() };
    q('#djBpm').oninput = e => { bpm = +e.target.value; q('#djB').textContent = bpm };
    const fade = v => { x = v; q('#djX').value = v * 100; box.querySelectorAll('[data-deck]').forEach((d, i) => d.classList.toggle('live', i === (x > .5 ? 1 : 0))) }; q('#djX').oninput = e => fade(e.target.value / 100); fade(0);
    // сет-лист: у каждого этапа свой готовый бит, от спокойного к полному
    const bits = t => t.split(' ').map(r => [...r].map(Number)), SETS = [[92, '1000000010000000 0000000000000000 0010001000100010 0000000000000000 1000001000100000'], [104, '1000001010000000 0000100000001000 0010001000100011 1000000010010000 0000001000000100'], [118, '1000100010001000 0000100000001000 0010001000100110 1001001001001010 1000000100100000'], [128, '1000100010001010 0000100000001001 1010101010101011 1001001010010110 1001001010010010']];
    const sets = [...box.querySelectorAll('[data-set]')], mark = k => sets.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k) }), setBpm = v => { bpm = v; q('#djBpm').value = v; q('#djB').textContent = v };
    sets.forEach((b, i) => b.onclick = () => { if (b.classList.contains('on') && on) { play(false); mark(-1); return } const [v, t] = SETS[i % 4]; bits(t).forEach((r, k) => r.forEach((n, j) => PAT[k][j] = n)); setBpm(v); paint(); mark(i); if (!on) play(true) });
    // ползунки: громкость дорожек. Цифра сверху — уровень умения, она не меняется
    box.querySelectorAll('[data-fad]').forEach(e => { const k = +e.dataset.fad, sl = e.querySelector('.dj-slot'); let hold = false; const set = v => { vol[k] = Math.max(0, Math.min(100, v)); sl.style.setProperty('--f', vol[k] + '%'); e.setAttribute('aria-valuenow', Math.round(vol[k])); if (bus[k]) bus[k].gain.setTargetAtTime(vol[k] / 60, A.currentTime, .02) }, from = ev => { const b = sl.getBoundingClientRect(); set((b.bottom - ev.clientY) / b.height * 100) };
      e.addEventListener('pointerdown', ev => { hold = true; e.setPointerCapture(ev.pointerId); from(ev) }); e.addEventListener('pointermove', ev => hold && from(ev));['pointerup', 'pointercancel'].forEach(n => e.addEventListener(n, () => hold = false)); e.addEventListener('keydown', ev => { const d = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[ev.key]; if (d) { ev.preventDefault(); set(vol[k] + d) } }) });
    // игла включает и выключает свою пластинку, шар даёт вспышку и меняет цвета
    box.querySelectorAll('[data-arm]').forEach(b => b.onclick = () => { const i = +b.dataset.arm, live = i === (x > .5 ? 1 : 0); if (on && live) play(false); else { fade(i); if (!on) play(true) } });
    q('.dj-ball').onclick = () => { pulse = 2.2; cols.push(cols.shift()) };
    // пластинки: крутятся под бит, можно скретчить
    const recs = [...box.querySelectorAll('[data-rec]')].map((el, i) => {
      const R = { el, a: i * 40, v: 0, drag: null }; const ang = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI };
      el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); R.drag = ang(e); R.sc = 0; fade(i); boot(); A.resume() });
      el.addEventListener('pointermove', e => { if (R.drag === null) return; const n = ang(e); let d = n - R.drag; d = ((d + 540) % 360) - 180; R.a += d; R.drag = n; R.sc += Math.abs(d); if (R.sc > 14) { R.sc = 0; hiss(A.currentTime, 'bandpass', 500 + Math.min(2600, Math.abs(d) * 160), .45, .07) } });
      ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => R.drag = null)); return R
    });
    const bg = vCanvas(q('.dj-bg'), c), cols = ['255,60,140', '255,150,60', '60,200,230', '255,60,140', '255,150,60']; let now = -1; const mb = vCanvas(q('.dj-ball'), c), ballAt = { x: 0, y: 0, r: 60, n: 0 };
    c.loop((t, dt) => {
      while (A && marks.length && marks[0][0] <= A.currentTime) { const [, s, k] = marks.shift(); if (k) pulse = 1; now = s; pads.forEach(b => b.classList.toggle('now', +b.dataset.s === s)) }
      pulse *= Math.pow(.92, dt / 16.7); recs.forEach(r => { const tv = on ? bpm / 118 * .2 : 0; r.v += (tv - r.v) * .05; if (r.drag === null) r.a += r.v * dt; r.el.style.transform = `rotate(${r.a}deg)` });
      const g = bg.g, W = bg.W, H = bg.H, sp = c.still ? 0 : t; if (!(ballAt.n++ % 30)) { const a = q('.dj-ball').getBoundingClientRect(), b = q('.x-dj').getBoundingClientRect(); ballAt.x = a.left - b.left + a.width / 2; ballAt.y = a.top - b.top + a.height / 2; ballAt.r = a.width / 2 } const BX = ballAt.x, BY = ballAt.y;
      g.globalCompositeOperation = 'source-over'; const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#1c0626'); wall.addColorStop(.6, '#3a0c3c'); wall.addColorStop(1, '#12040f'); g.fillStyle = wall; g.fillRect(0, 0, W, H);
      // танцпол: плитки уходят в перспективу и вспыхивают под бит
      const fy = H * .56, beat = on ? (t / (60000 / bpm) | 0) : (t / 1100 | 0), RW = 9; for (let r = 0; r < RW; r++) { const y0 = fy + (H - fy) * (r / RW) ** 1.7, y1 = fy + (H - fy) * ((r + 1) / RW) ** 1.7, s0 = .5 + (y0 - fy) / (H - fy) * 1.5, s1 = .5 + (y1 - fy) / (H - fy) * 1.5, tw = W / 9; for (let k = -9; k < 9; k++) { const h = (k * 7 + r * 13 + beat * 5 + 400) % 11; const col = cols[(k + r + beat + 45) % 5]; g.fillStyle = `rgba(${col},${h < 3 ? .5 + pulse * .4 : h < 6 ? .2 : .07})`; g.beginPath(); g.moveTo(W / 2 + k * tw * s0 + 2, y0 + 1); g.lineTo(W / 2 + (k + 1) * tw * s0 - 2, y0 + 1); g.lineTo(W / 2 + (k + 1) * tw * s1 - 3, y1 - 2); g.lineTo(W / 2 + k * tw * s1 + 3, y1 - 2); g.fill() } }
      const hz = g.createLinearGradient(0, fy - 60, 0, fy + 150); hz.addColorStop(0, 'rgba(255,90,170,0)'); hz.addColorStop(.35, 'rgba(255,90,170,.3)'); hz.addColorStop(1, 'rgba(255,90,170,0)'); g.fillStyle = hz; g.fillRect(0, fy - 60, W, 210);
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + sp / 5200, len = Math.max(W, H) * 1.1, w = .05 + (i % 3) * .022, lg = g.createRadialGradient(BX, BY, ballAt.r * .8, BX, BY, len); lg.addColorStop(0, `rgba(${cols[i % 5]},${.34 + pulse * .3})`); lg.addColorStop(.6, `rgba(${cols[i % 5]},.05)`); lg.addColorStop(1, `rgba(${cols[i % 5]},0)`); g.fillStyle = lg; g.beginPath(); g.moveTo(BX, BY); g.lineTo(BX + Math.cos(a - w) * len, BY + Math.sin(a - w) * len); g.lineTo(BX + Math.cos(a + w) * len, BY + Math.sin(a + w) * len); g.fill() }
      for (let i = 0; i < 120; i++) { const an = i * 2.4 + sp / 7000, r = 90 + (i * 37 % 120) / 120 * W * .62, X = BX + Math.cos(an) * r, Y = BY + Math.sin(an) * r * .72; g.fillStyle = `rgba(${i % 3 ? '255,240,225' : cols[i % 5]},${(.28 + pulse * .5) * ((i % 5) / 5 + .25)})`; g.save(); g.translate(X, Y); g.rotate(an); g.fillRect(-7 - r / 130, -4, 14 + r / 65, 8); g.restore() }
      // сам шар: зеркальные плитки на сфере
      const bg2 = mb.g, R = mb.W / 2 - 3, X0 = mb.W / 2; bg2.clearRect(0, 0, mb.W, mb.H); const ROWS = 15; for (let r = 0; r < ROWS; r++) { const a0 = r / ROWS * Math.PI, a1 = (r + 1) / ROWS * Math.PI, nC = Math.max(6, Math.round(Math.sin((a0 + a1) / 2) * 30)); for (let k = 0; k < nC; k++) { const o0 = k / nC * 6.283 + sp / 2600, o1 = o0 + 6.283 / nC * .9, om = (o0 + o1) / 2; if (Math.cos(om) < -.05) continue; const am = (a0 + a1) / 2, nx = Math.sin(am) * Math.sin(om), ny = -Math.cos(am), nz = Math.sin(am) * Math.cos(om), li = Math.max(0, -nx * .5 - ny * .6 + nz * .6), fl = Math.sin(k * 12.9 + r * 7.7 + sp / 420) > .86 ? 1 : 0, p = (a, o) => [X0 + Math.sin(a) * Math.sin(o) * R, X0 - Math.cos(a) * R], cc = cols[(k * 3 + r) % 5].split(','), m = .24 + li * .75 + pulse * .15; bg2.fillStyle = fl ? '#fff' : `rgb(${cc.map(v => Math.min(255, (v * .42 + 120) * m) | 0)})`; const A = p(a0 + .012, o0), B2 = p(a0 + .012, o1), C2 = p(a1 - .018, o1), D2 = p(a1 - .018, o0); bg2.beginPath(); bg2.moveTo(...A); bg2.lineTo(...B2); bg2.lineTo(...C2); bg2.lineTo(...D2); bg2.fill() } }
      q('.dj-ch').style.setProperty('--p', pulse.toFixed(2));
    });
  }
};
