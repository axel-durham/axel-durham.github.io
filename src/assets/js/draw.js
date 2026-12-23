import { THEMES } from './palettes.js';

// Everything here draws with the current palette. Call use(night) before drawing.
export let T, VEG, YOUNG, BARE;
export const use = (night) => {
  T = THEMES[night ? 'night' : 'day'];
  VEG = T.veg;
  YOUNG = T.young;
  BARE = T.bare;
};
use(false);

// Seeded random numbers, so the same seed always grows the same field.
export function rng(s) {
  let a = (s * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, a) => a[Math.floor(r() * a.length)];

// One centre-pivot field: crop disc, sprinkler rings, optional wedge at another growth stage.
export function pivot(g, cx, cy, R, r, vivid) {
  const pal =
    vivid === 'young'
      ? YOUNG
      : vivid === true
        ? VEG
        : vivid === false
          ? BARE
          : r() < 0.55
            ? VEG
            : r() < 0.5
              ? YOUNG
              : BARE;
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, 7);
  g.clip();
  g.fillStyle = pick(r, pal);
  g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const a0 = r() * 6.28,
    cuts = 1 + Math.floor(r() * 3);
  for (let i = 0, a = a0; i < cuts; i++) {
    const span = 0.5 + r() * 1.7;
    g.fillStyle = pick(r, r() < 0.6 ? pal : vivid === 'young' ? BARE : r() < 0.5 ? YOUNG : BARE);
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, R, a, a + span);
    g.fill();
    a += span + r();
  }
  for (let q = R * 0.08; q < R; q += R * (0.035 + r() * 0.05)) {
    g.strokeStyle = r() < 0.5 ? 'rgba(12,32,51,.16)' : 'rgba(255,255,255,.17)';
    g.lineWidth = R * (0.008 + r() * 0.02);
    g.beginPath();
    g.arc(cx, cy, q, 0, 7);
    g.stroke();
  }
  const t = r() * 6.28;
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = Math.max(1, R * 0.018);
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(t) * R, cy + Math.sin(t) * R);
  g.stroke();
  g.restore();
}
function strips(g, x, y, s, r) {
  g.save();
  g.beginPath();
  g.rect(x, y, s, s);
  g.clip();
  const v = r() < 0.5;
  let p = 0;
  while (p < s) {
    const w = s * (0.07 + r() * 0.2);
    g.fillStyle = pick(r, r() < 0.45 ? VEG : r() < 0.3 ? YOUNG : BARE);
    v ? g.fillRect(x + p, y, w + 1, s) : g.fillRect(x, y + p, s, w + 1);
    p += w;
  }
  g.restore();
}

// Other things you see from the window. Each draws in a unit square.
export const TAU = Math.PI * 2;
export const path = (g, p) => {
  g.beginPath();
  p.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
};
const glow = (g, x, y, R, c, a = 1) => {
  const f = g.createRadialGradient(x, y, 0, x, y, R);
  f.addColorStop(0, c + 'ee');
  f.addColorStop(0.25, c + '77');
  f.addColorStop(1, c + '00');
  g.globalAlpha = a;
  g.fillStyle = f;
  g.fillRect(x - R, y - R, 2 * R, 2 * R);
  g.globalAlpha = 1;
};
const SITES = [
  [0.2, 0.2],
  [0.62, 0.36],
  [0.3, 0.68],
];
const TILE = {
  // Ploughed ground, gravel pads and the service road. The machines are drawn live by turbines().
  wind(g) {
    g.save();
    g.translate(0.5, 0.5);
    g.rotate(0.28);
    for (let k = -12; k < 12; k++) {
      g.fillStyle = T.soil[k & 1];
      g.fillRect(-1, k * 0.075, 2, 0.076);
      g.fillStyle = T.shade;
      g.globalAlpha = 0.12;
      for (let q = 0; q < 3; q++) g.fillRect(-1, k * 0.075 + q * 0.025, 2, 0.006);
      g.globalAlpha = 1;
    }
    g.restore();
    g.strokeStyle = T.dirt;
    g.lineWidth = 0.02;
    g.lineJoin = g.lineCap = 'round';
    path(g, [
      [0, 0.02],
      [0.2, 0.2],
      [0.44, 0.24],
      [0.62, 0.36],
      [0.56, 0.56],
      [0.3, 0.68],
      [0.12, 1],
    ]);
    g.stroke();
    g.fillStyle = T.dirt;
    for (const [x, y] of SITES) {
      g.beginPath();
      g.arc(x, y, 0.04, 0, TAU);
      g.fill();
    }
  },
  cotton(g, r) {
    g.fillStyle = T.soil[1];
    g.fillRect(0, 0, 1, 1);
    for (let k = 0; k < 26; k++) {
      g.fillStyle = T.soil[0];
      g.fillRect(k / 26, 0, 1 / 46, 1);
    }
    g.fillStyle = T.lint;
    for (let k = 0; k < 620; k++) {
      g.globalAlpha = 0.25 + r() * 0.55;
      g.fillRect((Math.floor(r() * 26) + 0.72) / 26, r(), 0.008, 0.008);
    }
    g.globalAlpha = 1;
    g.fillStyle = T.dirt;
    g.fillRect(0, 0, 1, 0.045);
    g.fillRect(0, 0.955, 1, 0.045);
    // Six or seven bales: a loose three by three with two or three missing.
    const spots = Array.from({ length: 9 }, (_, k) => [k, r()])
      .sort((a, b) => a[1] - b[1])
      .slice(r() < 0.6 ? 3 : 2);
    for (const [k] of spots) {
      const x = 0.19 + (k % 3) * 0.31 + (r() - 0.5) * 0.07,
        y = 0.2 + Math.floor(k / 3) * 0.3 + (r() - 0.5) * 0.08,
        c = pick(r, T.bales);
      g.fillStyle = T.shade;
      g.fillRect(x - 0.04, y - 0.03, 0.135, 0.1);
      g.fillStyle = c;
      g.fillRect(x - 0.06, y - 0.045, 0.12, 0.085);
      g.fillStyle = T.wrap;
      g.fillRect(x - 0.06, y - 0.045, 0.014, 0.085);
      g.fillRect(x + 0.046, y - 0.045, 0.014, 0.085);
      g.globalAlpha = 0.45;
      g.fillRect(x - 0.046, y - 0.03, 0.092, 0.014);
      g.globalAlpha = 0.3;
      g.fillStyle = T.shade;
      g.fillRect(x - 0.06, y + 0.018, 0.12, 0.022);
      g.globalAlpha = 1;
    }
  },
  town(g, r) {
    g.fillStyle = T.dirt;
    g.fillRect(0, 0, 1, 1);
    g.save();
    g.translate(0.5, 0.5);
    g.rotate(-0.1);
    g.translate(-0.62, -0.62);
    const N = 6,
      B = 1.24 / N;
    g.fillStyle = T.roads;
    g.fillRect(-0.3, -0.3, 1.9, 1.9);
    for (let i = -1; i <= N; i++)
      for (let j = -1; j <= N; j++) {
        const x = i * B + 0.014,
          y = j * B + 0.014,
          w = B - 0.028;
        if ((i === 3 || i === 4) && (j === 3 || j === 4)) continue;
        g.fillStyle = pick(r, [T.soil[0], T.soil[1], T.dirt]);
        g.fillRect(x, y, w, w);
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 2; b++) {
            if (r() < 0.16) continue;
            const hx = x + 0.01 + (a * w) / 3,
              hy = y + 0.014 + (b * w) / 2,
              hw = w / 3 - 0.018,
              hh = w / 2 - 0.034;
            g.fillStyle = T.shade;
            g.fillRect(hx + 0.009, hy + 0.009, hw, hh);
            g.fillStyle = pick(r, T.roofs);
            g.fillRect(hx, hy, hw, hh);
            g.fillStyle = T.shade;
            g.globalAlpha = 0.3;
            g.fillRect(hx, hy + hh / 2, hw, hh / 2);
            g.globalAlpha = 1;
          }
        g.fillStyle = T.tree;
        for (let k = 0; k < 2; k++) {
          g.beginPath();
          g.arc(x + r() * w, y + r() * w, 0.013, 0, TAU);
          g.fill();
        }
      }
    const fx = 3 * B + 0.02,
      fy = 3 * B + 0.02,
      fw = 2 * B - 0.04;
    g.fillStyle = T.dirt;
    g.fillRect(fx, fy, fw, fw);
    g.fillStyle = T.track;
    g.beginPath();
    g.ellipse(fx + fw / 2, fy + fw / 2, fw * 0.49, fw * 0.36, 0, 0, TAU);
    g.fill();
    const L = fx + fw * 0.16,
      W = fw * 0.68,
      t0 = fy + fw * 0.3,
      t1 = fy + fw * 0.7;
    g.fillStyle = T.turf;
    g.fillRect(L, t0, W, t1 - t0);
    g.strokeStyle = T.white;
    g.lineWidth = 0.005;
    for (let k = 1; k < 10; k++) {
      path(g, [
        [L + (W * k) / 10, t0],
        [L + (W * k) / 10, t1],
      ]);
      g.stroke();
    }
    g.strokeRect(L, t0, W, t1 - t0);
    if (T.lights) {
      for (let i = 0; i <= N; i++)
        for (let j = 0; j <= N; j++) if (r() < 0.7) glow(g, i * B, j * B, 0.055, T.lights, 0.8);
      for (const [a, b] of [
        [0.14, 0.24],
        [0.86, 0.24],
        [0.14, 0.76],
        [0.86, 0.76],
      ])
        glow(g, fx + fw * a, fy + fw * b, 0.17, T.lights, 0.9);
    }
    g.restore();
  },
};
// Turbines seen from straight overhead, in true projection. A rotor stands upright, so from above its blades
// collapse to a thin line across the nose; the low sun lays the whole machine out as a shadow. All face one wind.
const WIND = -0.42,
  SUN = [1.12, 0.74],
  TOWER = 0.17,
  BLADE = 0.115;
export function turbines(g, t) {
  const w = [Math.cos(WIND), Math.sin(WIND)],
    a = [-w[1], w[0]];
  SITES.forEach(([x, y], n) => {
    const at = (f, s, z) => [x + w[0] * f + a[0] * s, y + w[1] * f + a[1] * s, z],
      cast = (p) => [p[0] + SUN[0] * p[2], p[1] + SUN[1] * p[2]],
      NOSE = 0.026,
      turn = t * 1.15 + n * 0.74;
    const blades = [0, 1, 2].map((k) => {
      const q = turn + (k * TAU) / 3,
        c = Math.cos(q),
        s = Math.sin(q),
        pt = (l, o) => at(NOSE, c * l - s * o, TOWER + s * l + c * o);
      return {
        ring: [
          pt(0.006, -0.005),
          pt(0.03, -0.0085),
          pt(BLADE, -0.0015),
          pt(BLADE, 0.0015),
          pt(0.03, 0.006),
          pt(0.006, 0.005),
        ],
      };
    });
    const side = [SUN[1], -SUN[0]].map((v) => v / Math.hypot(...SUN)),
      top = cast([x, y, TOWER]);
    const shapes = [
      [
        [x + side[0] * 0.0085, y + side[1] * 0.0085],
        [top[0] + side[0] * 0.005, top[1] + side[1] * 0.005],
        [top[0] - side[0] * 0.005, top[1] - side[1] * 0.005],
        [x - side[0] * 0.0085, y - side[1] * 0.0085],
      ],
      [
        [-0.03, -0.009],
        [NOSE, -0.007],
        [NOSE, 0.007],
        [-0.03, 0.009],
      ].map(([f, s]) => cast(at(f, s, TOWER))),
      ...blades.map((b) => b.ring.map(cast)),
    ];
    // One fill for the whole shadow, every outline wound the same way, so overlaps don't darken.
    g.beginPath();
    for (const p of shapes) {
      const area = p.reduce((s, q, k) => {
          const e = p[(k + 1) % p.length];
          return s + q[0] * e[1] - e[0] * q[1];
        }, 0),
        o = area < 0 ? p.slice().reverse() : p;
      o.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
      g.closePath();
    }
    g.fillStyle = T.shade;
    g.fill();
    // From straight above only the outline's two ends show. True to life the short one drops to half a blade and crowds
    // the hub, which reads as a pendulum, so here it stops at about three quarters.
    g.fillStyle = T.white;
    for (const s of [1, -1]) {
      const l = s * BLADE * (0.86 + s * 0.14 * Math.cos(3 * turn));
      path(g, [
        at(NOSE - 0.0055, 0, 0),
        at(NOSE - 0.0065, l * 0.3, 0),
        at(NOSE - 0.0015, l, 0),
        at(NOSE + 0.0015, l, 0),
        at(NOSE + 0.0055, l * 0.3, 0),
        at(NOSE + 0.0055, 0, 0),
      ]);
      g.fill();
    }
    g.fillStyle = T.steel;
    path(g, [at(-0.034, -0.0095, 0), at(0.016, -0.0095, 0), at(0.016, 0.0095, 0), at(-0.034, 0.0095, 0)]);
    g.fill();
    g.fillStyle = T.white;
    path(g, [at(-0.034, -0.0095, 0), at(0.016, -0.0095, 0), at(0.016, 0.002, 0), at(-0.034, 0.002, 0)]);
    g.fill();
    const nose = at(NOSE, 0, 0);
    g.beginPath();
    g.arc(nose[0], nose[1], 0.009, 0, TAU);
    g.fill();
    if (T.lights) {
      const p = Math.pow(0.5 + 0.5 * Math.sin(t * 1.6), 3),
        q = at(-0.022, 0, 0);
      glow(g, q[0], q[1], 0.075, '#ff6a4d', 0.35 + 0.65 * p);
      g.fillStyle = '#ff8a6a';
      g.beginPath();
      g.arc(q[0], q[1], 0.008, 0, TAU);
      g.fill();
    }
  });
}
// What a cell turns into, out of a hundred: 7 cotton, 6 turbines, 1 town. The rest are fields.
export const kind = (p) =>
  p < 0.07 ? 'cotton' : p < 0.13 ? 'wind' : p < 0.14 ? 'town' : p < 0.8 ? 'pivot' : p < 0.88 ? 'four' : 'strips';
export function cell(g, k, x, y, c, r) {
  g.fillStyle = pick(r, BARE);
  g.fillRect(x, y, c, c);
  if (k === 'pivot') pivot(g, x + c / 2, y + c / 2, c * 0.48, r);
  else if (k === 'four')
    for (const [u, v] of [
      [1, 1],
      [3, 1],
      [1, 3],
      [3, 3],
    ])
      pivot(g, x + (c * u) / 4, y + (c * v) / 4, c * 0.235, r);
  else if (k === 'strips') strips(g, x + 2, y + 2, c - 4, r);
  else {
    g.save();
    g.beginPath();
    g.rect(x, y, c, c);
    g.clip();
    g.translate(x, y);
    g.scale(c, c);
    TILE[k](g, r);
    g.restore();
  }
}
export function grain(g, W, H) {
  const im = g.getImageData(0, 0, W, H),
    a = im.data,
    r = rng(7);
  for (let i = 0; i < a.length; i += 4) {
    const v = (r() - 0.5) * T.grain;
    a[i] += v;
    a[i + 1] += v;
    a[i + 2] += v;
  }
  g.putImageData(im, 0, 0);
}
