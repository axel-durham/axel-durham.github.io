// The map on the home page. The grid and where each note sits come from CSS
// (--cols, --rows on .hero, --col, --row on .mark), so the breakpoints live in one place.
import { TAU, anyKind, chance, fieldKind, paint as paintLand, plant, theme, turbines } from './land.js';
import { isNight } from './theme.js';

const SWEEP = 1100; // ms for one sprinkler arm to go round
const FRAME = 30; // ms between turbine frames

// The first view is composed, by number of columns. Everything after a replant is luck.
const FIRST = {
  18: {
    '2,0': 'wind',
    '5,0': 'strips',
    '15,1': 'cotton',
    '17,3': 'wind',
    '7,3': 'cotton',
    '12,2': 'wind',
  },
  14: {
    '2,0': 'wind',
    '4,0': 'strips',
    '12,1': 'cotton',
    '13,3': 'wind',
    '6,3': 'cotton',
    '9,2': 'wind',
  },
  12: {
    '2,0': 'wind',
    '3,0': 'strips',
    '10,1': 'cotton',
    '11,3': 'wind',
    '5,3': 'cotton',
    '7,2': 'wind',
  },
  9: { '2,0': 'wind', '3,0': 'strips', '8,3': 'wind', '8,1': 'cotton', '4,3': 'cotton' },
  6: { '0,0': 'wind', '5,1': 'cotton', '4,2': 'wind' },
  3: { '0,0': 'wind', '2,2': 'cotton' },
};

const hero = document.querySelector('.hero');
const map = hero.querySelector('.map');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const replants = {}; // what luck gave each cell that has been replanted: { seed, roll }
let grid = {};
let fields = {}; // what grows in each cell, by day and by night
let scene = null; // the finished ground, without turbines
let before = null; // what was on screen when a sweep started
let farms = []; // cells with turbines, redrawn every frame
let sweeps = [];
let onScreen = true;

const cssNumber = (el, name) => parseInt(getComputedStyle(el).getPropertyValue(name), 10);

function measure() {
  const cols = cssNumber(hero, '--cols'),
    rows = cssNumber(hero, '--rows');
  const notes = {};
  for (const mark of hero.querySelectorAll('.mark')) {
    if (getComputedStyle(mark).display === 'none') continue;
    notes[cssNumber(mark, '--col') + ',' + cssNumber(mark, '--row')] = mark.dataset;
  }
  grid = { cols, rows, notes, size: hero.clientWidth / cols };
}

function sow(name, id) {
  const [i, j] = id.split(',').map(Number),
    luck = replants[id],
    seed = luck?.seed ?? i * 311 + j * 977 + 131,
    note = grid.notes[id],
    T = theme(name === 'night');
  if (note) return plant(fields[name], T, { i, j, kind: 'pivot', seed: +note.field, crop: T.stage[note.stage] });
  const kind = luck ? anyKind(luck.roll) : FIRST[grid.cols]?.[id] || fieldKind(chance(seed));
  return plant(fields[name], T, { i, j, kind, seed });
}

// Notes and placed tiles go in first, then everything else picks colors around them.
function sowAll() {
  const { cols, rows, notes } = grid,
    inside = (id) => id.split(',').every((v, k) => +v < [cols, rows][k]);
  const placed = [...Object.keys(notes), ...Object.keys(FIRST[cols] ?? {})].filter(inside);
  const order = new Set([...placed, ...everyCell().map(([i, j]) => i + ',' + j)]);
  for (const name of ['day', 'night']) {
    fields[name] = new Map();
    for (const id of order) sow(name, id);
  }
}

// Paints the ground, or only the given cells when the rest hasn't changed.
function groundwork(cells) {
  const { cols, rows, size } = grid,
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
    land = { T: theme(night), plots, cols, rows, river: true };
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

const everyCell = () =>
  Array.from({ length: grid.cols * grid.rows }, (_, k) => [k % grid.cols, Math.floor(k / grid.cols)]);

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

let width = 0,
  shape = '';
new ResizeObserver(() => {
  if (hero.clientWidth === width) return;
  width = hero.clientWidth;
  sweeps = [];
  measure();
  if (grid.cols + ',' + grid.rows !== shape) sowAll();
  shape = grid.cols + ',' + grid.rows;
  groundwork();
  paint(performance.now());
}).observe(hero);
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
}).observe(map);
requestAnimationFrame(tick);

map.addEventListener('click', (e) => {
  const box = map.getBoundingClientRect(),
    { cols, rows } = grid;
  replant([
    [
      Math.min(cols - 1, Math.floor(((e.clientX - box.left) / box.width) * cols)),
      Math.min(rows - 1, Math.floor(((e.clientY - box.top) / box.height) * rows)),
    ],
  ]);
});
const controls = document.querySelector('.replant');
controls.hidden = false;
controls.querySelector('button').addEventListener('click', () => replant(everyCell()));
document.addEventListener('themechange', () => {
  sweeps = [];
  groundwork();
  paint(performance.now());
});
