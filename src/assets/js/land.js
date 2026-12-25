// Farmland from straight overhead. plant() decides what grows on a tile, paint() draws tiles, turbines() adds the machines.
import { THEMES } from './palettes.js';
import { FRAGMENT, VERTEX } from './shader.js';

export const TAU = Math.PI * 2;
export const theme = (night) => THEMES[night ? 'night' : 'day'];
const GAP = 0.0125; // half the space between tiles
const KINDS = ['pivot', 'four', 'strips', 'cotton', 'wind', 'town'];

// Seeded random numbers, so the same seed always grows the same field.
export const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return ((seed ^ (seed >>> 15)) >>> 0) / 4294967296;
};
const warm = (seed) => {
  const r = rng(seed);
  for (let k = 0; k < 3; k++) r();
  return r;
};

// What a tile turns into, out of a thousand: 50 cotton, 40 turbines, 3 towns. The rest are fields. A large screen shows
// about 65 tiles, so that is a few of the first two each time, and a town about once in five replants.
export const anyKind = (p) =>
  p < 0.05 ? 'cotton' : p < 0.09 ? 'wind' : p < 0.093 ? 'town' : p < 0.8 ? 'pivot' : p < 0.88 ? 'four' : 'strips';
// The first view has only fields, apart from the tiles that are placed by hand.
export const fieldKind = (p) => (p < 0.74 ? 'pivot' : p < 0.84 ? 'four' : 'strips');
export const chance = (seed) => {
  const r = rng(seed * 13);
  r();
  r();
  return r();
};

// Plants tile (i, j) in `plots`, a Map keyed 'i,j', in colors its neighbors don't have.
// `crop` fixes the color, which is how a note's field shows its stage: one color, folded into slices.
export function plant(plots, T, { i, j, kind, seed, crop }) {
  const r = warm(seed);
  const around = [
    [i - 1, j],
    [i + 1, j],
    [i, j - 1],
    [i, j + 1],
  ].flatMap(([x, y]) => plots.get(x + ',' + y) ?? []);
  const draw = () => {
    let u = r();
    return T.mix.find(([, share]) => (u -= share) < 0)?.[0] ?? 0;
  };
  const choose = (avoid) => {
    for (let k = 0; k < 24; k++) {
      const c = draw();
      if (!avoid.includes(c)) return c;
    }
    return draw();
  };
  const next = around.map((p) => p.crops[0]);
  const a = crop ?? (kind === 'cotton' || kind === 'wind' ? T.hills[0] : kind === 'town' ? 3 : choose(next));
  const b = choose([a]),
    c = choose([a, b]),
    spare = choose([a, c]),
    p = r();
  void spare; // keeps the sequence, and so every field, as it was drawn
  let crops = [a, a, a, a],
    cuts = [2, 2, 2], // where the slices end, as shares of the circle; 2 means no cut
    fade = 0;
  if (kind === 'pivot' || kind === 'four') {
    const u = 0.22 + r() * 0.2,
      v = 0.2 + r() * 0.16;
    if (p < 0.4) {
      cuts = [0.25 + r() * 0.42, 2, 2];
      crops = [a, b, a, b];
    } else if (p < 0.66) {
      cuts = [u + 0.06, u + v + 0.08, 2];
      crops = [a, b, c, a];
    } else if (p < 0.76) {
      cuts = [u, u + v * 0.6, u + v + 0.16];
      crops = [a, b, c, b];
    }
  }
  if (kind === 'strips') {
    cuts = [0.2 + r() * 0.12, 0.46 + r() * 0.1, 0.72 + r() * 0.1];
    crops = [a, b, c, choose([c, a])];
  }
  if (kind === 'wind') crops = [...T.hills, 0];
  const taken = around.map((q) => q.ground),
    options = T.ground[a],
    ground = options.find((g) => !taken.includes(g)) ?? options[Math.floor(r() * options.length)];
  const arm = r();
  if (p >= 0.76 && r() < 0.5) fade = 1;
  if (crop !== undefined) {
    crops = [a, a, a, a];
    fade = 0;
    if (cuts[0] > 1) cuts = [0.3 + (seed % 7) * 0.05, 2, 2];
  }
  const plot = { i, j, kind, seed, crops, cuts, ground, arm, fade };
  plots.set(i + ',' + j, plot);
  return plot;
}

const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);

// One WebGL canvas for the whole page. Its pictures are copied out as soon as they are drawn.
let gl, program;
function ready() {
  if (gl === null) return false; // this browser can't
  if (gl && !gl.isContextLost()) return true;
  const context = document.createElement('canvas').getContext('webgl2', { antialias: false, depth: false });
  if (!context) {
    gl = null;
    return false;
  }
  gl = context;
  program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Map shader failed, drawing it flat instead.', gl.getProgramInfoLog(program));
    gl = null;
    return false;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  for (const unit of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }
  return true;
}

// Where the river is, in tiles from the left, `y` tiles down. `mid` is its middle and `sway` how far it wanders.
export const riverAt = ({ mid, sway }, y) => mid + sway * (Math.sin(y * 0.8 + 0.7) * 0.72 + Math.sin(y * 2.1) * 0.16);

// Draws part of a map into the 2D context `g`. `view` is [x, y, width, height] in tiles, `box` the same in pixels.
export function paint(g, { T, plots, cols, rows, view = [0, 0, cols, rows], box, river }) {
  const [x, y, w, h] = box.map(Math.round);
  if (!ready()) {
    flat(g, { T, plots, cols, view, box: [x, y, w, h], river });
    return;
  }
  const list = [...plots.values()],
    index = new Float32Array(cols * rows * 4).fill(-1), // tiles with nothing on them stay the color of the page
    data = new Float32Array(list.length * 16);
  list.forEach((p, n) => {
    if (p.i < cols && p.j < rows) index[(p.j * cols + p.i) * 4] = n;
    data.set([p.i, p.j, 1, KINDS.indexOf(p.kind)], n * 16);
    data.set([...p.cuts, p.arm], n * 16 + 4);
    data.set(p.crops, n * 16 + 8);
    data.set([(p.seed % 97) + 0.37, T.fade[p.crops[0]], p.fade, p.ground], n * 16 + 12);
  });
  const { canvas } = gl;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const at = (name) => gl.getUniformLocation(program, name);
  const texture = (unit, name, tw, th, values) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, tw, th, 0, gl.RGBA, gl.FLOAT, values);
    gl.uniform1i(at(name), unit);
  };
  texture(0, 'idx', cols, rows, index);
  texture(1, 'dat', 4, list.length, data);
  const tile = w / view[2]; // pixels
  gl.uniform2f(at('size'), cols, rows);
  gl.uniform2f(at('origin'), view[0], view[1]);
  gl.uniform2f(at('span'), view[2], view[3]);
  gl.uniform1f(at('px'), 1 / tile);
  gl.uniform1f(at('dusk'), T.lights ? 1 : 0);
  gl.uniform1f(at('river'), river ? 1 : 0);
  gl.uniform1f(at('mid'), river?.mid ?? 0);
  gl.uniform1f(at('sway'), river?.sway ?? 0);
  gl.uniform1f(at('fine'), (window.devicePixelRatio || 1) < 1.5 ? 1 : 0);
  gl.uniform3fv(at('R'), T.ramps.flat().flatMap(rgb));
  const colors = {
    gap: T.gap,
    water: T.water,
    wlight: T.shallows,
    bank: T.bank,
    road: T.road,
    bale: T.bale,
    roofA: T.roofs[0],
    roofB: T.roofs[1],
    roofC: T.roofs[2],
  };
  for (const [name, hex] of Object.entries(colors)) gl.uniform3f(at(name), ...rgb(hex));
  gl.viewport(0, 0, w, h);
  // In bands, so no single draw is long enough to freeze a slow graphics chip.
  gl.enable(gl.SCISSOR_TEST);
  for (let band = 0; band < h; band += 256) {
    gl.scissor(0, band, w, 256);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  g.drawImage(canvas, 0, 0, w, h, x, y, w, h);
}

// Turbines from straight overhead, three to a tile, in a square one unit wide. The rotor is edge on, so its blades
// reach out and draw back. True to life the short side drops to half a blade and reads as a pendulum, so it stops at
// about three quarters.
const SITES = [0.2, 0.5, 0.8].map((y) => [0.37 + 0.24 * Math.sin(y * 5.2 - 1), y]);
const BLADE = 0.15,
  WIND = [0.91, -0.41],
  ACROSS = [0.41, 0.91],
  SUN = [1.15, 0.72],
  TOWER = 0.92 * BLADE;
const outline = (g, ring) => {
  ring.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
  g.closePath();
};
export function turbines(g, T, t) {
  g.save();
  g.beginPath();
  g.rect(GAP, GAP, 1 - 2 * GAP, 1 - 2 * GAP);
  g.clip();
  SITES.forEach(([x, y], n) => {
    const turn = t * 1.15 + n * 0.74,
      top = [x + SUN[0] * TOWER, y + SUN[1] * TOWER];
    const at = (f, s) => [x + WIND[0] * f * BLADE + ACROSS[0] * s, y + WIND[1] * f * BLADE + ACROSS[1] * s];
    const wedge = (from, to, half, end) => {
      const dx = to[0] - from[0],
        dy = to[1] - from[1],
        m = Math.hypot(dx, dy) || 1,
        nx = -dy / m,
        ny = dx / m;
      return [
        [from[0] + nx * half, from[1] + ny * half],
        [to[0] + nx * end, to[1] + ny * end],
        [to[0] - nx * end, to[1] - ny * end],
        [from[0] - nx * half, from[1] - ny * half],
      ];
    };
    // The shadow is one shape, every outline wound the same way, so overlaps don't darken.
    g.beginPath();
    outline(g, wedge([x, y], top, BLADE * 0.042, BLADE * 0.034));
    for (let k = 0; k < 3; k++) {
      const f = turn + (k * TAU) / 3,
        c = Math.cos(f) * BLADE,
        s = Math.sin(f) * BLADE;
      outline(
        g,
        wedge(
          top,
          [top[0] + ACROSS[0] * c + SUN[0] * s, top[1] + ACROSS[1] * c + SUN[1] * s],
          BLADE * 0.058,
          BLADE * 0.004,
        ),
      );
    }
    g.fillStyle = T.shadow;
    g.fill();
    const solid = (color, ring) => {
      g.fillStyle = color;
      g.beginPath();
      outline(g, ring);
      g.fill();
    };
    solid(T.blade, [
      at(-0.26, -0.065 * BLADE),
      at(0.17, -0.055 * BLADE),
      at(0.17, 0.055 * BLADE),
      at(-0.26, 0.065 * BLADE),
    ]);
    for (const side of [1, -1]) {
      const l = side * BLADE * (0.86 + side * 0.14 * Math.cos(3 * turn));
      solid(side > 0 ? T.blade : T.bladeShade, [
        at(0.1, 0),
        at(0.085, l * 0.22),
        at(0.16, l),
        at(0.195, l),
        at(0.265, l * 0.22),
        at(0.25, 0),
      ]);
    }
    if (T.lights) {
      const [lx, ly] = at(-0.17, 0),
        R = BLADE * 0.5,
        glow = g.createRadialGradient(lx, ly, 0, lx, ly, R);
      glow.addColorStop(0, 'rgba(255,120,80,.85)');
      glow.addColorStop(0.25, 'rgba(240,90,60,.28)');
      glow.addColorStop(1, 'rgba(240,90,60,0)');
      g.globalAlpha = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.6), 3);
      g.fillStyle = glow;
      g.fillRect(lx - R, ly - R, 2 * R, 2 * R);
      g.globalAlpha = 1;
    }
  });
  g.restore();
}

// The same tiles in flat color, for browsers without WebGL2.
function flat(g, { T, plots, cols, view, box, river }) {
  const S = box[2] / view[2],
    body = (n) => T.ramps[n][1];
  g.save();
  g.beginPath();
  g.rect(...box);
  g.clip();
  g.translate(box[0] - view[0] * S, box[1] - view[1] * S);
  g.scale(S, S);
  g.fillStyle = T.gap;
  g.fillRect(...view);
  const pie = (x, y, R, p, turn) => {
    const start = (p.arm + turn * 0.618) * TAU,
      ends = [...p.cuts.filter((c) => c < 1), 1];
    let from = 0;
    ends.forEach((to, n) => {
      g.fillStyle = body(p.crops[(n + (turn % 2)) % 4]);
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, R, start + from * TAU, start + to * TAU);
      g.fill();
      from = to;
    });
    g.strokeStyle = T.bale;
    g.lineWidth = 0.007;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(start) * R, y + Math.sin(start) * R);
    g.stroke();
  };
  for (const p of plots.values()) {
    g.save();
    g.beginPath();
    g.rect(p.i + GAP, p.j + GAP, 1 - 2 * GAP, 1 - 2 * GAP);
    g.clip();
    g.translate(p.i, p.j);
    const [near, , far] = T.ramps[Math.floor(p.ground)];
    g.fillStyle = p.ground % 1 < 0.5 ? near : far;
    g.fillRect(0, 0, 1, 1);
    if (p.kind === 'pivot') pie(0.5, 0.5, 0.462, p, 0);
    if (p.kind === 'four') for (let k = 0; k < 4; k++) pie(0.25 + (k % 2) / 2, 0.25 + (k >> 1) / 2, 0.222, p, k);
    if (p.kind === 'strips')
      [0, ...p.cuts].forEach((from, n) => {
        g.fillStyle = body(p.crops[n]);
        g.fillRect(0, from, 1, 1);
      });
    if (p.kind === 'cotton' || p.kind === 'wind') {
      g.fillStyle = body(p.crops[0]);
      g.fillRect(0, 0, 1, 1);
    }
    if (p.kind === 'cotton') {
      g.fillStyle = T.bale;
      for (let k = 0; k < 9; k++)
        if ((k + p.seed) % 3) g.fillRect(0.16 + (k % 3) * 0.3, 0.18 + Math.floor(k / 3) * 0.3, 0.085, 0.045);
    }
    if (p.kind === 'town') {
      const r = warm(p.seed);
      g.fillStyle = body(3);
      g.fillRect(0, 0, 1, 1);
      for (let k = 0; k < 48; k++) {
        g.fillStyle = T.roofs[r() < 0.7 ? 0 : r() < 0.5 ? 1 : 2];
        g.fillRect(0.06 + (k % 8) * 0.115, 0.08 + Math.floor(k / 8) * 0.15, 0.06, 0.05);
      }
    }
    g.restore();
  }
  if (river)
    for (const [color, width] of [
      [T.bank, 0.17],
      [T.water, 0.11],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      for (let y = view[1] - 0.5; y <= view[1] + view[3] + 0.5; y += 0.05) g.lineTo(riverAt(river, y), y);
      g.stroke();
    }
  g.restore();
}
