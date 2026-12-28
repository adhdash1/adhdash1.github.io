// All page motion: GSAP and ScrollTrigger, with Lenis for smooth scrolling.
// The card stack and the velocity strips follow the ideas of React Bits'
// ScrollStack and ScrollVelocity, written here for plain GSAP.
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
// A reload starts at the top: the browser's remembered place would open on a later scene.
ScrollTrigger.clearScrollMemory('manual');

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const lenis = calm.matches ? null : new Lenis({ lerp: 0.11 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

export const toTop = () => lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
export const hold = on => lenis && (on ? lenis.stop() : lenis.start());

/* Everything pressed answers with a movement */
export function push(el, kind = 'press') {
  if (calm.matches || !el) return;
  if (kind === 'press') gsap.fromTo(el, { scale: 0.93 }, { scale: 1, duration: 0.7, ease: 'expo.out', clearProps: 'scale' });
  if (kind === 'hop') gsap.timeline().to(el, { y: -22, duration: 0.28, ease: 'power2.out' }).to(el, { y: 0, duration: 0.6, ease: 'power3.inOut' });
  if (kind === 'reveal') gsap.fromTo(el, { clipPath: 'inset(-20% 0 120% 0)', y: 40 }, { clipPath: 'inset(-20% 0 -20% 0)', y: 0, duration: 0.9, ease: 'expo.out' });
}

/* Between pages: the light dims, warm light passes, the next page comes up */
let moving = null;
export function crossfade(change) {
  if (calm.matches) { change(); return Promise.resolve(); }
  moving?.kill();
  return new Promise(done => {
    moving = gsap.timeline({ onComplete: () => { gsap.set('#cut', { visibility: 'hidden' }); done(); } })
      .set('#cut', { visibility: 'visible' })
      .to('#cut', { opacity: 1, duration: 0.32, ease: 'power2.out' })
      .fromTo('#cut i', { xPercent: 70, opacity: 0 }, { xPercent: -70, opacity: 1, duration: 0.95, ease: 'sine.inOut' }, 0.05)
      .add(change, 0.38)
      .to('#cut', { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 0.55);
  });
}

/* Scene layers follow the pointer, each by its own depth */
let layers = [];
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
  for (const l of layers) { l.x(-x * l.depth); l.y(-y * l.depth * 0.5); }
});

const rise = (targets, vars = {}) => gsap.from(targets, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, ...vars });

const setups = {
  home() {
    // One continuous shot: past her, through the drawings, then two dark scenes.
    // Times are parts of the scroll, from 0 to 1.
    const shot = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.5 } });
    shot
      .fromTo('.front', { scale: 1 }, { scale: 2.6, duration: 0.2, ease: 'power2.in' }, 0)
      .to('.hero .intro', { yPercent: -24, autoAlpha: 0, duration: 0.09 }, 0.02)
      .to('.stage > .by', { opacity: 0, duration: 0.05 }, 0.02)
      .fromTo('.screen', { opacity: 0 }, { opacity: 1, duration: 0.09 }, 0.09)
      .to('.front', { autoAlpha: 0, duration: 0.02 }, 0.18)
      .fromTo('.play', { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.05 }, 0.18)
      .to('.play', { autoAlpha: 0, scale: 1.25, duration: 0.05 }, 0.47)
      .fromTo('.ask', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 0.49)
      .fromTo('.ask picture', { scale: 1.3 }, { scale: 1, duration: 0.26 }, 0.49)
      .fromTo('.work', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 0.75)
      .fromTo('.work > img', { yPercent: 12, scale: 1.12 }, { yPercent: 0, scale: 1, duration: 0.2, ease: 'power1.out' }, 0.75)
      .to({}, { duration: 0.05 }, 0.95);
    // The drawings fly past the camera, one after another.
    $$('.tunnel img').forEach((img, i) => shot
      .fromTo(img, { z: -1900, opacity: 0 }, { z: 780, duration: 0.17, ease: 'none' }, 0.18 + i * 0.022)
      .to(img, { opacity: 1, duration: 0.05 }, 0.18 + i * 0.022)
      .to(img, { opacity: 0, duration: 0.02 }, 0.33 + i * 0.022));
    const rows = $$('.strip').map((row, i) => ({ row, at: 0, way: i % 2 ? 1 : -1 }));
    const roll = (time, delta) => rows.forEach(r => {
      const half = r.row.scrollWidth / 2;
      const speed = 46 + Math.min(900, Math.abs(lenis?.velocity ?? 0) * 26);
      r.at = (r.at + speed * delta / 1000) % half;
      r.row.style.transform = `translate3d(${r.way < 0 ? -r.at : r.at - half}px,0,0)`;
    });
    gsap.ticker.add(roll);
    rise('.end .circles li', { scrollTrigger: { trigger: '.end', start: 'top 60%' } });
    return () => gsap.ticker.remove(roll);
  },
  links() {
    gsap.from('.poster img', { scale: 1.12, opacity: 0, duration: 1.8, ease: 'expo.out', delay: 0.2 });
    gsap.from('.card', { y: 90, rotationX: -40, opacity: 0, transformOrigin: '50% 100%', duration: 1.2, stagger: 0.07, ease: 'expo.out', delay: 0.4, clearProps: 'transform,opacity' });
    // A card leans towards the pointer.
    const lean = e => {
      const card = e.target.closest?.('.card');
      for (const c of $$('.card')) if (c !== card && c.leans) { c.leans = false; gsap.to(c, { rotationX: 0, rotationY: 0, duration: 0.7, ease: 'expo.out' }); }
      if (!card || e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect(), x = (e.clientX - r.x) / r.width - 0.5, y = (e.clientY - r.y) / r.height - 0.5;
      card.leans = true;
      gsap.to(card, { rotationY: x * 16, rotationX: -y * 16, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    };
    addEventListener('pointermove', lean);
    return () => removeEventListener('pointermove', lean);
  },
  about() {
    gsap.from('.figure img', { yPercent: 14, scale: 1.12, duration: 2.2, delay: 0.3, ease: 'expo.out', transformOrigin: '50% 100%' });
    for (const row of $$('.facts div, .taste, .fun, .kitten')) rise(row, { scrollTrigger: { trigger: row, start: 'top 90%' } });
    gsap.from('.quote img', { yPercent: 22, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.quote', start: 'top bottom', end: 'top 10%', scrub: true } });
    gsap.fromTo('.lore .far', { scale: 1.04 }, { scale: 1.2, ease: 'none', scrollTrigger: { trigger: '.lore', scrub: true } });
    gsap.fromTo('.lore .village', { scale: 1.04 }, { scale: 1.36, ease: 'none', scrollTrigger: { trigger: '.lore', scrub: true } });
    const cards = $$('.chapter');
    cards.forEach((card, i) => {
      gsap.from($('.pic img', card), { scale: 1.25, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 75%' } });
      if (cards[i + 1]) gsap.fromTo($('.leaf', card), { filter: 'brightness(1)' }, { scale: 0.9, rotation: i % 2 ? 2.4 : -2.4, filter: 'brightness(.6)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 95%', end: 'top 15%', scrub: true } });
    });
  },
  gallery() {
    gsap.set('.works .shot', { clipPath: 'inset(100% 0 0 0)' });
    gsap.set('.works bdi', { opacity: 0 });
    ScrollTrigger.batch('.works li', { start: 'top 98%', once: true, onEnter: items => {
      gsap.to(items.map(i => $('.shot', i)), { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.inOut', stagger: 0.07 });
      gsap.from(items.map(i => $('img', i)), { scale: 1.3, duration: 1.7, ease: 'expo.out', stagger: 0.07 });
      gsap.to(items.map(i => $('bdi', i)), { opacity: 1, duration: 0.6, delay: 0.8, stagger: 0.07 });
    } });
  },
  credits() {
    $$('.credits dl > div').forEach(row => gsap.from(row, { opacity: 0, y: 70, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: row, start: 'top 96%' } }));
    gsap.fromTo('.world .far', { scale: 1.02 }, { scale: 1.16, ease: 'none', scrollTrigger: { trigger: '.credits', start: 'top top', end: 'bottom bottom', scrub: true } });
    gsap.fromTo('.world .village', { yPercent: 0 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.credits', start: 'top top', end: 'bottom bottom', scrub: true } });
    // The names roll like the end of a film until someone scrolls.
    const roll = setTimeout(() => lenis?.scrollTo('bottom', { duration: 48, easing: t => t }), 2600);
    const stop = () => { clearTimeout(roll); lenis?.scrollTo(lenis.scroll, { immediate: true }); off(); };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const off = () => events.forEach(n => removeEventListener(n, stop));
    events.forEach(n => addEventListener(n, stop, { passive: true }));
    return () => { clearTimeout(roll); off(); };
  },
  partners() {
    gsap.from('.envelope', { y: 160, opacity: 0, duration: 1.3, ease: 'expo.out', delay: 0.5 });
    openLetter(1.5);
  },
};

export function openLetter(delay = 0) {
  if (calm.matches) return;
  gsap.timeline({ delay })
    .fromTo('.envelope .flap', { rotationX: 0 }, { rotationX: 180, duration: 0.6, ease: 'power2.inOut' })
    .set('.envelope .flap', { zIndex: 0 })
    .fromTo('.envelope .seal', { scale: 1, opacity: 1 }, { scale: 1.4, opacity: 0, duration: 0.3 }, 0)
    .fromTo('.letter', { yPercent: 46 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.45);
}

let context, extra;
export function setPage(name) {
  extra?.();
  context?.revert();
  extra = undefined;
  layers = [];
  if (calm.matches) return;
  document.body.classList.add('moving');
  context = gsap.context(() => {
    extra = setups[name]?.();
  });
  layers = $$('[data-depth]').map(el => ({
    depth: Number(el.dataset.depth),
    x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
  }));
  ScrollTrigger.refresh();
}
export const refresh = () => calm.matches || ScrollTrigger.refresh();

/* The opening: her face in the dark, then the whole scene */
let drift;
export function closeUp() {
  gsap.set('.hero .intro > *, .hero .circles li', { opacity: 0 });
  gsap.set('#bar, #tabs', { opacity: 0 });
  gsap.set('.dim', { opacity: 1 });
  drift = gsap.fromTo('.cam', { scale: 1.75 }, { scale: 1.6, duration: 14, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.timeline()
    .from('.cam', { opacity: 0, duration: 1.8, ease: 'power2.inOut', clearProps: 'opacity' }, 0.1)
    .from('.credit > *', { y: 30, opacity: 0, duration: 1.4, stagger: 0.16, ease: 'expo.out' }, 1.3);
}
export function pullBack() {
  drift?.kill();
  return new Promise(done => gsap.timeline({ onComplete: done })
    .to('.credit', { opacity: 0, y: -30, duration: 0.6, ease: 'power2.in' }, 0)
    .to('.cam', { scale: 1, duration: 3.1, ease: 'power3.inOut', clearProps: 'transform' }, 0.1)
    .to('.dim', { opacity: 0, duration: 2.4, ease: 'power1.inOut' }, 0.4)
    .fromTo('.hero .intro > *', { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12, ease: 'expo.out', clearProps: 'transform,opacity' }, 2.1)
    .fromTo('.hero .circles li', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.06, ease: 'expo.out', clearProps: 'transform,opacity' }, 2.4)
    .to('#bar, #tabs', { opacity: 1, duration: 0.9, clearProps: 'opacity' }, 2.6));
}
