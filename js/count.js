// Visits and link presses, counted by GoatCounter (no cookies). The numbers are
// at https://adhdash.goatcounter.com. Pages here change by "#", which the
// counter does not see by itself, so each page view is sent from the router.
const SITE = 'https://adhdash.goatcounter.com/count';
const live = /^(www\.)?adhdash\.com$/.test(location.hostname);

const waiting = [];
function send(hit) {
  if (!live) return;
  if (window.goatcounter?.count) window.goatcounter.count(hit);
  else waiting.push(hit);
}

if (live) {
  window.goatcounter = { no_onload: true, no_events: true };
  const script = document.createElement('script');
  script.async = true;
  script.dataset.goatcounter = SITE;
  script.src = 'https://gc.zgo.at/count.js';
  script.addEventListener('load', () => waiting.splice(0).forEach(send));
  document.head.append(script);
}

export const countPage = (page, title) => send({ path: page === 'home' ? '/' : '/' + page, title });
export const countPress = (link, title) => send({ path: 'link-' + link, title, event: true });
