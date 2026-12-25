// The land on the home page: a river down the page, with fields along its banks and open ground for the text.
// The layout comes from CSS (--cols, --mid and --sway on .land, --field on each post), so the breakpoints live in one place.
import { TAU, anyKind, chance, fieldKind, paint as paintLand, plant, riverAt, theme, turbines } from './land.js';
import { isNight } from './theme.js';

const SWEEP = 1100; // ms for one sprinkler arm to go round
const FRAME = 30; // ms between turbine frames

// On wide screens the first eight rows are composed by hand: which tiles have fields, with a few chosen kinds.
// Columns count from the river's middle. Further down, and on small screens, scatter() decides.
const COMPOSED = [
  { 1: '', 2: '', 3: 'wind' },
  { 0: '', 1: '', 2: '', 4: 'four' },
  { 0: '', 1: 'strips' },
  { '-1': '', 0: '' },
  { '-2': 'cotton', '-1': '', 0: 'strips' },
  { '-1': '', 0: '' },
  { '-2': '', '-1': '', 0: 'four', 2: 'wind' },
  { '-1': 'strips', 0: '', 1: '' },
];

const land = document.querySelector('.land');
const map = land.querySelector('.map');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const replants = {}; // what luck gave each cell that has been replanted: { seed, roll }
let grid = { cells: {}, notes: {} };
let fields = {}; // what grows in each cell, by day and by night
let scene = null; // the finished ground, without turbines
let before = null; // what was on screen when a sweep started
let farms = []; // cells with turbines, redrawn every frame
let sweeps = [];
let onScreen = true;

const cssNumber = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name));

// Which tiles have a field: all those the river touches, some beside them.
const luckOf = (i, j, k) => Math.abs(Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453) % 1;
function scatter(river, i, j) {
  const away = Math.abs(i + 0.5 - riverAt(river, j + 0.5));
  if (away > 2.4 || (away > 1.1 && luckOf(i, j, 1) > 0.4)) return;
  const p = luckOf(i, j, 2);
  return p < 0.06 ? 'wind' : p < 0.13 ? 'cotton' : '';
}

function measure() {
  const cols = cssNumber(land, '--cols'),
    box = map.getBoundingClientRect(),
    size = box.width / cols,
    rows = Math.ceil(box.height / size - 0.01),
    river = { mid: cssNumber(land, '--mid'), sway: cssNumber(land, '--sway') };
  // Each post's field sits beside its text.
  const notes = {};
  for (const post of land.querySelectorAll('.post')) {
    const row = Math.max(0, Math.round((post.getBoundingClientRect().top - box.top) / size));
    notes[cssNumber(post, '--field') + ',' + row] = post;
  }
  // Nothing grows under words.
  const words = [...document.querySelectorAll('.intro > *, .post, .bar nav')].map((el) => el.getBoundingClientRect());
  const covered = (i, j) => {
    const x = box.left + i * size,
      y = box.top + j * size;
    return words.some((w) => w.left < x + size && w.right > x && w.top < y + size && w.bottom > y);
  };
  const cells = {};
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const id = i + ',' + j;
      if (notes[id]) cells[id] = '';
      else if (!covered(i, j)) {
        const kind = cols >= 12 && j < COMPOSED.length ? COMPOSED[j][i - Math.floor(river.mid)] : scatter(river, i, j);
        if (kind !== undefined) cells[id] = kind;
      }
    }
  grid = { cols, rows, size, river, notes, cells };
}

function sow(name, id) {
  const [i, j] = id.split(',').map(Number),
    luck = replants[id],
    seed = luck?.seed ?? i * 311 + j * 977 + 131,
    note = grid.notes[id]?.dataset,
    T = theme(name === 'night');
  if (note) return plant(fields[name], T, { i, j, kind: 'pivot', seed: +note.field, crop: T.stage[note.stage] });
  const kind = luck ? anyKind(luck.roll) : grid.cells[id] || fieldKind(chance(seed));
  return plant(fields[name], T, { i, j, kind, seed });
}

// Notes and placed tiles go in first, then everything else picks colors around them.
function sowAll() {
  const ids = Object.keys(grid.cells),
    placed = (id) => id in grid.notes || grid.cells[id] !== '';
  for (const name of ['day', 'night']) {
    fields[name] = new Map();
    for (const id of [...ids.filter(placed), ...ids.filter((id) => !placed(id))]) sow(name, id);
  }
}

// Paints the ground, or only the given cells when the rest hasn't changed.
function groundwork(cells) {
  const { cols, rows, size, river } = grid,
    night = isNight(),
    plots = fields[night ? 'night' : 'day'];
  const density = Math.min(2, devicePixelRatio || 1, Math.sqrt(12e6 / (cols * size * rows * size)));
  if (!cells || !scene) {
    scene = document.createElement('canvas');
    scene.width = Math.round(cols * size * density);
    scene.height = Math.round(rows * size * density);
    cells = null;
  }
  const g = scene.getContext('2d'),
    c = scene.width / cols,
    land = { T: theme(night), plots, cols, rows, river };
  if (cells)
    for (const [i, j] of cells) {
      const x = Math.floor(i * c),
        y = Math.floor(j * c),
        w = Math.ceil((i + 1) * c) - x,
        h = Math.min(scene.height, Math.ceil((j + 1) * c)) - y;
      paintLand(g, { ...land, view: [x / c, y / c, w / c, h / c], box: [x, y, w, h] });
    }
  else paintLand(g, { ...land, view: [0, 0, cols, scene.height / c], box: [0, 0, scene.width, scene.height] });
  farms = [...plots.values()].filter((p) => p.kind === 'wind').map((p) => [p.i, p.j]);
}

function inCell(g, i, j, c, draw) {
  g.save();
  g.beginPath();
  g.rect(i * c, j * c, c, c);
  g.clip();
  draw(i * c, j * c);
  g.restore();
}

function paint(t, turbinesOnly = false) {
  if (map.width !== scene.width || map.height !== scene.height) {
    map.width = scene.width;
    map.height = scene.height;
    turbinesOnly = false;
  }
  const g = map.getContext('2d'),
    c = map.width / grid.cols,
    T = theme(isNight());
  if (!turbinesOnly) g.drawImage(scene, 0, 0);
  for (const [i, j] of farms)
    inCell(g, i, j, c, (x, y) => {
      if (turbinesOnly) g.drawImage(scene, x, y, c, c, x, y, c, c);
      g.translate(x, y);
      g.scale(c, c);
      turbines(g, T, calm.matches ? 0.9 : t / 1000);
    });
  // A sprinkler arm swings once round, and the new ground comes up behind it.
  for (const s of sweeps) {
    const p = Math.max(0, (t - s.start) / SWEEP),
      angle = p * p * (3 - 2 * p) * TAU - Math.PI / 2;
    const mx = (s.i + 0.5) * c,
      my = (s.j + 0.5) * c;
    inCell(g, s.i, s.j, c, (x, y) => {
      g.beginPath();
      g.moveTo(mx, my);
      g.arc(mx, my, c, angle, Math.PI * 1.5);
      g.closePath();
      g.clip();
      g.drawImage(before, x, y, c, c, x, y, c, c);
    });
    if (p > 0) {
      g.strokeStyle = T.bale;
      g.lineWidth = c * 0.014;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(mx + Math.cos(angle) * c * 0.48, my + Math.sin(angle) * c * 0.48);
      g.stroke();
    }
  }
}

function sweep(cells) {
  before = document.createElement('canvas');
  before.width = map.width;
  before.height = map.height;
  before.getContext('2d').drawImage(map, 0, 0);
  groundwork(cells.length > 1 ? null : cells);
  const start = performance.now();
  sweeps = calm.matches ? [] : cells.map(([i, j]) => ({ i, j, start: start + (cells.length > 1 ? (i + j) * 60 : 0) }));
  paint(start);
}

const everyCell = () => Object.keys(grid.cells).map((id) => id.split(',').map(Number));

function replant(cells) {
  for (const [i, j] of cells) replants[i + ',' + j] = { seed: Math.floor(Math.random() * 1e6), roll: Math.random() };
  for (const name of ['day', 'night']) for (const [i, j] of cells) sow(name, i + ',' + j);
  sweep(cells);
}

let last = 0;
function tick(t) {
  requestAnimationFrame(tick);
  if (!onScreen || t - last < FRAME) return;
  const sweeping = sweeps.length > 0;
  if (!sweeping && (calm.matches || !farms.length)) return;
  last = t;
  sweeps = sweeps.filter((s) => t - s.start < SWEEP);
  paint(t, !sweeping);
}

let shape = '';
new ResizeObserver(() => {
  const { width, height } = map.getBoundingClientRect();
  if (width + 'x' + height === shape) return;
  shape = width + 'x' + height;
  sweeps = [];
  measure();
  sowAll();
  scene = null;
  groundwork();
  paint(performance.now());
}).observe(map);
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
}).observe(map);
requestAnimationFrame(tick);

const under = (e) => {
  const box = map.getBoundingClientRect();
  return Math.floor((e.clientX - box.left) / grid.size) + ',' + Math.floor((e.clientY - box.top) / grid.size);
};
map.addEventListener('pointermove', (e) => {
  map.style.cursor = under(e) in grid.cells ? 'pointer' : '';
});
// A post's field opens the post. Any other field is replanted.
map.addEventListener('click', (e) => {
  const id = under(e);
  if (grid.notes[id]) grid.notes[id].click();
  else if (id in grid.cells) replant([id.split(',').map(Number)]);
});
const controls = document.querySelector('.replant');
controls.hidden = false;
controls.querySelector('button').addEventListener('click', () => replant(everyCell()));
document.addEventListener('themechange', () => {
  sweeps = [];
  groundwork();
  paint(performance.now());
});
