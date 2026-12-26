// Prayer times for Morocco, in minutes after 00:00 GMT. Used by the page generator and in the browser.
// Fajr 19°, Isha 17°, Dhuhr +5 min and Maghrib +5 min, the same settings as the Android app.
const rad = Math.PI / 180;
const sin = d => Math.sin(d * rad), cos = d => Math.cos(d * rad), tan = d => Math.tan(d * rad);

function sun(ms) {
  const d = ms / 864e5 - 10957.5;
  const g = 357.529 + 0.98560028 * d, q = 280.459 + 0.98564736 * d;
  const l = q + 1.915 * sin(g) + 0.02 * sin(2 * g), e = 23.439 - 0.00000036 * d;
  const ra = Math.atan2(cos(e) * sin(l), cos(l)) / rad;
  return { dec: Math.asin(sin(e) * sin(l)) / rad, eqt: ((q - ra + 540) % 360 + 360) % 360 - 180 };
}

export function times(lat, lon, y, m, d) {
  const midnight = Date.UTC(y, m - 1, d);
  const at = (guess, side, altitude) => {
    let t = guess;
    for (let i = 0; i < 3; i++) {
      const s = sun(midnight + t * 6e4), a = altitude(s.dec);
      const h = Math.acos((sin(a) - sin(lat) * sin(s.dec)) / (cos(lat) * cos(s.dec))) / rad;
      t = 720 - 4 * (lon + s.eqt) + side * 4 * (side ? h : 0);
    }
    return t;
  };
  const noon = at(720, 0, () => 0);
  return [
    at(360, -1, () => -19), at(420, -1, () => -0.833), noon + 5,
    at(930, 1, dec => Math.atan(1 / (1 + tan(Math.abs(lat - dec)))) / rad),
    at(1080, 1, () => -0.833) + 5, at(1160, 1, () => -17),
  ].map(Math.round);
}

export const clock = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
