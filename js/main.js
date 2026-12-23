/* =========================================================
   AGRIAD — interactions & motion
   ========================================================= */
(() => {
gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none)').matches;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
const onView = (el, fn, margin = '-20% 0px') => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { rootMargin: margin }); io.observe(el); };
const img = (id, w = 1200, extra = '') => `assets/img/${id.replace('photo-', '')}-${w}${extra.includes('facearea') ? 'f' : ''}${extra.includes('h=800') ? 't' : ''}.jpg`;

/* ---------- smooth scroll ---------- */
let lenis;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const t = $(id); if (!t) return;
  e.preventDefault();
  closeMenu();
  lenis ? lenis.scrollTo(t, { offset: 0, duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' });
}));

/* ---------- preloader ---------- */
document.body.classList.add('is-loading');
const loader = $('#loader');
const num = $('#loaderNum');
const lgPaths = $$('.lg', loader);
lgPaths.forEach(p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
const loadTl = gsap.timeline({ paused: true });
loadTl
  .to(lgPaths[0], { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' })
  .to(lgPaths.slice(1, 3), { strokeDashoffset: 0, duration: .6, stagger: .1, ease: 'power2.out' }, '-=.35')
  .to(lgPaths.slice(3, 5), { strokeDashoffset: 0, duration: .5, stagger: .1, ease: 'power2.out' }, '-=.3')
  .to(lgPaths[5], { strokeDashoffset: 0, duration: .45, ease: 'power2.out' }, '-=.2');
const counter = { v: 0 };
const pageReady = new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r)));
const minTime = new Promise(r => setTimeout(r, reduce ? 200 : 1900));
loadTl.play();
gsap.to(counter, { v: 86, duration: 1.6, ease: 'power2.out', onUpdate: () => (num.textContent = Math.round(counter.v)) });
Promise.race([Promise.all([pageReady, minTime]), new Promise(r => setTimeout(r, 4500))]).then(() => {
  gsap.to(counter, {
    v: 100, duration: .4, ease: 'power1.out', onUpdate: () => (num.textContent = Math.round(counter.v)),
    onComplete: () => {
      gsap.timeline()
        .to('.loader__inner', { y: -40, opacity: 0, duration: .5, ease: 'power2.in' })
        .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=.1')
        .add(() => { loader.remove(); document.body.classList.remove('is-loading'); lenis && lenis.start(); }, '-=.35')
        .add(heroIntro, '-=.6');
    }
  });
});

/* ---------- cursor ---------- */
const cursor = $('#cursor'), dot = $('#cursorDot'), cLabel = $('#cursorLabel');
const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
if (!isTouch) {
  const cx = gsap.quickTo(cursor, 'x', { duration: .45, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: .45, ease: 'power3' });
  const dx = gsap.quickTo(dot, 'x', { duration: .08 });
  const dy = gsap.quickTo(dot, 'y', { duration: .08 });
  addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); });
  document.addEventListener('mouseover', e => {
    const lab = e.target.closest('[data-cursor]');
    const hov = e.target.closest('a,button,input,.acc,.tthumb');
    cursor.classList.toggle('is-label', !!lab);
    cLabel.textContent = lab ? lab.dataset.cursor : '';
    cursor.classList.toggle('is-hover', !lab && !!hov);
  });
}
$('#cropsTrack').dataset.cursor = 'Scroll ↓';
$('.tcard').dataset.cursor = 'Next →';

/* ---------- progress + nav ---------- */
gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
const nav = $('#nav');
let lastY = 0, menuOpen = false;
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: self => {
    const y = self.scroll();
    nav.classList.toggle('is-scrolled', y > 60);
    nav.classList.toggle('is-hidden', y > 600 && y > lastY && !menuOpen);
    lastY = y;
  }
});
const pill = $('#navPill'), hover = $('#navHover');
$$('a', pill).forEach(a => a.addEventListener('mouseenter', () => {
  hover.style.left = a.offsetLeft + 'px'; hover.style.width = a.offsetWidth + 'px'; hover.style.opacity = 1;
}));
pill.addEventListener('mouseleave', () => (hover.style.opacity = 0));

const burger = $('#burger'), mm = $('#mobileMenu');
function closeMenu() { menuOpen = false; burger.classList.remove('is-open'); mm.classList.remove('is-open'); }
burger.addEventListener('click', () => {
  menuOpen = !menuOpen; burger.classList.toggle('is-open', menuOpen); mm.classList.toggle('is-open', menuOpen);
  if (menuOpen) gsap.fromTo($$('a', mm), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, delay: .25, duration: .8, ease: 'expo.out' });
});

/* ---------- magnetic ---------- */
if (!isTouch) $$('.magnetic').forEach(el => {
  const xT = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' });
  const yT = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    xT((e.clientX - r.left - r.width / 2) * .3); yT((e.clientY - r.top - r.height / 2) * .35);
  });
  el.addEventListener('mouseleave', () => { xT(0); yT(0); });
});

/* ---------- HERO ---------- */
const heroSplit = new SplitText('.split-hero', { type: 'lines,chars', mask: 'lines', linesClass: 'split-line' });
gsap.set(heroSplit.chars, { yPercent: 110 });
gsap.set('.hero .reveal-up', { y: 30, opacity: 0 });
gsap.set('.hero__bg video', { scale: 1.35 });
function heroIntro() {
  gsap.timeline()
    .to('.hero__bg video', { scale: 1.15, duration: 2.6, ease: 'expo.out' }, 0)
    .to(heroSplit.chars, { yPercent: 0, duration: 1.3, stagger: .022, ease: 'expo.out' }, .1)
    .to('.hero .reveal-up', { y: 0, opacity: 1, duration: 1.1, stagger: .09, ease: 'expo.out' }, .45)
    .from('.nav > *', { y: -20, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out' }, .3)
    .add(() => typeLoop(), .9);
}
// hero parallax out
gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
  .to('.hero__bg', { yPercent: 18, ease: 'none' }, 0)
  .to('.hero__content', { yPercent: 25, opacity: 0, scale: .96, ease: 'none' }, 0);

/* typewriter placeholder */
const ph = $('#heroPh'), input = $('#heroInput'), form = $('#heroForm');
const places = ['Salinas Valley, California', 'Hollow Creek Farm, Wisconsin', 'Mendoza, Argentina', 'Punjab, India', 'Your farm address…'];
let typing = true;
async function typeLoop() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let i = 0;
  while (typing) {
    const s = places[i++ % places.length];
    for (let k = 0; k <= s.length; k++) { ph.textContent = s.slice(0, k); await wait(45 + Math.random() * 40); }
    await wait(1600);
    for (let k = s.length; k >= 0; k--) { ph.textContent = s.slice(0, k); await wait(18); }
    await wait(300);
  }
}
input.addEventListener('input', () => form.classList.toggle('has-value', input.value.length > 0));
form.addEventListener('submit', e => {
  e.preventDefault();
  const loc = input.value.trim() || 'Salinas Valley';
  $('#hrLoc').textContent = loc.split(',')[0];
  const hint = $('#heroHint'), res = $('#heroResult');
  hint.textContent = 'Reading 6 years of satellite imagery…';
  gsap.timeline()
    .fromTo('#heroBar', { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: 'power2.inOut' })
    .add(() => (hint.textContent = 'Done. Here is a preview of your field.'))
    .set(res, { display: 'block' })
    .fromTo(res, { y: 20, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: .9, ease: 'expo.out' })
    .from($$('.hr__grid div', res), { y: 14, opacity: 0, stagger: .08, duration: .7, ease: 'expo.out' }, '-=.6')
    .to('#heroBar', { opacity: 0, duration: .4 })
    .set('#heroBar', { scaleX: 0, opacity: 1 });
});

/* ---------- generic reveals ---------- */
$$('.split-lines').forEach(el => {
  const s = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
  gsap.from(s.lines, { yPercent: 110, duration: 1.3, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
});
gsap.utils.toArray('.reveal-up').filter(el => !el.closest('.hero')).forEach(el => {
  gsap.from(el, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
});
$$('.count').forEach(el => {
  const to = +el.dataset.to, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  const o = { v: 0 };
  ScrollTrigger.create({
    trigger: el, start: 'top 92%', once: true,
    onEnter: () => gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = pre + Math.round(o.v) + suf) })
  });
});

/* ---------- CHALLENGE ---------- */
const cw = new SplitText('.scrub-words', { type: 'words', wordsClass: 'w' });
gsap.to(cw.words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.challenge', start: 'top 70%', end: 'top 5%', scrub: true } });
gsap.fromTo('.clip-reveal', { clipPath: 'inset(12% 0 12% 12% round 0px)' }, { clipPath: 'inset(0% 0 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.challenge', start: 'top 85%', end: 'top 10%', scrub: true } });
gsap.to('.challenge .parallax-img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.challenge', start: 'top bottom', end: 'bottom top', scrub: true } });
const spark = $('.spark path'), sl = spark.getTotalLength();
gsap.set(spark, { strokeDasharray: sl, strokeDashoffset: sl });
gsap.timeline({ scrollTrigger: { trigger: '#statCard', start: 'top 92%' } })
  .from('#statCard', { y: 80, opacity: 0, rotate: 4, duration: 1.3, ease: 'expo.out' })
  .to(spark, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, '-=.8')
  .from('.stat-card__alert', { opacity: 0, x: -10, duration: .6 }, '-=.4');
gsap.to('#statCard', { y: -14, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });

/* ---------- PLATFORM BENTO ---------- */
gsap.from('.bento__card', { y: 80, opacity: 0, duration: 1.3, stagger: { each: .08, from: 'start' }, ease: 'expo.out', scrollTrigger: { trigger: '.bento', start: 'top 85%' } });
$$('.vc-lines path').forEach(p => {
  const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
  gsap.to(p, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.b2', start: 'top 80%' } });
});
gsap.from('.vc-nodes > *', { scale: 0, transformOrigin: 'center', stagger: .06, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: '.b2', start: 'top 80%' } });
if (!isTouch) $$('.bento__card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});
// sources: highlight tiles in sequence
const tiles = $$('.vs-tile'); let ti = 0;
setInterval(() => { tiles.forEach(t => t.classList.remove('is-on')); tiles[ti++ % tiles.length].classList.add('is-on'); }, 1100);
// automations: cycling stacked cards
const stk = $$('.vstk'); let order = [0, 1, 2];
function layoutStack() {
  order.forEach((k, pos) => {
    gsap.to(stk[k], { y: 16 + pos * 16, scale: 1 - pos * .06, opacity: 1 - pos * .3, zIndex: 3 - pos, duration: .8, ease: 'expo.out' });
  });
}
layoutStack();
setInterval(() => {
  const first = stk[order[0]];
  gsap.to(first, { y: -40, opacity: 0, duration: .45, ease: 'power2.in', onComplete: () => { order.push(order.shift()); gsap.set(first, { y: 60 }); layoutStack(); } });
}, 2400);

/* ---------- PRODUCTS ACCORDION ---------- */
const accs = $$('.acc'); let accI = 0, accTween, accHover = false;
function openAcc(i) {
  accI = i;
  accs.forEach((a, k) => a.classList.toggle('is-open', k === i));
  accTween && accTween.kill();
  $$('.acc__bar i').forEach(b => gsap.set(b, { scaleX: 0 }));
  accTween = gsap.to($('.acc__bar i', accs[i]), { scaleX: 1, duration: 4.5, ease: 'none', paused: accHover, onComplete: () => openAcc((i + 1) % accs.length) });
}
accs.forEach((a, k) => {
  a.addEventListener('click', () => openAcc(k));
  if (!isTouch) {
    let t;
    a.addEventListener('mouseenter', () => { clearTimeout(t); t = setTimeout(() => { if (k !== accI) openAcc(k); }, 90); });
    a.addEventListener('mouseleave', () => clearTimeout(t));
  }
});
$('#accordion').addEventListener('mouseenter', () => { accHover = true; accTween && accTween.pause(); });
$('#accordion').addEventListener('mouseleave', () => { accHover = false; accTween && accTween.resume(); });
onView($('#accordion'), () => openAcc(0));
gsap.from('.acc', { yPercent: 20, opacity: 0, stagger: .08, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#accordion', start: 'top 85%' } });

/* ---------- AGENT ---------- */
const scenarios = [
  {
    prompt: 'Plan my irrigation for this week',
    pills: ['Shift block B to night watering', 'Skip Thursday: 18mm rain forecast', 'Book the crew for Friday', 'Check pivot 4 pressure'],
    who: 'Weekly plan · 3 actions',
    body: 'Rain on Thursday covers most of the north blocks. I moved watering to nights and saved roughly <b>41,000 gallons</b>.',
    rows: [['Pivot 2 · Block B', 'Mon 22:00'], ['Drip line · Orchard east', 'Tue 05:30'], ['Crew · fence repair', 'Fri 08:00']]
  },
  {
    prompt: 'What are these yellow spots on my soybeans?',
    pills: ['Compare with satellite stress map', 'Check nearby outbreak reports', 'Recommend treatment', 'Send drone to field 7'],
    who: 'Diagnosis · 92% confidence',
    body: 'This looks like <b>early Septoria brown spot</b>. It shows up in 3 zones on today\u2019s map. A targeted spray covers just 14% of the field.',
    rows: [['Zone 7A · 12 acres', 'Spray Wed'], ['Zone 7C · 6 acres', 'Spray Wed'], ['Re‑scan field 7', 'Sat']]
  },
  {
    prompt: 'Should I sell my corn now or store it?',
    pills: ['Forecast my final tonnage', 'Compare storage vs. spot price', 'Show basis trends', 'Draft a forward contract'],
    who: 'Market plan · 2 options',
    body: 'Storing 60% until March adds about <b>$38 per acre</b> after storage costs. Selling the rest now covers your input loan.',
    rows: [['Sell now · 40%', '$4.62/bu'], ['Store · 60% until Mar', '$5.05/bu est.'], ['Net gain vs. selling all', '+$38/ac']]
  }
];
const chatText = $('#chatText'), chatPills = $('#chatPills'), chatAns = $('#chatAnswer');
const feats = $$('.af');
let agentK = 0, agentTl, agentBar, agentStarted = false;
function runAgent(k) {
  agentK = k;
  feats.forEach((f, i) => f.classList.toggle('is-active', i === k));
  $$('.agent__bg').forEach((b, i) => b.classList.toggle('is-on', i === k));
  agentBar && agentBar.kill();
  $$('.af__bar i').forEach(b => gsap.set(b, { scaleX: 0 }));
  agentTl && agentTl.kill();
  const sc = scenarios[k];
  chatText.textContent = ''; chatPills.innerHTML = ''; chatAns.style.display = 'none';
  const pills = sc.pills.map(p => { const el = document.createElement('span'); el.className = 'pill'; el.textContent = p; chatPills.appendChild(el); return el; });
  chatAns.innerHTML = `<div class="ans__head"><span class="pulse"></span><b>Agriad Agent</b> · ${sc.who}</div><div class="ans__body">${sc.body}</div><div class="ans__rows">${sc.rows.map(r => `<div class="ans__row"><b>${r[0]}</b><span>${r[1]}</span></div>`).join('')}</div>`;
  const typed = { n: 0 };
  agentTl = gsap.timeline({ onComplete: () => runAgent((k + 1) % scenarios.length) });
  agentTl
    .to(typed, { n: sc.prompt.length, duration: sc.prompt.length * .022, ease: 'none', onUpdate: () => (chatText.textContent = sc.prompt.slice(0, Math.round(typed.n))) }, .2)
    .fromTo(pills, { y: 16, opacity: 0, filter: 'blur(6px)' }, {
      y: 0, opacity: (i) => [1, 1, .55, .2][i], filter: (i) => `blur(${[0, 0, 1.5, 4][i]}px)`, stagger: .08, duration: .45, ease: 'expo.out'
    }, '+=.1')
    .add(() => { const b = $('.chat__send'); b.classList.remove('is-fire'); void b.offsetWidth; b.classList.add('is-fire'); }, '+=1')
    .to(pills, { y: -10, opacity: 0, filter: 'blur(8px)', stagger: .03, duration: .25, ease: 'power2.in' }, '+=.1')
    .add(() => (chatPills.innerHTML = ''))
    .set(chatAns, { display: 'block' })
    .fromTo(chatAns, { y: 24, opacity: 0, scale: .97 }, { y: 0, opacity: 1, scale: 1, duration: .55, ease: 'expo.out' })
    .from($$('.ans__row', chatAns), { x: -14, opacity: 0, stagger: .06, duration: .4, ease: 'expo.out' }, '-=.35')
    .to({}, { duration: 2.6 });
  agentBar && agentBar.kill();
  agentBar = gsap.to($('.af__bar i', feats[k]), { scaleX: 1, duration: agentTl.duration(), ease: 'none' });
}
feats.forEach((f, i) => f.addEventListener('click', () => runAgent(i)));
onView($('#agentStage'), () => { if (!agentStarted) { agentStarted = true; runAgent(0); } });
gsap.from('#agentStage', { clipPath: 'inset(10% 10% 10% 10% round 40px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '#agentStage', start: 'top 85%' } });

/* ---------- CROPS: pinned horizontal scroll ---------- */
const track = $('#cropsTrack'), crops = $$('.crop');
function cropDist() {
  const first = crops[0], last = crops[crops.length - 1];
  const startX = innerWidth / 2 - (first.offsetLeft + first.offsetWidth / 2);
  const endX = innerWidth / 2 - (last.offsetLeft + last.offsetWidth / 2);
  return { startX, endX };
}
gsap.set(track, { x: () => cropDist().startX });
const cropTween = gsap.fromTo(track, { x: () => cropDist().startX }, {
  x: () => cropDist().endX, ease: 'none',
  scrollTrigger: {
    trigger: '.crops', pin: '.crops__pin', start: 'top top', end: () => '+=' + Math.abs(cropDist().endX - cropDist().startX) * 1.1,
    scrub: .8, invalidateOnRefresh: true,
    onUpdate: self => { gsap.set('#cropsBar', { scaleX: self.progress }); scaleCrops(); }
  }
});
function scaleCrops() {
  const c = innerWidth / 2;
  crops.forEach(card => {
    const r = card.getBoundingClientRect();
    const d = Math.abs(r.left + r.width / 2 - c);
    const k = Math.max(0, 1 - d / (innerWidth * .45));
    const s = .86 + k * .24;
    gsap.set(card, { scale: s });
    gsap.set($('img', card), { scale: 1.25 - k * .15, xPercent: ((r.left + r.width / 2 - c) / innerWidth) * -12 });
    card.classList.toggle('is-center', d < r.width * .5);
  });
}
scaleCrops();
addEventListener('resize', scaleCrops);

/* ---------- PEOPLE ---------- */
$$('.pw-col').forEach(col => {
  gsap.fromTo(col, { y: -+col.dataset.speed }, { y: +col.dataset.speed * 1.6, ease: 'none', scrollTrigger: { trigger: '.people', start: 'top bottom', end: 'bottom top', scrub: true } });
});
gsap.from('.pw-col img', { scale: 0, rotate: -10, opacity: 0, stagger: { each: .05, from: 'random' }, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.people', start: 'top 70%' } });
const team = [
  ['photo-1599139497043-042b5c90db45', 'Mateo Ferreyra', 'Field agronomist · Mendoza, AR'],
  ['photo-1617490439585-b855defbe904', 'Walt Hendricks', 'Row‑crop specialist · Iowa, US'],
  ['photo-1612203304476-2ed23c55b5b9', 'Priya Raman', 'Soil scientist · Punjab, IN'],
  ['photo-1601921570063-28d2d3bf5b4d', 'Jonas Albrecht', 'Viticulture lead · Mosel, DE'],
  ['photo-1544005313-94ddf0286df2', 'Maya Okafor', 'Irrigation engineer · Western Cape, ZA']
];
let pfI = 0;
const pfImg = $('#pfImg'), pfName = $('#pfName'), pfRole = $('#pfRole');
team.forEach(t => { const i = new Image(); i.src = img(t[0], 600, '&fit=facearea&facepad=2.6&h=600'); });
setInterval(() => {
  pfI = (pfI + 1) % team.length; const t = team[pfI];
  gsap.timeline()
    .to('.pf__img', { scale: .9, rotate: -4, duration: .35, ease: 'power2.in' })
    .to('.pf__tag', { y: 10, opacity: 0, duration: .25 }, 0)
    .add(() => { pfImg.src = img(t[0], 600, '&fit=facearea&facepad=2.6&h=600'); pfName.textContent = t[1]; pfRole.textContent = t[2]; })
    .to('.pf__img', { scale: 1, rotate: 0, duration: .9, ease: 'elastic.out(1,.55)' })
    .to('.pf__tag', { y: 0, opacity: 1, duration: .5, ease: 'expo.out' }, '-=.7');
}, 3200);
gsap.from('.people__feature', { scale: .6, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.people', start: 'top 60%' } });

/* ---------- STORIES ---------- */
const stories = [
  { img: 'photo-1791395026476-b376342180f5', stat: '+18% yield', sub: 'on the same acres, first season', quote: '“We used to find problems at harvest. Now Agriad finds them while we can still fix them.”', name: 'Anna Kessler', role: 'Owner, Hollow Creek Dairy · Wisconsin', farm: 'Hollow Creek' },
  { img: 'photo-1743585497049-7f7cd13daf78', stat: '31% less water', sub: 'across 2,400 acres of rice paddies', quote: '“The agent tells my whole co‑op when to flood and when to wait. It feels like the field talks back.”', name: 'Nguyen Van Thanh', role: 'Chair, Mekong Delta Rice Co‑op · Vietnam', farm: 'Mekong Co‑op' },
  { img: 'photo-1761839258623-e232e15f7ff3', stat: '9 days earlier', sub: 'apple scab detection vs. scouting', quote: '“We sprayed 3 blocks instead of 30. That paid for Agriad in its first month.”', name: 'Ruth & Daniel Ochoa', role: 'Growers, Ridgeline Orchards · Washington', farm: 'Ridgeline' },
  { img: 'photo-1776893787710-6ccfe9b97dd2', stat: '$212k saved', sub: 'in fertilizer over two seasons', quote: '“My grandfather farmed by feel. I still do. I just get a second opinion every morning now.”', name: 'Tom Whitaker', role: 'Rancher, Bluestem Grains · Kansas', farm: 'Bluestem' },
  { img: 'photo-1758524052101-db20bc203b41', stat: '+24% per m²', sub: 'tomato output with auto‑climate', quote: '“Every bay runs its own recipe now. Our growers spend their time on plants, not dashboards.”', name: 'Femke de Vries', role: 'Head grower, Greenleaf Glasshouses · NL', farm: 'Greenleaf' }
];
stories.forEach(s => { new Image().src = img(s.img, 900); });
let sI = 0, sTimer;
const thumbs = $$('.tthumb'), dotsWrap = $('#tdots');
stories.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Story ' + (i + 1)); b.onclick = () => showStory(i); dotsWrap.appendChild(b); });
function paintThumbs() {
  thumbs.forEach(t => {
    const s = stories[(sI + +t.dataset.go + stories.length * 3) % stories.length];
    $('img', t).src = img(s.img, 300, '&h=800');
  });
  $$('button', dotsWrap).forEach((d, i) => d.classList.toggle('is-active', i === sI));
}
function fillStory() {
  const s = stories[sI];
  $('#tImg').src = img(s.img, 900); $('#tImg').alt = s.name;
  $('#tStat').textContent = s.stat; $('#tSub').textContent = s.sub; $('#tQuote').textContent = s.quote;
  $('#tName').textContent = s.name; $('#tRole').textContent = s.role; $('#tFarm').textContent = s.farm;
}
function showStory(i, dir = 1) {
  if (i === sI) return;
  sI = (i + stories.length) % stories.length;
  clearTimeout(sTimer);
  gsap.timeline({ onComplete: () => (sTimer = setTimeout(() => showStory(sI + 1), 6500)) })
    .to('.tcard__text > *', { y: -16, opacity: 0, stagger: .04, duration: .35, ease: 'power2.in' })
    .to('#tImg', { scale: 1.08, opacity: 0, duration: .4, ease: 'power2.in' }, 0)
    .to('.tthumb', { y: dir * 20, opacity: 0, stagger: .04, duration: .3 }, 0)
    .add(() => { fillStory(); paintThumbs(); })
    .fromTo('#tImg', { clipPath: 'inset(0 0 0 100%)', scale: 1.15, opacity: 1 }, { clipPath: 'inset(0 0 0 0%)', scale: 1, duration: 1.1, ease: 'expo.out' })
    .fromTo('.tcard__text > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .9, ease: 'expo.out' }, '<.1')
    .to('.tthumb', { y: 0, opacity: 1, stagger: .05, duration: .7, ease: 'expo.out' }, '<');
}
fillStory(); paintThumbs();
thumbs.forEach(t => t.addEventListener('click', () => showStory(sI + +t.dataset.go, Math.sign(+t.dataset.go))));
$('.tcard').addEventListener('click', () => showStory(sI + 1));
onView($('#tcar'), () => (sTimer = setTimeout(() => showStory(sI + 1), 6000)));
gsap.from('.tcard', { y: 120, rotateX: 18, opacity: 0, transformPerspective: 1200, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '#tcar', start: 'top 85%' } });
gsap.from('.tthumb', { scale: .3, opacity: 0, stagger: { each: .08, from: 'center' }, duration: 1.1, ease: 'back.out(1.7)', scrollTrigger: { trigger: '#tcar', start: 'top 80%' } });
gsap.from('.metric', { y: 50, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.metrics', start: 'top 88%' } });
onView($('.metrics'), () => $$('.metric').forEach((m, i) => setTimeout(() => m.classList.add('is-in'), i * 150)), '0px');

gsap.from('.footer__word', { yPercent: 40, opacity: 0, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.footer__word', start: 'top 95%' } });
gsap.from('.footer__cols > div', { y: 30, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

addEventListener('load', () => ScrollTrigger.refresh());
})();

/* Hero video: keep it looping, pause off-screen to save battery */
(() => {
  const v = document.querySelector('.hero__video');
  if (!v) return;
  v.muted = true;
  const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  play();
  v.addEventListener('ended', () => { v.currentTime = 0; play(); });
  new IntersectionObserver(([e]) => e.isIntersecting ? play() : v.pause()).observe(v);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
})();
