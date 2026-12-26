import { times, clock } from './times.js';
const box = document.querySelector('[data-cities]');
const cities = JSON.parse(box.dataset.cities), words = JSON.parse(box.dataset.words);
const select = document.querySelector('#city'), arches = [...document.querySelectorAll('.arch')], note = document.querySelector('#next');
const shown = [0, 2, 3, 4, 5];
function render() {
  // Morocco is on GMT, so read UTC instead of a browser time zone that may be out of date.
  const now = new Date(), city = cities[select ? select.value : 0];
  const day = offset => { const d = new Date(now.getTime() + offset * 864e5); return times(city[0], city[1], d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); };
  const minute = now.getUTCHours() * 60 + now.getUTCMinutes(), t = day(0);
  let i = shown.findIndex(k => t[k] > minute), at = t[shown[i]];
  if (i < 0) { i = 0; at = day(1)[0] + 1440; }
  arches.forEach((a, n) => { a.querySelector('b').textContent = clock(t[shown[n]]); a.classList.toggle('next', n === i); n === i ? a.setAttribute('aria-current', 'time') : a.removeAttribute('aria-current'); });
  note.textContent = words.next.replace('{p}', words.prayers[i]).replace('{t}', clock(at % 1440)).replace('{d}', clock(at - minute));
  const key = now.toISOString().slice(0, 10), row = document.querySelector(`tr[data-d="${key}"]`);
  document.querySelector('tr.now')?.classList.remove('now');
  if (row) { row.classList.add('now'); }
}
const month = document.getElementById('m' + new Date().toISOString().slice(0, 7));
if (month) month.open = true;
select?.addEventListener('change', render);
render();
setInterval(render, 15000);
