import { setMusic, isOn, onChange } from './music.js';
import { air } from './air.js';
import { countPage, countPress } from './count.js';
import { calm, closeUp, crossfade, hold, openLetter, pullBack, push, refresh, setPage, toTop } from './motion.js';

const $ = (selector, root = document) => root.querySelector(selector);
const read = path => fetch(path).then(r => { if (!r.ok) throw new Error(path + ' ' + r.status); return r; });
const json = name => read(`content/${name}.json`).then(r => r.json());
const esc = value => String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${esc(name)}"/></svg>`;
// Artist names are never translated, by us or by the browser.
const name = text => `<bdi translate="no" class="notranslate">${esc(text)}</bdi>`;
const outside = url => /^https?:/.test(url) ? 'target="_blank" rel="noopener"' : '';

const ROUTES = { home: 'home', links: 'link', about: 'cat', gallery: 'art', credits: 'credits', partners: 'deal' };

const [texts, linkData, works, credits, partners] = await Promise.all(
  ['text', 'links', 'gallery', 'credits', 'partners'].map(json));
$('#icons').innerHTML = await read('assets/icons/icons.svg').then(r => r.text());

const links = linkData.links.filter(l => l.url || linkData.showMissing);
const hasPartners = partners.email || partners.codes.length || linkData.showMissing;
const routes = Object.keys(ROUTES).filter(r => r !== 'partners' || hasPartners);

let lang = 'ar';
try { if (localStorage.getItem('lang') === 'en') lang = 'en'; } catch {}
let t = texts[lang];
const route = () => routes.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';

/* ---------- Pieces ---------- */

// The painted village at night: four layers, so each can move at its own depth.
const world = () => {
  const src = layer => `assets/scene/${layer}-night.webp`;
  return `<div class="world"><img class="sky" src="${src('sky')}" alt=""><img class="far" data-depth="14" src="${src('far')}" alt="">
    <img class="village" data-depth="30" src="${src('village')}" alt="">
    <picture><source media="(max-aspect-ratio: 1/1)" srcset="${src('near-tall')}"><img class="near" data-depth="64" src="${src('near')}" alt=""></picture></div>`;
};
const title = text => `<h1 class="title">${esc(text)}</h1>`;
const by = artist => `<small class="by">${name(artist)}</small>`;
// A shop with Ash's discount code: the name opens the shop, the code copies.
const deal = c => `<div class="deal">${c.url
  ? `<a href="${esc(c.url)}" ${outside(c.url)}>${icon('shop')}<strong>${esc(c[lang] || c.brand)}</strong></a>`
  : `<span>${icon('shop')}<strong>${esc(c[lang] || c.brand)}</strong></span>`}
  <button type="button" data-do="copy" data-copy="${esc(c.code)}" aria-label="${esc(t.copy + ' ' + c.code)}"><small>${esc(t.code)}</small><bdi translate="no">${esc(c.code)}</bdi>${icon('copy')}</button></div>`;
const circles = () => `<ul class="circles">${links.map(l => `<li><a href="${esc(l.url || '#links')}" ${outside(l.url)}><i>${icon(l.icon)}</i><span>${esc(l[lang])}</span></a></li>`).join('')}</ul>`;
const moving = (file, still, alt) => `<picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/scene/${still}.webp"><img src="assets/scene/${file}.webp" alt="${esc(alt)}" width="500" height="604"></picture>`;
const haze = '<div class="haze"></div>';
const missing = text => `<small class="missing">${esc(text)}</small>`;

/* ---------- Pages ---------- */

const pages = {
  home: () => {
    const h = t.home;
    const strip = list => `<div class="belt"><div class="strip">${[...list, ...list].map(w => `<img src="assets/gallery/${esc(w.file)}-s.webp" alt="" width="${w.w}" height="${w.h}">`).join('')}</div></div>`;
    const flying = works.filter((_, i) => i % 4 === 2).slice(0, 9);
    return `
    <section class="hero"><div class="stage">
      <div class="tunnel" aria-hidden="true">${flying.map((w, i) => `<img class="t${i}" src="assets/gallery/${esc(w.file)}-s.webp" alt="" width="${w.w}" height="${w.h}">`).join('')}</div>
      <h2 class="line play">${esc(h.play)}</h2>
      <div class="line ask"><picture><source media="(max-width: 1080px)" srcset="assets/scene/room-s.webp"><img src="assets/scene/room.webp" alt=""></picture>
        <div><h2>${esc(h.ask[0])}</h2><p>${esc(h.ask[1])}</p></div>${by('miraj_samee')}</div>
      <div class="line work">${haze}<img src="assets/scene/peace-lit.webp" alt="" width="1214" height="1226">
        <div><h2>${esc(h.work[0])}</h2><a class="button" href="${partners.email ? 'mailto:' + esc(partners.email) : '#links'}">${icon('mail')}${esc(h.work[1])}</a></div>${by('Arabella_std')}</div>
      <div class="front"><div class="cam"><div class="haze" data-depth="12"></div><img class="star" data-depth="-16" src="assets/scene/wave-lit.webp" alt="" width="1506" height="1426"></div><div class="veil"></div><div class="dim"></div><div class="screen"></div></div>
      <div class="intro">
        <h1>${esc(t.name)}</h1>
        <p>${esc(t.intro)} <a href="#about">${esc(t.introMore)}</a></p>
        ${circles()}
        ${partners.codes.filter(c => c.home).map(deal).join('')}
      </div>
      ${by('ukemiart')}
    </div></section>
    <section class="showcase">
      ${strip(works.filter((_, i) => i % 3 === 0))}${strip(works.filter((_, i) => i % 3 === 1))}
      <a class="button" href="#gallery">${icon('art')}${esc(h.all)}</a>
    </section>
    <section class="end">${haze}
      <h2>${esc(h.end)}</h2>
      ${circles()}
    </section>`;
  },

  links: () => `
    <section class="links">
      <div class="poster"><img src="assets/scene/denim-lit.webp" alt="" width="986" height="1526"></div>
      <img class="bokeh" data-depth="22" src="assets/scene/bokeh.webp" alt="" width="1100" height="760">
      ${title(t.nav.links)}
      <ul class="cards">${links.map(l => `<li class="card">${l.url
        ? `<a href="${esc(l.url)}" ${outside(l.url)}>${icon(l.icon)}<strong>${esc(l[lang])}</strong></a>${l.url.startsWith('mailto:')
          ? `<button class="tool copy" type="button" data-do="copy" data-copy="${esc(l.url.slice(7))}" aria-label="${esc(t.copy + ' ' + l[lang])}">${icon('copy')}</button>` : ''}`
        : `<span>${icon(l.icon)}<strong>${esc(l[lang])}</strong>${missing(t.missing)}</span>`}</li>`).join('')}</ul>
      ${by('Flat Sasa')}
    </section>`,

  about: () => {
    const a = t.about, l = t.lore;
    const art = [null, ['lore-harp', 'GrimmBraun'], ['lore-autumn', 'Livalisa_monika'], ['lore-mirror', 'ItsaDreamybunny'], ['lore-desk', 'miraj_samee']];
    return `
    <section class="about">${haze}
      <div class="open">
        <div class="who">${title(a.title)}${a.body.map(p => `<p>${esc(p)}</p>`).join('')}</div>
        <button class="figure" type="button" data-do="hop" aria-label="${esc(t.name)}"><img src="assets/scene/claws-lit.webp" alt="" width="1051" height="1426"></button>
      </div>
      <dl class="facts">${a.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd><bdi>${esc(v)}</bdi></dd></div>`).join('')}</dl>
      <button class="quote" type="button" data-do="quote"><img src="assets/scene/cake-lit.webp" alt="" width="1279" height="1326">
        <span><q data-n="0">${esc(a.quotes[0])}</q><small>${icon('next')}${esc(a.quoteNext)}</small></span></button>
      <div class="more">
        <div class="taste"><h2>${esc(a.likesTitle)}</h2><ul>${a.likes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="taste"><h2>${esc(a.dislikesTitle)}</h2><ul>${a.dislikes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="fun"><h2>${esc(a.funTitle)}</h2>${a.fun.map(x => `<p>${esc(x)}</p>`).join('')}</div>
        <button class="kitten" type="button" data-do="hop"><img src="assets/scene/cinamon.webp" alt="" width="734" height="900"><span><strong>${esc(a.catName)}</strong>${esc(a.catText)}</span></button>
      </div>
    </section>
    <section class="lore">
      ${world()}
      <h2 class="title">${esc(l.title)}</h2>
      ${l.cards.map((c, i) => `
      <article class="chapter"><div class="leaf">
        <div class="pic ${art[i]?.[0] ?? 'lore-bag'}">${art[i] ? `<img src="assets/scene/${art[i][0]}.webp" alt="">${by(art[i][1])}` : `<button type="button" data-do="hop">${moving('bag', 'bag-still', l.bag)}</button>`}</div>
        <div class="tale"><h3>${esc(c.title)}</h3>${c.text.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      </div></article>`).join('')}
    </section>`;
  },

  gallery: () => `
    <section class="gallery">${haze}
      ${title(t.gallery.title)}
      <ul class="works">${works.map((w, i) => `<li><button type="button" data-do="open" data-n="${i}">
        <span class="shot"><img src="assets/gallery/${esc(w.file)}-s.webp" alt="" style="aspect-ratio:${w.w}/${w.h}"></span>${name(w.artist)}</button></li>`).join('')}</ul>
    </section>`,

  credits: () => {
    const artists = [...new Map(works.map(w => [w.artist, w.link]))];
    return `
    <div class="fixed">${world()}</div><div class="shade"></div>
    <section class="credits">
      ${title(t.credits.title)}
      <dl>${credits.map((c, i) => `<div${i < 4 ? ' class="lead"' : ''}><dt>${esc(c[lang])}</dt>${(c.names === 'gallery' ? artists : c.names).map(([n, url]) =>
        `<dd>${url ? `<a href="${esc(url)}" ${outside(url)}>${name(n)}</a>` : name(n)}</dd>`).join('')}</div>`).join('')}</dl>
      <p class="fin">${esc(t.name)}</p>
    </section>`;
  },

  partners: () => {
    const p = t.partners;
    const codes = partners.codes.map(c => `<li>${deal(c)}</li>`).join('');
    return `
    <section class="partners">${haze}
      ${title(p.title)}
      <div class="envelope"><button class="flap" type="button" data-do="letter" aria-label="${esc(p.open)}"></button><span class="seal">${esc(t.name)}</span>
        <div class="letter"><p>${esc(p.text)}</p>
          ${partners.email ? `<a class="button" href="mailto:${esc(partners.email)}">${icon('mail')}<bdi>${esc(partners.email)}</bdi></a>` : missing(p.missing)}</div>
        <div class="pocket"></div></div>
      ${codes ? `<h2>${esc(p.codes)}</h2><ul class="codes">${codes}</ul>` : ''}
    </section>`;
  },
};

/* ---------- Frame around the pages ---------- */

const soundButton = () => {
  const label = esc(isOn() ? t.musicOff : t.musicOn);
  return `<button class="tool sound" type="button" data-do="music" aria-label="${label}" title="${label}">${icon(isOn() ? 'sound' : 'mute')}</button>`;
};

const AIR = { home: 'leaves', links: 'leaves', about: 'leaves', gallery: 'leaves', credits: 'fireflies', partners: 'leaves' };

function render() {
  const here = route();
  t = texts[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.dataset.page = here;
  document.title = here === 'home' ? t.docTitle : `${t.nav[here]} | ${t.docTitle}`;
  const items = routes.map(r => `<a href="#${r}" ${r === here ? 'aria-current="page"' : ''}>${icon(ROUTES[r])}<span>${esc(t.nav[r])}</span></a>`).join('');
  $('#bar').innerHTML = `<a class="mark" href="#home">${esc(t.name)}</a><nav>${items}</nav>
    <button class="tool lang" type="button" data-do="lang" lang="${lang === 'ar' ? 'en' : 'ar'}">${icon('lang')}<span>${esc(t.otherLang)}</span></button>${soundButton()}`;
  $('#tabs').innerHTML = items;
  $('#page').innerHTML = pages[here]();
  if (here === 'gallery') layRows();
  air(AIR[here]);
  setPage(here);
}

// Fill each gallery row edge to edge without cropping any drawing.
function layRows() {
  const list = $('.works');
  if (!list) return;
  const phone = innerWidth <= 760, gap = phone ? 6 : 12;
  const wide = list.clientWidth - 0.5, target = phone ? 210 : 380;
  const heightOf = row => (wide - gap * (row.length - 1)) / row.reduce((sum, i) => sum + works[i].w / works[i].h, 0);
  const place = (row, height) => row.forEach(i => { list.children[i].style.width = `${height * works[i].w / works[i].h}px`; });
  let row = [];
  works.forEach((_, i) => {
    const longer = [...row, i];
    if (heightOf(longer) > target) { row = longer; return; }
    const keepOut = row.length && heightOf(row) - target < target - heightOf(longer);
    place(keepOut ? row : longer, heightOf(keepOut ? row : longer));
    row = keepOut ? [i] : [];
  });
  if (row.length) place(row, Math.min(heightOf(row), target * 1.25));
}
addEventListener('resize', layRows);

/* ---------- Picture viewer ---------- */

const viewer = $('#viewer');
let shown = 0;
const thumb = n => $(`.works [data-n="${n}"] img`);

function show(n) {
  shown = (n + works.length) % works.length;
  const w = works[shown];
  viewer.innerHTML = `
    <button class="tool shut" type="button" data-do="shut" aria-label="${esc(t.gallery.close)}">${icon('close')}</button>
    <figure><img class="big" src="assets/gallery/${esc(w.file)}.webp" alt="" width="${w.w}" height="${w.h}"
      style="--ar:${w.w / w.h};background-image:url('assets/gallery/${esc(w.file)}-s.webp')">
    <figcaption>${w.link ? `<a href="${esc(w.link)}" ${outside(w.link)}>${name(w.artist)}</a>` : name(w.artist)}</figcaption></figure>
    <button class="tool prev" type="button" data-do="prev" aria-label="${esc(t.gallery.prev)}">${icon('chevron')}</button>
    <button class="tool next" type="button" data-do="next" aria-label="${esc(t.gallery.next)}">${icon('chevron')}</button>`;
}
const grow = (el, from, back) => calm.matches ? Promise.resolve() : el.animate([
  { transform: `translate(${from.x}px,${from.y}px) scale(${from.scale})` }, { transform: 'none' }],
  { duration: back ? 320 : 520, easing: 'cubic-bezier(.23,1,.32,1)', direction: back ? 'reverse' : 'normal' }).finished;
function fromThumb() {
  const small = thumb(shown)?.getBoundingClientRect(), big = $('.big', viewer).getBoundingClientRect();
  return small && { x: small.x + small.width / 2 - big.x - big.width / 2, y: small.y + small.height / 2 - big.y - big.height / 2, scale: small.width / big.width };
}
function openViewer(n) {
  show(n);
  viewer.showModal();
  hold(true);
  grow($('.big', viewer), fromThumb());
}
async function closeViewer() {
  const from = fromThumb();
  if (from) await grow($('.big', viewer), from, true);
  viewer.close();
  viewer.innerHTML = '';
  hold(false);
}
function step(by) {
  show(shown + by);
  const side = by * (lang === 'ar' ? -1 : 1);
  if (!calm.matches) $('.big', viewer).animate([{ transform: `translateX(${side * 48}px)`, opacity: 0 }, {}], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
  $(by > 0 ? '.next' : '.prev', viewer).focus();
}
viewer.addEventListener('cancel', e => { e.preventDefault(); closeViewer(); });
viewer.addEventListener('keydown', e => {
  const ahead = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') step(e.key === ahead ? 1 : -1);
});
let swipe = null;
viewer.addEventListener('touchstart', e => { swipe = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
viewer.addEventListener('touchend', e => {
  if (swipe === null) return;
  const moved = e.changedTouches[0].clientX - swipe;
  if (Math.abs(moved) > 50) step((moved > 0) === (lang === 'ar') ? 1 : -1);
});

/* ---------- Taps ---------- */

const actions = {
  music: () => setMusic(!isOn()),
  lang: () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('lang', lang); } catch {}
    crossfade(() => { render(); toTop(); });
  },
  hop: el => push($('img', el), 'hop'),
  letter: () => openLetter(),
  quote: el => {
    const q = $('q', el), all = t.about.quotes, n = (Number(q.dataset.n) + 1) % all.length;
    q.dataset.n = n;
    q.textContent = all[n];
    push(q, 'reveal');
    push($('img', el), 'hop');
  },
  copy: async el => {
    if (el.dataset.copy.includes('@')) countPress('mail-copy', 'نسخ الإيميل');
    const shop = partners.codes.find(c => c.code === el.dataset.copy);
    if (shop) countPress(shop.id + '-code', 'نسخ كود ' + shop.ar);
    try { await navigator.clipboard.writeText(el.dataset.copy); } catch { return; }
    const use = $('use', el);
    use.setAttribute('href', '#check');
    setTimeout(() => use.setAttribute('href', '#copy'), 1400);
  },
  open: el => openViewer(Number(el.dataset.n)),
  shut: closeViewer,
  next: () => step(1),
  prev: () => step(-1),
  enter: el => enter(el.dataset.sound === 'yes'),
};

addEventListener('pointerdown', e => {
  if (calm.matches || e.button) return;
  const ring = document.createElement('span');
  ring.className = 'ring';
  ring.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
  (viewer.open ? viewer : document.body).append(ring);
  ring.addEventListener('animationend', () => ring.remove());
});

// Titles stay in Arabic so one page or link is one row in the counter.
const seen = () => countPage(route(), texts.ar.nav[route()]);
const pressed = url => {
  const link = links.find(l => l.url === url) || (/^mailto:/.test(url) && links.find(l => l.icon === 'mail'));
  if (link) return countPress(link.icon, link.ar);
  const shop = partners.codes.find(c => c.url === url);
  if (shop) countPress(shop.id, shop.ar);
};

addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (a) pressed(a.getAttribute('href'));
  const el = e.target.closest('[data-do]');
  if (el) return actions[el.dataset.do](el);
  if (e.target === viewer || e.target.tagName === 'FIGURE' && viewer.open) return closeViewer();
  push(e.target.closest('.circles a, .card, .button, .leaf, .facts div, .taste li, .fun p, .strip img, #bar a, #tabs a'));
});

onChange(() => { const b = $('.sound'); if (b) b.outerHTML = soundButton(); });

addEventListener('hashchange', async () => {
  seen();
  if (viewer.open) viewer.close();
  await crossfade(() => { render(); toTop(); });
  $('#page').focus({ preventScroll: true });
});

/* ---------- The opening: a close-up, then the camera pulls back ---------- */

const entry = $('#entry');
function buildEntry() {
  entry.innerHTML = `
    <div class="credit">
      <strong>${esc(t.name)}</strong><p>${esc(t.tagline)}</p>
      <button class="button" type="button" data-do="enter" data-sound="yes">${icon('sound')}${esc(t.enterSound)}</button>
      <button class="hush" type="button" data-do="enter" data-sound="no">${icon('mute')}${esc(t.enterMute)}</button>
    </div>`;
  hold(true);
  document.body.classList.add('waiting');
  for (const id of ['#bar', '#page', '#tabs']) $(id).inert = true;
  if (!calm.matches) closeUp();
}

async function enter(withSound) {
  if (entry.classList.contains('open')) return;
  if (withSound) setMusic(true);
  entry.classList.add('open');
  if (!calm.matches) await pullBack();
  for (const id of ['#bar', '#page', '#tabs']) $(id).inert = false;
  document.body.classList.remove('waiting');
  entry.remove();
  hold(false);
  refresh();
}

render();
toTop();
seen();
if (location.hash.length < 2 || route() === 'home') buildEntry();
else entry.remove();
addEventListener('load', refresh);
