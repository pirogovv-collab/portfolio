/* =========================================================================
   ВЕРСИИ САЙТА ИЗ ПАСХАЛОК
   Каждая версия — отдельный сайт со своей механикой, а не перекраска:
   hacker — рабочий стол с окнами · arcade — платформер · disco — пульт диджея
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

/* ========================= ХАКЕР: рабочий стол ========================= */
VERSIONS.hacker = {
  html() {
    const W = (id, title, body) => `<section class="hk-win" data-win="${id}"><div class="hk-head"><span>${title}</span><button data-close="${id}" aria-label="${L('Закрыть окно', 'Close window')}">×</button></div><div class="hk-body">${body}</div></section>`;
    const apps = [['term', '>_', L('терминал', 'terminal')], ['files', '▤', L('проекты', 'projects')], ['about', '☰', 'about.txt'], ['mon', '◫', L('система', 'system')], ['plan', '⌁', L('процесс', 'process')], ['net', '◎', L('связь', 'contact')]];
    return `<div class="x-hk"><canvas class="hk-bg"></canvas><h1 class="hk-name">${vE(vName())}</h1>
    <nav class="hk-icons">${apps.map(([id, ic, n]) => `<button data-open="${id}"><i>${ic}</i>${n}</button>`).join('')}</nav>
    ${W('term', 'root@pirogov: ~', `<div class="hk-out" id="hkOut" aria-live="polite"></div><label class="hk-in"><span>root@pirogov:~$</span><input id="hkIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L('Команда', 'Command')}" placeholder="help"></label>`)}
    ${W('files', `~/projects — ${PROJECTS.length} ${L('объекта', 'items')}`, PROJECTS.map((p, i) => `<article class="hk-file"><a href="${vE(p.link)}" target="_blank" rel="noopener" style="background-image:url(${p.image || ''})" aria-label="${vE(p.title)}"></a><div><b>${vE(p.title)}.exe</b><p>${vE(p.text)}</p>${vLink(p, 'hk-run', L('[ запустить ]', '[ run ]'))}</div></article>`).join(''))}
    ${W('about', 'about.txt', ABOUT.map(a => `<div class="hk-kv"><span>${vE(a.k)}</span><p><b>${vE(a.t)}</b><br><i>${vE(a.d)}</i></p></div>`).join(''))}
    ${W('mon', L('монитор системы', 'system monitor'), `<canvas class="hk-graph"></canvas>${SERVICES.map(s => `<div class="hk-load"><span>${vE(s.title)}</span><i><b style="width:${s.lvl}%"></b></i><em>${s.lvl}%</em></div>`).join('')}`)}
    ${W('plan', 'process.log', STEPS.map((s, i) => `<div class="hk-step"><span>0${i + 1}:00</span><p><b>${vE(s.title)}</b><br><i>${vE(s.text)}</i></p></div>`).join(''))}
    ${W('net', L('открытые порты', 'open ports'), `<div class="hk-net">${vSoc('hk-soc')}</div>`)}
    <div class="hk-task">${apps.map(([id, ic, n]) => `<button data-task="${id}">${ic} <span>${n}</span></button>`).join('')}<time id="hkTime"></time></div></div>`;
  },
  init(box, c) {
    const root = box.querySelector('.x-hk'), wins = {}, $$ = s => box.querySelector(s);
    root.querySelectorAll('.hk-win').forEach(w => wins[w.dataset.win] = w);
    let z = 10;
    const marks = () => Object.keys(wins).forEach(k => { const t = $$(`[data-task="${k}"]`); t.classList.toggle('on', wins[k].classList.contains('open')); t.classList.toggle('top', +wins[k].style.zIndex === z && wins[k].classList.contains('open')) });
    const show = id => { const w = wins[id]; w.classList.add('open'); w.style.zIndex = ++z; Object.values(wins).forEach(x => x.classList.toggle('front', x === w)); marks(); if (id === 'term' && !c.phone()) $$('#hkIn').focus({ preventScroll: true }) };
    const hide = id => { wins[id].classList.remove('open'); const rest = Object.values(wins).filter(w => w.classList.contains('open')).sort((a, b) => b.style.zIndex - a.style.zIndex)[0]; if (rest) show(rest.dataset.win); marks() };
    // раскладка окон: терминал слева, проекты и монитор справа, остальные — поверх
    const place = () => {
      if (c.phone()) { Object.values(wins).forEach(w => w.style.cssText = `z-index:${w.style.zIndex}`); return }
      const W = innerWidth, H = innerHeight - 58, l = 124, g = 18, right = Math.max(400, Math.min(560, W * .36)), tw = W - l - right - g * 2;
      const set = (id, x, y, w, h) => Object.assign(wins[id].style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      set('term', l, g, tw, H * .74); set('files', l + tw + g, g, right, H * .58); set('mon', l + tw + g, g * 2 + H * .58, right, H * .42 - g * 3);
      set('about', l + tw * .3, H * .14, Math.min(560, W * .5), Math.min(H * .74, 540)); set('plan', l + tw * .2, H * .22, Math.min(560, W * .5), Math.min(H * .62, 440)); set('net', l + tw * .45, H * .3, Math.min(460, W * .5), 310);
    };
    place(); c.on(window, 'resize', place);
    ['mon', 'files', 'term'].forEach(show);
    root.querySelectorAll('[data-open]').forEach(b => b.onclick = () => show(b.dataset.open));
    root.querySelectorAll('[data-close]').forEach(b => b.onclick = e => { e.stopPropagation(); hide(b.dataset.close) });
    root.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { const id = b.dataset.task; b.classList.contains('top') && !c.phone() ? hide(id) : show(id) });
    Object.values(wins).forEach(w => {
      w.addEventListener('pointerdown', () => { if (+w.style.zIndex !== z) { w.style.zIndex = ++z; marks() } });
      const h = w.querySelector('.hk-head'); let d = null;
      h.addEventListener('pointerdown', e => { if (c.phone() || e.target.closest('button')) return; h.setPointerCapture(e.pointerId); d = [e.clientX - w.offsetLeft, e.clientY - w.offsetTop] });
      h.addEventListener('pointermove', e => { if (!d) return; w.style.left = Math.max(-w.offsetWidth + 90, Math.min(innerWidth - 90, e.clientX - d[0])) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 100, e.clientY - d[1])) + 'px' });
      ['pointerup', 'pointercancel'].forEach(ev => h.addEventListener(ev, () => d = null));
    });
    const clock = () => $$('#hkTime').textContent = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); clock(); c.every(clock, 1000);

    // --- терминал: всё печатается через одну очередь, поэтому ответы не перемешиваются
    const out = $$('#hkOut'), inp = $$('#hkIn'), queue = []; let busy = false;
    const pump = () => { if (busy) return; const q = queue.shift(); if (!q) return; busy = true; const d = document.createElement('div'); d.className = 'l-' + q.k; d.innerHTML = q.t; out.appendChild(d); out.scrollTop = 1e6; q.fn && q.fn(d); c.wait(() => { busy = false; pump() }, q.ms ?? 45) };
    const say = (t, k = 'o', ms, fn) => { queue.push({ t, k, ms, fn }); pump() };
    say('VP-OS 13.37 ' + L('— загрузка', '— booting'), 'm', 220); say(L('[ ok ] ядро · [ ok ] графика · [ ok ] кофе', '[ ok ] kernel · [ ok ] graphics · [ ok ] coffee'), 'm', 260);
    say(L('Привет! Я ', 'Hi! I am ') + vE(vName()) + ' — ' + vE(ME.role.toLowerCase()) + '.', 'b', 160);
    say(L('Введи команду или нажми на неё:', 'Type a command or tap one:'), 'o');
    const cmds = ['about', 'projects', 'skills', 'process', 'contact', 'hack', 'matrix', 'exit'];
    const menu = () => say(cmds.map(x => `<button data-cmd="${x}">${x}</button>`).join(' '), 'menu');
    menu();
    let boost = 0, hist = [], hi = 0;
    const RUN = {
      help: menu, ls: () => RUN.projects(), '?': menu,
      about: () => { show('about'); ABOUT.forEach(a => say(`${vE(a.k)}: <b>${vE(a.t)}</b>`)) },
      projects: () => { show('files'); PROJECTS.forEach((p, i) => say(`[${i + 1}] ${vLink(p, '', vE(p.title))} — ${vE(p.cat)}`)); say(L('open 1 — открыть в новой вкладке', 'open 1 — open in a new tab'), 'm') },
      open: a => { const p = PROJECTS[(parseInt(a) || 1) - 1]; if (!p) return say(L('такого проекта нет', 'no such project'), 'e'); say(L('открываю ', 'opening ') + vE(p.title) + '…'); open(p.link, '_blank', 'noopener') },
      skills: () => { show('mon'); SERVICES.forEach(s => { const n = Math.round(s.lvl / 5); say('█'.repeat(n) + '░'.repeat(20 - n) + ` ${s.lvl}% ${vE(s.title)}`) }) },
      process: () => { show('plan'); STEPS.forEach((s, i) => say(`${i + 1}. <b>${vE(s.title)}</b> — ${vE(s.text)}`)) },
      contact: () => { show('net'); ME.socials.forEach(s => say(`${vE(s.t)}: ${s.u ? `<a href="${vE(s.u)}" target="_blank" rel="noopener">${vE(s.u.replace(/^https?:\/\//, ''))}</a>` : vE(s.copy)}`)) },
      whoami: () => say(vE(vName())), date: () => say(new Date().toLocaleString('ru-RU')), coffee: () => say(L('☕ готово. продуктивность +42%', '☕ done. productivity +42%'), 'b'),
      sudo: () => say(L('ты и так root', 'you are already root'), 'b'), clear: () => { queue.length = 0; out.innerHTML = '' }, exit: () => switchSkin('classic'),
      matrix: () => { boost = 1; say('wake up…', 'b') },
      hack: () => { const names = ['firewall', 'proxy', 'mainframe']; names.forEach(n => say(`${n} <i class="hk-prog"><b></b></i>`, 'o', 900, d => requestAnimationFrame(() => requestAnimationFrame(() => d.querySelector('b').style.width = '100%')))); say(L('ACCESS GRANTED — шутка, это просто портфолио', 'ACCESS GRANTED — just kidding, it’s a portfolio'), 'b') },
    };
    const run = raw => { const [cmd, arg] = raw.trim().toLowerCase().split(/\s+/); if (!cmd) return; hist.push(raw); hi = hist.length; say('root@pirogov:~$ ' + vE(raw), 'c', 20); Object.hasOwn(RUN, cmd) ? RUN[cmd](arg) : say(L('не знаю команду «', 'unknown command “') + vE(cmd) + L('». help — список', '”. try help'), 'e') };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { run(inp.value); inp.value = '' } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(0, Math.min(hist.length, hi + (e.key === 'ArrowUp' ? -1 : 1))); inp.value = hist[hi] || '' } });
    out.addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) run(b.dataset.cmd) });

    // --- фон: цифровой дождь; после команды matrix — в полную силу
    let drops = []; const chars = '01アイウカキクサシスタチツナニ<>/{}';
    const bg = vCanvas(root.querySelector('.hk-bg'), c, o => { drops = Array.from({ length: Math.ceil(o.W / 18) }, () => Math.random() * -60); o.g.fillStyle = '#020603'; o.g.fillRect(0, 0, o.W, o.H) });
    const gr = vCanvas(root.querySelector('.hk-graph'), c), hst = Array.from({ length: 80 }, () => .4);
    let acc = 0, ga = 0;
    c.loop((t, dt) => {
      acc += dt; ga += dt;
      if (acc > 60) {
        acc = 0; const g = bg.g; g.fillStyle = 'rgba(2,6,3,.13)'; g.fillRect(0, 0, bg.W, bg.H); g.font = "15px 'JetBrains Mono',monospace";
        drops.forEach((y, i) => { if (!boost && i % 3) return; g.fillStyle = boost ? '#7dffa0' : 'rgba(80,190,110,.5)'; g.fillText(chars[Math.random() * chars.length | 0], i * 18, y * 18); drops[i] = y * 18 > bg.H && Math.random() > .96 ? 0 : y + 1 });
        if (c.still) acc = -1e9;
      }
      if (ga > 110) {
        ga = 0; hst.push(Math.max(.1, Math.min(.95, hst[hst.length - 1] + (Math.random() - .5) * .22))); hst.shift(); const g = gr.g; g.clearRect(0, 0, gr.W, gr.H); g.beginPath();
        hst.forEach((v, i) => g.lineTo(i / 79 * gr.W, gr.H - v * gr.H)); g.strokeStyle = '#7dffa0'; g.lineWidth = 1.5; g.stroke(); g.lineTo(gr.W, gr.H); g.lineTo(0, gr.H); g.fillStyle = 'rgba(125,255,160,.1)'; g.fill();
      }
    });
    c.every(() => { if (boost) boost = 0 }, 9000);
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
