// The map on the home page. The grid and where each note sits come from CSS
// (--cols, --rows on .hero, --col, --row on .mark), so the breakpoints live in one place.
import { BARE, T, TAU, cell, grain, kind, path, pick, pivot, rng, turbines, use } from './draw.js';
import { CROP } from './discs.js';
import { isNight } from './theme.js';

const SWEEP = 1100; // ms for one sprinkler arm to go round
const FRAME = 30; // ms between turbine frames

// The first view is composed, by number of columns. Everything after a replant is luck.
const FIRST = {
  9: { '2,0': 'wind', '3,0': 'wind', '8,3': 'wind', '8,1': 'cotton', '4,3': 'cotton' },
  6: { '0,0': 'wind', '1,0': 'wind', '5,1': 'cotton' },
  3: { '0,0': 'wind', '2,2': 'cotton' },
};

const hero = document.querySelector('.hero');
const map = hero.querySelector('.map');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const replants = {}; // how many times each cell has been replanted
let grid = {};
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

function river(g, W) {
  const { cols, size: c } = grid,
    bend = cols / 9;
  const line = (width, colour) => {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.lineJoin = 'round';
    const points = [];
    // Runs past both sides of the map, so neither cut end ever shows.
    for (let t = -0.08; t <= 1.06; t += 0.01) {
      const wiggle =
        Math.sin(t * 21 * bend) * 0.17 + Math.sin(t * 47 * bend + 1) * 0.11 + Math.sin(t * 83 * bend) * 0.04;
      points.push([W * (0.02 + t), c * (1.68 - t * 1.52 + wiggle)]);
    }
    path(g, points);
    g.stroke();
  };
  line(c * 0.17, T.river[0]);
  line(c * 0.115, T.river[1]);
  line(c * 0.06, T.river[2]);
}

function plant() {
  use(isNight());
  const { cols, rows, notes, size: c } = grid,
    W = cols * c,
    H = rows * c;
  const density = Math.min(2, devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.width = W * density;
  canvas.height = H * density;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.scale(density, density);
  farms = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const id = i + ',' + j,
        x = i * c,
        y = j * c,
        again = replants[id] || 0;
      const r = rng(i * 31 + j * 97 + cols + 3 + again * 1009),
        note = notes[id];
      if (note) {
        g.fillStyle = pick(r, BARE);
        g.fillRect(x, y, c, c);
        pivot(g, x + c / 2, y + c / 2, c * 0.48, rng(+note.field), CROP[note.stage]);
        continue;
      }
      const p = r();
      const what = again ? kind(p) : FIRST[cols][id] || (p < 0.68 ? 'pivot' : p < 0.8 ? 'four' : 'strips');
      cell(g, what, x, y, c, r);
      if (what === 'wind') farms.push([i, j]);
    }
  g.strokeStyle = T.roads;
  g.lineWidth = 2;
  for (let i = 0; i <= cols; i++) {
    path(g, [
      [i * c, 0],
      [i * c, H],
    ]);
    g.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    path(g, [
      [0, j * c],
      [W, j * c],
    ]);
    g.stroke();
  }
  river(g, W);
  grain(g, canvas.width, canvas.height);
  return canvas;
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
    c = map.width / grid.cols;
  if (!turbinesOnly) g.drawImage(scene, 0, 0);
  for (const [i, j] of farms)
    inCell(g, i, j, c, (x, y) => {
      if (turbinesOnly) g.drawImage(scene, x, y, c, c, x, y, c, c);
      g.translate(x, y);
      g.scale(c, c);
      turbines(g, calm.matches ? 0.9 : t / 1000);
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
      g.strokeStyle = '#fff';
      g.lineWidth = c * 0.03;
      path(g, [
        [mx, my],
        [mx + Math.cos(angle) * c * 0.48, my + Math.sin(angle) * c * 0.48],
      ]);
      g.stroke();
    }
  }
}

function sweep(cells) {
  before = document.createElement('canvas');
  before.width = map.width;
  before.height = map.height;
  before.getContext('2d').drawImage(map, 0, 0);
  scene = plant();
  const start = performance.now();
  sweeps = calm.matches ? [] : cells.map(([i, j]) => ({ i, j, start: start + (cells.length > 1 ? (i + j) * 60 : 0) }));
  paint(start);
}

const everyCell = () =>
  Array.from({ length: grid.cols * grid.rows }, (_, k) => [k % grid.cols, Math.floor(k / grid.cols)]);

function replant(cells) {
  for (const [i, j] of cells) replants[i + ',' + j] = (replants[i + ',' + j] || 0) + 1;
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

let width = 0;
new ResizeObserver(() => {
  if (hero.clientWidth === width) return;
  width = hero.clientWidth;
  sweeps = [];
  measure();
  scene = plant();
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
document.addEventListener('themechange', () => sweep(everyCell()));
