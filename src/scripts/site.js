import { pickBeer } from './finder.js';
import { checkEntry, dobFrom } from './gate.js';

const root = document.documentElement;

// Age gate. A pass is remembered for 30 days; storage can be blocked, so every access is guarded.
const gate = document.getElementById('gate');
if (gate) {
  const form = document.getElementById('gate-form');
  const msg = document.getElementById('gate-msg');
  const focusable = () => [...gate.querySelectorAll('input, select, button')];
  const close = () => {
    root.classList.add('gate-ok');
    root.classList.remove('gate-open');
    gate.hidden = true;
  };
  if (root.classList.contains('gate-ok')) close();
  else {
    root.classList.add('gate-open');
    focusable()[0]?.focus();
    // Keep keyboard focus inside the gate while it is open.
    gate.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const els = focusable();
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  // Date of birth parts: jump to the next box once a part is full.
  form.querySelectorAll('.dob input').forEach((el, i, all) => el.addEventListener('input', () => {
    el.value = el.value.replace(/\D/g, '');
    if (el.value.length >= el.maxLength && all[i + 1]) all[i + 1].focus();
  }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dob = dobFrom(form.dobDay.value, form.dobMonth.value, form.dobYear.value);
    const error = checkEntry(dob, form.state.value, new Date());
    msg.textContent = error;
    msg.hidden = !error;
    if (error) return;
    try { localStorage.setItem('rw-age-ok', String(Date.now())); } catch {}
    close();
  });
}

// Copy buttons: the clipboard can be refused, so fall back to selecting the text.
document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', () => {
  const select = () => {
    const range = document.createRange();
    range.selectNodeContents(btn.previousElementSibling.querySelector('.v'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    btn.textContent = 'Selected';
  };
  const done = () => {
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
  };
  try { navigator.clipboard.writeText(btn.dataset.copy).then(done, select); } catch { select(); }
}));

// Portraits settle as they scroll in.
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) e.target.classList.add('seen');
}), { threshold: 0.25 });
document.querySelectorAll('.beer, .p-taste').forEach((el) => seen.observe(el));

// Sections rise and settle as they scroll in, the Apple way. Reduced motion skips it.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  root.classList.add('reveal-on');
  const rise = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('seen'); rise.unobserve(e.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('main > section').forEach((el) => rise.observe(el));
}

// The nav marks the section in view.
const links = [...document.querySelectorAll('nav.top ul a[href^="#"]')];
const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => a.setAttribute('aria-current', a.hash === `#${e.target.id}`));
}), { rootMargin: '-45% 0px -50% 0px' });
links.forEach((a) => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });

// The phone menu closes after a pick, on Escape or on a tap outside it.
const menu = document.getElementById('menu');
if (menu) {
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
}

// Pick your dog: score the answers, show one match card, offer to share it.
const quiz = document.getElementById('quiz');
const match = document.getElementById('match');
if (quiz && match) {
  const cards = [...match.querySelectorAll('.match-card')];
  // Phones show one question at a time. The other fieldsets are disabled, which hides them (CSS) and
  // skips their required check; :checked still finds their answers on submit.
  const steps = [...quiz.querySelectorAll('fieldset')];
  const label = quiz.querySelector('.q-label');
  const back = quiz.querySelector('.quiz-back');
  const phone = matchMedia('(max-width: 880px)');
  let step = 0;
  const show = (i, focus = false) => {
    step = i;
    quiz.classList.toggle('step', phone.matches);
    steps.forEach((f, k) => { f.disabled = phone.matches && k !== i; });
    back.hidden = !phone.matches || i === 0;
    label.textContent = phone.matches && i < steps.length - 1 ? 'Next' : 'Find my dog';
    if (focus) steps[i].querySelector('legend').focus({ preventScroll: true });
  };
  show(0);
  phone.addEventListener('change', () => show(step));
  back.addEventListener('click', () => show(step - 1, true));
  // A tap moves on by itself. Arrow keys also fire a click, with detail 0, so keyboard users move on with Next.
  steps.forEach((f, k) => f.addEventListener('click', (e) => {
    if (!phone.matches || k === steps.length - 1 || !e.target.closest('label') || !e.detail) return;
    setTimeout(() => { if (step === k) show(k + 1, true); }, 250);
  }));
  quiz.addEventListener('submit', (e) => {
    e.preventDefault();
    if (phone.matches && step < steps.length - 1) { show(step + 1, true); return; }
    const answers = [...quiz.querySelectorAll('input:checked')].map((i) => i.value);
    const id = pickBeer(answers, cards.map((c) => c.dataset.beer));
    cards.forEach((c) => { c.hidden = c.dataset.beer !== id; });
    document.dispatchEvent(new CustomEvent('rw:quiz', { detail: id }));
    quiz.hidden = true;
    match.hidden = false;
    match.scrollIntoView({ behavior: 'smooth', block: 'start' });
    match.querySelector('.match-card:not([hidden]) h3').focus({ preventScroll: true });
  });
  match.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.classList.contains('again')) {
      quiz.reset();
      show(0);
      match.hidden = true;
      quiz.hidden = false;
      quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
      quiz.querySelector('input').focus({ preventScroll: true });
      return;
    }
    const url = `${location.origin}${location.pathname}#finder`;
    const text = `${btn.dataset.share} ${url}`;
    const label = btn.textContent;
    try {
      if (navigator.share) await navigator.share({ text });
      else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    } catch { /* the visitor closed the share sheet */ }
    btn.textContent = label;
  });
}

// Phone beer carousel: light the dot for the card in view.
const track = document.getElementById('swipe-track');
if (track) {
  const dots = [...document.querySelectorAll('.swipe-dots i')];
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / track.firstElementChild.offsetWidth);
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  }, { passive: true });
}

// Looping videos: play only while visible, never autoplay for reduced motion, pause button for everyone.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.vblock').forEach((box) => {
  const v = box.querySelector('video');
  const btn = box.querySelector('.vtoggle');
  let userPaused = still;
  const sync = () => { box.classList.toggle('paused', v.paused); btn.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); };
  v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
  btn.addEventListener('click', () => { if (v.paused) { userPaused = false; v.play(); } else { userPaused = true; v.pause(); } });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !userPaused) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.35 }).observe(box);
});

// Gold follows the eye: a Rottweiler photo is full gold at the middle of the screen and fades back to grey
// as it scrolls away. The CSS filter functions stay in the same order, so every step is a smooth blend.
// At g = 1 the chain matches the #gold-tint duotone (fitted to within 1.4% on a grey ramp).
const DOGS = 'img[src*="/img/guardian-"], img[src*="/img/runner-"], img[src*="/img/bite-"], img[src*="/img/sunbather-"], img[src*="/img/watch-"], img[src*="/img/pub."], img[src*="/gallery/dog-"], .hero-dog';
const OUTLINE = ' drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 0 28px rgba(255,255,255,.18))';
const goldFilter = (g) => `grayscale(1) brightness(${(1 - 0.3 * g).toFixed(3)}) sepia(${g.toFixed(3)}) saturate(${(1 + 1.25 * g).toFixed(3)}) hue-rotate(${(-2 * g).toFixed(2)}deg) brightness(${(1 - 0.1 * g).toFixed(3)}) contrast(${(1.06 - 0.11 * g).toFixed(3)})`;
const dogs = [...document.querySelectorAll(DOGS)];
if (dogs.length) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const last = new Map();
  const paint = () => {
    const mid = innerHeight / 2;
    for (const el of dogs) {
      const r = el.getBoundingClientRect();
      let g = 1;
      if (!still) {
        const d = Math.abs((r.top + r.bottom) / 2 - mid) / (innerHeight * 0.55);
        g = Math.min(1, Math.max(0, 1 - d));
        g = g * g * (3 - 2 * g); // ease in and out
      }
      if (Math.abs((last.get(el) ?? -1) - g) < 0.01) continue;
      last.set(el, g);
      el.style.filter = goldFilter(g) + (el.classList.contains('hero-dog') ? OUTLINE : '');
    }
  };
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  paint();
}
