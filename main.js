{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Menu: plain on the first screen, floating pill after it
const nv = document.querySelector('nav.flat'), hero = document.querySelector('.hero');
if (nv && hero) new IntersectionObserver(e => nv.classList.toggle('flat', e[0].isIntersecting), { rootMargin: '-90px 0px 0px 0px' }).observe(hero);

// Rails: cards turn towards you as they reach the middle
for (const r of document.querySelectorAll('.rail')) {
  const cards = [...r.children]; let q = false;
  const turn = () => { q = false; if (still || !r.classList.contains('tilt')) return;
    const m = r.scrollLeft + r.clientWidth / 2;
    for (const k of cards) { const v = Math.max(-1, Math.min(1, (k.offsetLeft + k.offsetWidth / 2 - m) / (r.clientWidth * .55)));
      k.style.transform = `rotateY(${-v * 34}deg) translateZ(${-Math.abs(v) * 90}px)`; } };
  r.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(turn); } }, { passive: true });
  new ResizeObserver(turn).observe(r);
  const step = d => { const w = cards[1].offsetLeft - cards[0].offsetLeft; r.scrollBy({ left: d * w, behavior: still ? 'auto' : 'smooth' }); };
  for (const b of document.querySelectorAll(`[data-rail="${r.id}"]`)) b.onclick = () => step(+b.dataset.d);
  r.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
  if (r.dataset.start) r.scrollLeft = cards[+r.dataset.start].offsetLeft + cards[0].offsetWidth / 2 - r.clientWidth / 2;
}

// Filters for work samples and certificates
for (const f of document.querySelectorAll('.chips[data-for]')) f.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of f.children) x.setAttribute('aria-pressed', x === b);
  for (const i of document.getElementById(f.dataset.for).children) i.hidden = b.value === 'all' ? 'only' in i.dataset : i.dataset.k !== b.value;
};

// Work samples: a first page, then everything
const wk = document.getElementById('works'), mw = document.querySelector('.mw');
if (wk && mw) {
  // Order: the strongest works first (by cover file, 'articles' = the PU data stories), then other covers, then works without a cover
  const TOP = ['w-pangan', 'bis-2026', 'w-dtsen', 'bis-2025', 'w-politicisation', 'w-nihr', 'w-incident', 'articles', 'w-security', 'w-interview', 'w-rakor', 'w-onedata-policy'];
  const rank = c => {
    if ('only' in c.dataset) return 300;
    const i = c.querySelector('.cv img'); if (!i) return 200;
    const n = TOP.indexOf(c.dataset.k === 'article' ? 'articles' : i.getAttribute('src').split('/').pop().replace(/\.\w+$/, ''));
    return n < 0 ? 100 : n;
  };
  wk.append(...[...wk.children].sort((a, b) => rank(a) - rank(b)));
  wk.classList.add('short');
  mw.onclick = () => { wk.classList.remove('short'); mw.hidden = true; };
  document.querySelector('.chips[data-for=works]').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const all = b.value === 'all'; wk.classList.toggle('short', all); mw.hidden = !all; const n = document.getElementById('pknote'); if (n) n.hidden = b.value !== 'pkn'; const r = document.getElementById('arnote'); if (r) r.hidden = b.value !== 'article'; } });
}

// Photo viewer
const dl = document.querySelector('dialog');
if (dl) {
  for (const b of document.querySelectorAll('.wall button,.duo button,.post button')) b.onclick = () => { const i = b.querySelector('img');
    dl.querySelector('img').src = i.src; dl.querySelector('img').alt = i.alt; dl.querySelector('p').textContent = i.alt; dl.showModal(); };
  dl.onclick = e => { if (e.target === dl || e.target.tagName === 'BUTTON') dl.close(); };
}
}

// Explore My Journey: the 3D part loads only after the button is clicked
const jy = document.getElementById('journey');
if (jy) {
  const rest = [...document.body.children].filter(e => e !== jy && e.tagName !== 'SCRIPT');
  let opener, loaded, pushed;
  const leave = () => { if (pushed) history.back(); else close(); };
  const load = () => loaded || (loaded = new Promise(ok => { const s = document.createElement('script'); s.src = 'journey.js'; s.onload = s.onerror = ok; document.body.append(s); }));
  const close = go => {
    if (jy.hidden) return;
    if (window.journeyScene) window.journeyScene.stop();
    if (window.journeySound) window.journeySound.stop();
    jy.hidden = true; document.documentElement.style.overflow = ''; rest.forEach(e => { e.inert = false; });
    if (go) document.querySelector(go).scrollIntoView(); else if (opener) opener.focus({ preventScroll: true });
  };
  document.querySelectorAll('[data-journey]').forEach(b => b.addEventListener('click', async () => {
    opener = b; jy.hidden = false; document.documentElement.style.overflow = 'hidden'; rest.forEach(e => { e.inert = true; });
    if (window.journeySound) window.journeySound.play();
    try { history.pushState({ journey: 1 }, ''); pushed = true; } catch (e) { pushed = false; } jy.querySelector('.j-close').focus({ preventScroll: true });
    await load();
    if (jy.hidden) return;
    if (window.journeyScene) window.journeyScene.start(); else jy.classList.add('flat');
  }));
  jy.querySelector('.j-close').addEventListener('click', leave);
  addEventListener('popstate', () => close());
  jy.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const to = a.getAttribute('href'); close(to); try { history.replaceState(null, '', to); } catch (x) {} }));
  addEventListener('keydown', e => {
    if (jy.hidden) return;
    if (e.key === 'Escape') leave(); else if (window.journeyScene) window.journeyScene.key(e.key);
    if (e.key === 'Tab') { const f = [...jy.querySelectorAll('a,button')].filter(x => !x.disabled && !x.closest('[inert]') && x.offsetParent && getComputedStyle(x).visibility !== 'hidden'); const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });
}

// education and contact: play the entrance once, when the section comes into view
{
  const list = document.querySelectorAll('.ed,.ce');
  if (list.length && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const go = s => {
      s.classList.add('go');
      const n = s.querySelector('[data-n]');
      if (!n || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      const v = +n.dataset.n, t0 = performance.now() + 800;
      (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / 1100)); n.textContent = (v * (1 - (1 - p) ** 3)).toFixed(2); if (p < 1) requestAnimationFrame(f); })(performance.now());
    };
    const seen = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { seen.unobserve(x.target); go(x.target); } }), { threshold: 0.2 });
    list.forEach(s => seen.observe(s));
  }
}

// Entrance motion: [what, move]. Education and contact have their own, above.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const moves = [
    ['.ph .in>div', 'left'], ['.ph img', 'right'],
    ['.panel:not(.ed):not(.ce) h2,.panel:not(.ed):not(.ce) .lead,.chips,.gh,h3.gr,.jump,.ctl,.xw,.also,.nx a', 'up'],
    ['#caps>*', 'turn'], ['#jobs>*', 'deal'],
    ['.w .cv', 'open'], ['.w>:not(.cv)', 'up'],
    ['#certs li', 'row'], ['.post figure', 'pin'],
    ['.wall button', 'pop'], ['.nums>div', 'pop'], ['.duo>*', 'pop'],
    ['.tm>div,div.gr>div,.tl>div,.sv>div,.ds>div', 'up'],
    ['.area.r .pic', 'right'], ['.area:not(.r) .pic', 'left'], ['.area li,.how p', 'up'],
    ['.bar i', 'bar'], ['.nm', 'open'],
  ];
  const count = b => {
    const m = b.textContent.match(/^(\D*)(\d+(?:\.\d+)?)(\D*)$/); if (!m) return;
    const end = b.textContent, v = +m[2], dp = (m[2].split('.')[1] || '').length, t0 = performance.now();
    b.style.minWidth = b.offsetWidth + 'px';
    (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / 1100)); b.textContent = p < 1 ? m[1] + (v * (1 - (1 - p) ** 3)).toFixed(dp) + m[3] : end; if (p < 1) requestAnimationFrame(f); })(t0);
  };
  const io = new IntersectionObserver(es => {
    let n = 0;
    for (const { isIntersecting, target: e } of es) if (isIntersecting) {
      io.unobserve(e); e.style.setProperty('--a-wait', Math.min(n++, 8) * .07 + 's'); e.classList.add('a-on');
      const b = e.matches('.nums>div') && e.querySelector('b'); if (b) count(b);
    }
  }, { rootMargin: '0px 0px -5% 0px', threshold: .05 });
  for (const [what, move] of moves) for (const e of document.querySelectorAll(what)) if (!e.dataset.a && !e.closest('#journey,dialog,.ed,.ce')) { e.dataset.a = move; io.observe(e); }
}
